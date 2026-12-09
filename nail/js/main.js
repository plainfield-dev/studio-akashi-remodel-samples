/* ==========================================================================
   Main Interactions — ネイルアトリエ 花影 (HANAKAGE)
   Vanilla ES6+ | Drawer, Scroll Reveal, Tabs, Design Filter, Modal, FAQ, Reserve Demo
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-ready");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Sticky Header & Mobile Floating Bar
     ------------------------------------------------------------------------ */
  const header = document.querySelector("[data-site-header]");
  const floatingBar = document.querySelector("[data-floating-bar]");
  const footer = document.querySelector(".site-footer");

  function handleScrollState() {
    const y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle("is-scrolled", y > 24);

    if (floatingBar) {
      let nearFooter = false;
      if (footer) {
        nearFooter = footer.getBoundingClientRect().top < window.innerHeight - 40;
      }
      floatingBar.classList.toggle("is-visible", y > 320 && !nearFooter);
    }
  }

  window.addEventListener("scroll", handleScrollState, { passive: true });
  handleScrollState();

  /* ------------------------------------------------------------------------
     2. Mobile Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.querySelector("[data-menu-toggle]");
  const drawer = document.querySelector("[data-drawer]");

  function setDrawerOpen(isOpen) {
    if (!menuToggle || !drawer) return;
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "メニューを閉じる" : "メニューを開く");
    drawer.classList.toggle("is-open", isOpen);
    drawer.setAttribute("aria-hidden", String(!isOpen));
    document.body.classList.toggle("is-locked", isOpen);
  }

  if (menuToggle && drawer) {
    menuToggle.addEventListener("click", () => {
      setDrawerOpen(menuToggle.getAttribute("aria-expanded") !== "true");
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        setDrawerOpen(false);
        menuToggle.focus();
      }
    });

    window.matchMedia("(min-width: 961px)").addEventListener("change", (e) => {
      if (e.matches) setDrawerOpen(false);
    });
  }

  /* ------------------------------------------------------------------------
     3. Scroll Reveal (IntersectionObserver with Safe Fallback)
     ------------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll(".reveal");

  if (revealTargets.length > 0) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealTargets.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );

      revealTargets.forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.96) {
          el.classList.add("is-visible");
        } else {
          observer.observe(el);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Accessible Tabs (Menu & Price)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-tabs]").forEach((container) => {
    const tabs = Array.from(container.querySelectorAll('[role="tab"]'));
    const panels = Array.from(container.querySelectorAll('[role="tabpanel"]'));

    function activateTab(targetTab) {
      const targetId = targetTab.getAttribute("aria-controls");
      tabs.forEach((tab) => {
        const active = tab === targetTab;
        tab.setAttribute("aria-selected", String(active));
        tab.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel) => {
        panel.hidden = panel.id !== targetId;
      });
    }

    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (event) => {
        let next = null;
        if (event.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
        else if (event.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
        else if (event.key === "Home") next = tabs[0];
        else if (event.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          activateTab(next);
          next.focus();
        }
      });
    });

    // Deep-link: menu.html#foot etc.
    const hash = window.location.hash.replace("#", "");
    const initial = tabs.find((tab) => tab.getAttribute("aria-controls") === hash);
    if (initial) activateTab(initial);
  });

  /* ------------------------------------------------------------------------
     5. Design Gallery Filter
     ------------------------------------------------------------------------ */
  const filterBar = document.querySelector("[data-filter-bar]");
  const designCards = Array.from(document.querySelectorAll("[data-design-card]"));
  const filterStatus = document.querySelector("[data-filter-status]");

  if (filterBar && designCards.length > 0) {
    const chips = Array.from(filterBar.querySelectorAll("[data-filter]"));

    function applyFilter(value) {
      let count = 0;
      designCards.forEach((card) => {
        const show = value === "all" || card.dataset.category === value;
        card.hidden = !show;
        if (show) count += 1;
      });
      chips.forEach((chip) => chip.setAttribute("aria-pressed", String(chip.dataset.filter === value)));
      if (filterStatus) filterStatus.textContent = `${count} 件のデザインを表示中`;
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", () => applyFilter(chip.dataset.filter));
    });
    applyFilter("all");
  }

  /* ------------------------------------------------------------------------
     6. Design Detail Modal (focus trap)
     ------------------------------------------------------------------------ */
  const modalBackdrop = document.querySelector("[data-design-modal]");

  if (modalBackdrop) {
    const triggers = document.querySelectorAll("[data-design-trigger]");
    const modalImg = modalBackdrop.querySelector("[data-modal-img]");
    const modalCat = modalBackdrop.querySelector("[data-modal-cat]");
    const modalTitle = modalBackdrop.querySelector("[data-modal-title]");
    const modalBody = modalBackdrop.querySelector("[data-modal-body]");
    const modalPrice = modalBackdrop.querySelector("[data-modal-price]");
    const modalClose = modalBackdrop.querySelector("[data-modal-close]");
    let lastFocused = null;

    function openModal(trigger) {
      lastFocused = trigger;
      const d = trigger.dataset;
      modalImg.src = d.img;
      modalImg.alt = d.alt || "";
      modalCat.textContent = d.cat || "";
      modalTitle.textContent = d.title || "";
      modalBody.textContent = d.body || "";
      modalPrice.textContent = d.price || "";
      modalBackdrop.classList.add("is-open");
      modalBackdrop.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      modalClose.focus();
    }

    function closeModal() {
      modalBackdrop.classList.remove("is-open");
      modalBackdrop.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      if (lastFocused) lastFocused.focus();
    }

    triggers.forEach((trigger) => trigger.addEventListener("click", () => openModal(trigger)));
    modalClose.addEventListener("click", closeModal);
    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) closeModal();
    });

    window.addEventListener("keydown", (event) => {
      if (!modalBackdrop.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        closeModal();
      } else if (event.key === "Tab") {
        // Only one focusable element (close button): keep focus inside the dialog
        event.preventDefault();
        modalClose.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     7. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-faq-trigger]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panel = document.getElementById(btn.getAttribute("aria-controls"));
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  /* ------------------------------------------------------------------------
     8. Static Reservation Form (Client-side Demo Only)
     ------------------------------------------------------------------------ */
  const reserveForm = document.querySelector("[data-reserve-form]");

  if (reserveForm) {
    const dateInput = reserveForm.querySelector("#reserve-date");
    if (dateInput) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const pad = (n) => String(n).padStart(2, "0");
      dateInput.min = `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`;
    }

    const resultBox = document.querySelector("[data-reserve-result]");
    const summaryList = document.querySelector("[data-reserve-summary]");

    function setFieldError(input, message) {
      const errorEl = reserveForm.querySelector(`[data-error-for="${input.id}"]`);
      if (message) {
        input.setAttribute("aria-invalid", "true");
      } else {
        input.removeAttribute("aria-invalid");
      }
      if (errorEl) errorEl.textContent = message || "";
    }

    const rules = [
      ["#reserve-date", "ご希望日を選択してください。"],
      ["#reserve-time", "ご来店時間を選択してください。"],
      ["#reserve-course", "ご希望のメニューを選択してください。"],
      ["#reserve-name", "お名前をご入力ください。"],
      ["#reserve-email", "メールアドレスをご入力ください。"],
      ["#reserve-tel", "お電話番号をご入力ください。"]
    ];

    reserveForm.addEventListener("submit", (event) => {
      event.preventDefault();
      let firstInvalid = null;

      rules.forEach(([selector, msg]) => {
        const el = reserveForm.querySelector(selector);
        if (!el) return;
        const val = el.value.trim();
        let error = "";
        if (!val) error = msg;
        else if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          error = "メールアドレスの形式をご確認ください。";
        }
        setFieldError(el, error);
        if (error && !firstInvalid) firstInvalid = el;
      });

      const agree = reserveForm.querySelector("#reserve-agree");
      if (agree) {
        const bad = !agree.checked;
        setFieldError(agree, bad ? "デモフォームであることへの確認にチェックを入れてください。" : "");
        if (bad && !firstInvalid) firstInvalid = agree;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (resultBox && summaryList) {
        const val = (id) => reserveForm.querySelector(id).value.trim();
        const pairs = [
          ["ご希望日時", `${val("#reserve-date")} ${val("#reserve-time")}`],
          ["メニュー", val("#reserve-course")],
          ["ご希望のネイリスト", val("#reserve-staff") || "指名なし"],
          ["お名前", val("#reserve-name")],
          ["ご連絡先", `${val("#reserve-tel")} / ${val("#reserve-email")}`]
        ];
        if (val("#reserve-note")) pairs.push(["ご要望", val("#reserve-note")]);

        summaryList.innerHTML = "";
        pairs.forEach(([label, value]) => {
          const dt = document.createElement("dt");
          dt.textContent = label;
          const dd = document.createElement("dd");
          dd.textContent = value;
          summaryList.append(dt, dd);
        });

        resultBox.hidden = false;
        resultBox.setAttribute("tabindex", "-1");
        resultBox.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" });
        resultBox.focus({ preventScroll: true });
      }
    });
  }
})();
