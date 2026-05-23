// js/script.js

"use strict";

document.addEventListener("DOMContentLoaded", () => {
  // ──────────────────────────────────────────────
  // Tiny DOM helpers:
  // $  -> first match; $$ -> array of matches
  // Accept an optional root so we can scope queries.
  // ──────────────────────────────────────────────
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // ──────────────────────────────────────────────
  // 0) Optional modal wiring (used on info.html)
  // If the modal exists, wire it. If not, we fall back to alert().
  // ──────────────────────────────────────────────
  const factModalEl   = $("#factModal");
  const factModal     = factModalEl ? new bootstrap.Modal(factModalEl) : null;
  const factModalBody = factModalEl ? $("#factModal .modal-body") : null;

  // ──────────────────────────────────────────────
  // 1) CARD UTILITIES (info.html):
  // - Event delegation to handle "Did you know?" buttons
  // - One-select filter with empty state message
  // ──────────────────────────────────────────────
  (function initCards() {
    const grid = $("#cardsGrid");
    const filterSelect = $("#filterSelect");
    if (!grid) return; // Not on info.html → skip

    // A) "Did you know?" buttons → open modal or alert
    grid.addEventListener("click", (e) => {
      const btn = e.target.closest('[data-role="fact"]');
      if (!btn) return;
      const factText = btn.getAttribute("data-fact") || "No fact provided.";

      if (factModal && factModalBody) {
        factModalBody.textContent = factText;
        factModal.show();
      } else {
        alert(factText); //  fallback if modal is not present
      }
    });

    // B) Single dropdown filter with empty-state feedback
    if (!filterSelect) return;
    const cardCols = $$("[data-category]", grid);

    // Create (once) and return an empty-state element inside grid
    function ensureEmptyState() {
      let empty = $(".empty-state", grid);
      if (!empty) {
        empty = document.createElement("div");
        empty.className = "empty-state col-12";
        const alert = document.createElement("div");
        alert.className = "alert alert-secondary mb-0";
        alert.textContent = "No cards for this filter.";
        empty.appendChild(alert);
        grid.appendChild(empty);
      }
      return empty;
    }

    // Apply the current filter: show matching cards; toggle empty-state
    function applyFilter() {
      const selected = (filterSelect.value || "all").toLowerCase();
      let anyVisible = false;

      cardCols.forEach(col => {
        const cat = (col.getAttribute("data-category") || "").toLowerCase();
        const show = selected === "all" || cat === selected;
        col.style.display = show ? "" : "none";
        if (show) anyVisible = true;
      });

      const empty = ensureEmptyState();
      empty.style.display = anyVisible ? "none" : "";
    }

    filterSelect.addEventListener("change", applyFilter);
    applyFilter(); // initial render
  })();

  // ──────────────────────────────────────────────
  // 2) ACCORDION CONTROLS (info.html):
  // Expand/Collapse-all buttons using Bootstrap Collapse API
  // ──────────────────────────────────────────────
  (function initAccordionToggles() {
    const expandAll   = $("#expandAll");
    const collapseAll = $("#collapseAll");
    const panels      = $$("#greenAccordion .accordion-collapse");
    if (!panels.length) return; // Not on that page → skip

    expandAll?.addEventListener("click", () => {
      panels.forEach(p =>
        bootstrap.Collapse.getOrCreateInstance(p, { toggle: false }).show()
      );
    });

    collapseAll?.addEventListener("click", () => {
      panels.forEach(p =>
        bootstrap.Collapse.getOrCreateInstance(p, { toggle: false }).hide()
      );
    });
  })();

  // ──────────────────────────────────────────────
  // 3) FORM (form.html):
  // - Real-time UX (focus cues, counters, budget live value)
  // - Validation with setCustomValidity + Bootstrap styles
  // - Accessible error messages + a success toast banner
  // ──────────────────────────────────────────────
  (function initForm() {
    const form   = $("#festivalForm");
    const status = $("#formStatus");
    if (!form || !status) return; // Not on the form page → skip

    //  Small floating toast banner for success feedback
    const banner = document.createElement("div");
    banner.id = "successBanner";
    banner.textContent = "✅ Form submitted successfully!";
    Object.assign(banner.style, {
      position: "fixed",
      bottom: "20px",
      left: "50%",
      transform: "translateX(-50%)",
      backgroundColor: "#198754",
      color: "#fff",
      padding: "10px 20px",
      borderRadius: "8px",
      boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
      opacity: "0",
      pointerEvents: "none",
      transition: "opacity 0.5s ease",
      zIndex: "1080"
    });
    document.body.appendChild(banner);

    const showBanner = () => {
      banner.style.opacity = "1";
      setTimeout(() => (banner.style.opacity = "0"), 3000);
    };

    //  Field references (guard everything so script is resilient)
    const fullName      = $("#fullName");
    const email         = $("#email");
    const country       = $("#country");
    const visitDate     = $("#visitDate");
    const agree         = $("#agree");
    const budget        = $("#budget");
    const budgetValue   = $("#budgetValue");
    const message       = $("#message");
    const msgCounter    = $("#msgCounter");
    const msgError      = $("#msgError");
    const festivalError = $("#festivalError");
    const festivalOther = $("#festivalOther");

    //  Real-time focus cues (adds a soft blue glow on focus)
    $$(".form-control, input, select, textarea", form).forEach(el => {
      el.addEventListener("focus", () => el.classList.add("active-field"));
      el.addEventListener("blur",  () => el.classList.remove("active-field"));
    });

    // Live budget number (e.g., "SGD 300")
    if (budget && budgetValue) {
      const updateBudget = () => (budgetValue.textContent = `SGD ${budget.value}`);
      budget.addEventListener("input", updateBudget);
      updateBudget(); // initial render
    }

    // Character counter for textarea
    if (message && msgCounter) {
      const updateCounter = () => {
        const len = message.value.length;
        msgCounter.textContent = `${len} / ${message.maxLength}`;
      };
      message.addEventListener("input", updateCounter);
      updateCounter(); // initial render
    }

    //  Date: set the minimum selectable date to today (local time)
    if (visitDate) {
      const todayLocal = new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD
      visitDate.min = todayLocal;
    }

    //  Validators (return true/false and set custom messages)
    const validateName = () => {
      if (!fullName) return true;
      fullName.value = fullName.value.trim();
      // Allow letters, spaces, apostrophes, and hyphens; min 3 total
      const ok = /^[A-Za-z][A-Za-z '’-]{2,}$/.test(fullName.value);
      fullName.setCustomValidity(ok ? "" : "Name should be at least 3 characters (letters/spaces/'/-).");
      return ok;
    };

    const validateEmail = () => {
      if (!email) return true;
      email.value = email.value.trim();
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value);
      email.setCustomValidity(ok ? "" : "Please enter a valid email.");
      return ok;
    };

    const validateCountry = () => {
      if (!country) return true;
      const ok = !!country.value;
      country.setCustomValidity(ok ? "" : "Please select your country/region.");
      return ok;
    };

    const validateDate = () => {
      if (!visitDate) return true;
      const todayLocal = new Date().toLocaleDateString("en-CA");
      const v = visitDate.value;
      const ok = v && v >= todayLocal;
      visitDate.setCustomValidity(ok ? "" : "Choose a date that is today or later.");
      return ok;
    };

    const validateFestival = () => {
      const selected = form.querySelector('input[name="festival"]:checked');
      let ok = !!selected;

      if (selected?.value === "Other") {
        if (festivalOther) {
          festivalOther.disabled = false;
          festivalOther.required = true;                 // HTML-level requirement
          festivalOther.value = festivalOther.value.trim();
          ok = festivalOther.value.length >= 3;
          festivalOther.setCustomValidity(ok ? "" : "Please specify at least 3 characters.");
        }
        if (festivalError) festivalError.textContent = ok ? "" : "Please specify the festival.";
      } else {
        if (festivalOther) {
          festivalOther.disabled = true;
          festivalOther.required = false;               // no longer required
          festivalOther.value = "";
          festivalOther.setCustomValidity("");
        }
        if (festivalError) festivalError.textContent = ok ? "" : "Please choose a festival.";
      }
      return ok;
    };

    const validateMessage = () => {
      if (!message) return true;
      const v = message.value.replace(/\s+/g, " ").trim();
      message.value = v;
      // Optional field: either empty or at least 10 non-space chars
      const ok = v.length === 0 || v.replace(/\s/g, "").length >= 10;
      if (msgError) msgError.textContent = ok ? "" : "If you write something, please give at least 10 characters.";
      message.setCustomValidity(ok ? "" : "Too short.");
      return ok;
    };

    const validateAgree = () => {
      if (!agree) return true;
      const ok = agree.checked;
      agree.setCustomValidity(ok ? "" : "You must agree before submitting.");
      return ok;
    };

    //  Real-time validation hooks (validate on type/change)
    fullName?.addEventListener("input",  validateName);
    email?.addEventListener("input",     validateEmail);
    country?.addEventListener("change",  validateCountry);
    visitDate?.addEventListener("change",validateDate);
    message?.addEventListener("input",   validateMessage);
    agree?.addEventListener("change",    validateAgree);
    $$('.form-check-input[name="festival"]', form).forEach(r => {
      r.addEventListener("change", validateFestival);
    });
    festivalOther?.addEventListener("input", validateFestival);

    //  Submit handler:
    // - Prevent default
    // - Run validations
    // - If OK: show success, reset form, clear errors, show banner
    // - If not: show error summary and focus the first invalid field
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      e.stopPropagation();

      const checks = [
        validateName(),
        validateEmail(),
        validateCountry(),
        validateFestival(),
        validateDate(),
        validateMessage(),
        validateAgree()
      ];

      if (checks.every(Boolean) && form.checkValidity()) {
        status.className = "alert alert-success";
        status.textContent = "Thanks! Your feedback has been submitted successfully.";
        status.classList.remove("d-none");

        showBanner();

        form.reset();

        // After reset, clear custom validity, errors, and refresh live UI
        setTimeout(() => {
          form.classList.remove("was-validated");
          festivalOther && (festivalOther.disabled = true);
          festivalError && (festivalError.textContent = "");
          msgError && (msgError.textContent = "");
          budget && budget.dispatchEvent(new Event("input"));
          message && message.dispatchEvent(new Event("input"));
          $$("input, select, textarea", form).forEach(el => el.setCustomValidity(""));
        }, 0);
      } else {
        form.classList.add("was-validated");
        status.className = "alert alert-danger";
        status.textContent = "Please fix the highlighted fields and try again.";
        status.classList.remove("d-none");

        // Move focus to the first invalid field to help the user
        const firstInvalid = form.querySelector(":invalid");
        firstInvalid?.focus();
      }
    });

    //  Reset handler: return the UI to a clean state
    form.addEventListener("reset", () => {
      setTimeout(() => {
        status.className = "alert d-none";
        status.textContent = "";
        form.classList.remove("was-validated");
        festivalOther && (festivalOther.disabled = true);
        festivalError && (festivalError.textContent = "");
        msgError && (msgError.textContent = "");
        budget && budget.dispatchEvent(new Event("input"));
        message && message.dispatchEvent(new Event("input"));
        $$("input, select, textarea", form).forEach(el => el.setCustomValidity(""));
      }, 0);
    });
  })();
});
