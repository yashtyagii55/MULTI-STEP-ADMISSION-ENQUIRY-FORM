/* ==========================================================
   Lakeview Tutorials – Admission Enquiry
   Vanilla JS: navigation, validation, review, confirmation.
   The form elements are NEVER rebuilt; steps are only
   shown/hidden with CSS so every entered value is retained.
   ========================================================== */

(function () {
  "use strict";

  /* ---------- State ---------- */
  var TOTAL_STEPS = 3;
  var current = 1; // the step currently visible

  var STEP_TITLES = {
    1: "About the student",
    2: "What are you looking for?",
    3: "Parent or guardian details"
  };

  /* ---------- Element references ---------- */
  var form = document.getElementById("enquiryForm");
  var steps = document.querySelectorAll(".step");
  var progressItems = document.querySelectorAll(".progress-item");
  var stepCounter = document.getElementById("stepCounter");
  var formHeader = document.getElementById("formHeader");
  var confirmation = document.getElementById("confirmation");

  var EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ==========================================================
     Small helpers
     ========================================================== */

  function $(id) { return document.getElementById(id); }

  function val(id) { return $(id).value.trim(); }

  /** Values of all ticked subject checkboxes (read live from the DOM). */
  function getSubjects() {
    var boxes = form.querySelectorAll('input[name="subjects"]:checked');
    return Array.prototype.map.call(boxes, function (b) { return b.value; });
  }

  /** Value of the chosen batch timing radio, or "". */
  function getTiming() {
    var radio = form.querySelector('input[name="timing"]:checked');
    return radio ? radio.value : "";
  }

  /** Digits only version of the mobile field (spaces, dashes etc. ignored). */
  function getMobileDigits() {
    return $("mobile").value.replace(/[\s\-()]/g, "");
  }

  /* ==========================================================
     Field rules
     Each check() returns an error message, or "" when valid.
     "type" is "field" (input/select) or "group" (fieldset).
     ========================================================== */

  var fields = [
    // ----- Step 1 -----
    {
      step: 1, id: "studentName", type: "field",
      check: function () {
        var v = val("studentName");
        if (!v) return "Please enter the student's full name.";
        if (v.length < 2) return "The student's name looks too short. Please enter the full name.";
        return "";
      }
    },
    {
      step: 1, id: "studentClass", type: "field",
      check: function () {
        return $("studentClass").value ? "" : "Please select the class the student is going into.";
      }
    },
    {
      step: 1, id: "schoolName", type: "field",
      check: function () {
        return val("schoolName") ? "" : "Please enter the student's school name.";
      }
    },

    // ----- Step 2 -----
    {
      step: 2, id: "subjects", type: "group",
      check: function () {
        return getSubjects().length ? "" : "Please select at least one subject.";
      }
    },
    {
      step: 2, id: "timing", type: "group",
      check: function () {
        return getTiming() ? "" : "Please choose a preferred batch timing.";
      }
    },
    {
      step: 2, id: "referral", type: "field",
      check: function () {
        return $("referral").value ? "" : "Please tell us how you heard about Lakeview Tutorials.";
      }
    },

    // ----- Step 3 -----
    {
      step: 3, id: "parentName", type: "field",
      check: function () {
        var v = val("parentName");
        if (!v) return "Please enter the parent's name.";
        if (v.length < 2) return "The name looks too short. Please enter the parent's full name.";
        return "";
      }
    },
    {
      step: 3, id: "mobile", type: "field",
      check: function () {
        var raw = $("mobile").value.trim();
        if (!raw) return "Please enter a 10-digit mobile number.";

        var digits = getMobileDigits();
        if (!/^\d+$/.test(digits)) {
          return "Mobile number must contain digits only (0-9). Please remove any letters or symbols.";
        }
        if (digits.length !== 10) {
          return "Please enter a valid 10-digit mobile number. You entered " +
                 digits.length + (digits.length === 1 ? " digit." : " digits.");
        }
        // Indian mobile numbers start with 6, 7, 8 or 9
        if (!/^[6-9]/.test(digits)) {
          return "Indian mobile numbers start with 6, 7, 8 or 9. Please check the first digit.";
        }
        return "";
      }
    },
    {
      step: 3, id: "email", type: "field",
      check: function () {
        var v = val("email");
        if (!v) return "Please enter an email address.";
        if (!EMAIL_PATTERN.test(v)) {
          return "Please enter a valid email address, for example name@example.com.";
        }
        return "";
      }
    }
  ];

  /** Find a rule by element id. */
  function getRule(id) {
    for (var i = 0; i < fields.length; i++) {
      if (fields[i].id === id) return fields[i];
    }
    return null;
  }

  /* ==========================================================
     Error display
     ========================================================== */

  function showError(rule, message) {
    var el = $(rule.id);
    $(rule.id + "-error").textContent = message;
    if (rule.type === "group") {
      el.classList.add("has-error");
    } else {
      el.setAttribute("aria-invalid", "true");
    }
  }

  function clearError(rule) {
    var el = $(rule.id);
    $(rule.id + "-error").textContent = "";
    if (rule.type === "group") {
      el.classList.remove("has-error");
    } else {
      el.removeAttribute("aria-invalid");
    }
  }

  /** Validate one field. Shows/clears its error. Returns true when valid. */
  function validateField(rule) {
    var message = rule.check();
    if (message) {
      showError(rule, message);
      return false;
    }
    clearError(rule);
    return true;
  }

  /** The element to focus for a rule (the first control inside a group). */
  function focusTarget(rule) {
    if (rule.type === "group") return $(rule.id).querySelector("input");
    return $(rule.id);
  }

  /* ==========================================================
     validateStep(n) – validates ONLY the fields of step n.
     Returns true / false. Every field is checked so all errors
     show together; the first invalid control receives focus.
     ========================================================== */

  function validateStep(n) {
    var allValid = true;
    var firstInvalid = null;

    fields.forEach(function (rule) {
      if (rule.step !== n) return; // never touch other steps
      if (!validateField(rule)) {
        allValid = false;
        if (!firstInvalid) firstInvalid = rule;
      }
    });

    if (firstInvalid) focusTarget(firstInvalid).focus();
    return allValid;
  }

  /* ==========================================================
     Review – reads LIVE values from the inputs every time
     ========================================================== */

  function formatMobile(digits) {
    return "+91 " + digits.slice(0, 5) + " " + digits.slice(5);
  }

  function updateReview() {
    var classSelect = $("studentClass");
    var referralSelect = $("referral");
    var subjects = getSubjects();
    var digits = getMobileDigits();

    // textContent is used so user input can never inject HTML
    $("rv-studentName").textContent = val("studentName") || "—";
    $("rv-studentClass").textContent = classSelect.value
      ? classSelect.options[classSelect.selectedIndex].text : "—";
    $("rv-schoolName").textContent = val("schoolName") || "—";

    $("rv-subjects").textContent = subjects.length ? subjects.join(", ") : "—";
    $("rv-timing").textContent = getTiming() || "—";
    $("rv-referral").textContent = referralSelect.value
      ? referralSelect.options[referralSelect.selectedIndex].text : "—";

    $("rv-parentName").textContent = val("parentName") || "—";
    $("rv-mobile").textContent = digits.length === 10 ? formatMobile(digits) : (digits || "—");
    $("rv-email").textContent = val("email") || "—";
  }

  /* ==========================================================
     showStep() – single place that controls what is visible
     ========================================================== */

  function showStep(moveFocus) {
    // 1. Hide every step, then show only the current one (CSS display)
    steps.forEach(function (s) {
      s.classList.toggle("is-active", Number(s.getAttribute("data-step")) === current);
    });

    // 2. Step counter text
    stepCounter.textContent = "Step " + current + " of " + TOTAL_STEPS + " \u2013 " + STEP_TITLES[current];

    // 3. Progress indicator: current / completed / upcoming
    progressItems.forEach(function (item) {
      var n = Number(item.getAttribute("data-step"));
      item.classList.toggle("is-current", n === current);
      item.classList.toggle("is-complete", n < current);
      if (n === current) {
        item.setAttribute("aria-current", "step");
      } else {
        item.removeAttribute("aria-current");
      }
    });

    // 4. Always refresh the review when step three is displayed
    if (current === 3) updateReview();

    // 5. Move keyboard/screen-reader focus to the active heading
    if (moveFocus) {
      var heading = $("step" + current + "-title");
      heading.focus({ preventScroll: true });
      formHeader.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  /* ==========================================================
     Navigation
     ========================================================== */

  function goNext() {
    if (!validateStep(current)) return; // stay on this step
    if (current < TOTAL_STEPS) {
      current++;
      showStep(true);
    }
  }

  function goBack() {
    if (current > 1) {
      current--;
      showStep(true); // values stay in the DOM – nothing is cleared
    }
  }

  // Next / Back buttons (event delegation on the form)
  form.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-action], [data-goto]");
    if (!btn) return;

    var action = btn.getAttribute("data-action");
    if (action === "next") goNext();
    else if (action === "back") goBack();

    // "Edit" links in the review jump back to an earlier step
    var target = btn.getAttribute("data-goto");
    if (target) {
      current = Number(target);
      showStep(true);
    }
  });

  /* ==========================================================
     Live error clearing – once a field shows an error, re-check
     it as the user types/selects so the message disappears as
     soon as the value is corrected.
     ========================================================== */

  function onFieldChange(event) {
    var el = event.target;
    var rule = null;

    if (el.name === "subjects") rule = getRule("subjects");
    else if (el.name === "timing") rule = getRule("timing");
    else if (el.id) rule = getRule(el.id);

    if (!rule) return;

    var hasError = $(rule.id + "-error").textContent !== "";
    if (hasError) validateField(rule);
  }

  form.addEventListener("input", onFieldChange);
  form.addEventListener("change", onFieldChange);

  /* ==========================================================
     Submission & confirmation
     ========================================================== */

  form.addEventListener("submit", function (event) {
    event.preventDefault(); // no page reload

    // Pressing Enter on steps 1-2 should behave like "Next"
    if (current < TOTAL_STEPS) {
      goNext();
      return;
    }

    // Final safety net: validate every step before accepting
    for (var n = 1; n <= TOTAL_STEPS; n++) {
      if (!validateStep(n)) {
        current = n;
        showStep(true);
        return;
      }
    }

    showConfirmation();
  });

  function showConfirmation() {
    var classSelect = $("studentClass");

    $("cf-parent").textContent = val("parentName");
    $("cf-student").textContent = val("studentName");
    $("cf-class").textContent = classSelect.options[classSelect.selectedIndex].text;

    // Hide the whole form and the step indicator / header
    form.hidden = true;
    formHeader.hidden = true;

    confirmation.hidden = false;
    $("confirm-title").focus({ preventScroll: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ==========================================================
     Start a new enquiry – reset everything
     ========================================================== */

  $("newEnquiry").addEventListener("click", function () {
    form.reset(); // clears every input, checkbox, radio and select

    // Clear all error messages and invalid states
    fields.forEach(clearError);

    // Clear the stale review text as well
    document.querySelectorAll("[id^='rv-']").forEach(function (el) {
      el.textContent = "";
    });

    confirmation.hidden = true;
    form.hidden = false;
    formHeader.hidden = false;

    current = 1;
    showStep(false);
    $("studentName").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  /* ---------- Initial render ---------- */
  showStep(false);
})();
