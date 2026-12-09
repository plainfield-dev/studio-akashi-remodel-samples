/* ==========================================================================
   Main Interactions — 炭火と旬菜 宵凪 (YOINAGI)
   Vanilla ES6+ | Accessible Drawer, Scroll Reveal, Tabs, Modal, FAQ, Reserve Demo
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-ready");

  /* ------------------------------------------------------------------------
     1. Sticky Header & Mobile Floating Bar
     ------------------------------------------------------------------------ */
  const header = document.querySelector("[data-site-header]");
  const floatingBar = document.querySelector("[data-floating-bar]");
  const footer = document.querySelector(".site-footer");

  function handleScrollState() {
    const y = window.scrollY || window.pageYOffset;

    if (header && header.classList.contains("site-header--overlay")) {
      header.classList.toggle("is-scrolled", y > 48);
    }

    if (floatingBar) {
      let nearFooter = false;
      if (footer) {
        const rect = footer.getBoundingClientRect();
        nearFooter = rect.top < window.innerHeight - 40;
      }
      floatingBar.classList.toggle("is-visible", y > 320 && !nearFooter);
    }
  }

  window.addEventListener("scroll", handleScrollState, { passive: true });
  handleScrollState();

  /* ------------------------------------------------------------------------
     2. Mobile Editorial Drawer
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
      const expanded = menuToggle.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!expanded);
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
  }

  /* ------------------------------------------------------------------------
     3. Scroll Reveal (IntersectionObserver with Safe Fallback)
     ------------------------------------------------------------------------ */
  const revealTargets = document.querySelectorAll(".reveal, .reveal-media");
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) {
          el.classList.add("is-visible");
        } else {
          observer.observe(el);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Accessible Menu Preview Tabs
     ------------------------------------------------------------------------ */
  const tabContainers = document.querySelectorAll("[data-tabs]");

  tabContainers.forEach((container) => {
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
        if (event.key === "ArrowRight") {
          event.preventDefault();
          const next = tabs[(index + 1) % tabs.length];
          activateTab(next);
          next.focus();
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          const prev = tabs[(index - 1 + tabs.length) % tabs.length];
          activateTab(prev);
          prev.focus();
        }
      });
    });
  });

  /* ------------------------------------------------------------------------
     5. News Detail Modal
     ------------------------------------------------------------------------ */
  const newsTriggers = document.querySelectorAll("[data-news-trigger]");
  const modalBackdrop = document.querySelector("[data-news-modal]");

  if (newsTriggers.length > 0 && modalBackdrop) {
    const modalDate = modalBackdrop.querySelector("[data-modal-date]");
    const modalCat = modalBackdrop.querySelector("[data-modal-cat]");
    const modalTitle = modalBackdrop.querySelector("[data-modal-title]");
    const modalBody = modalBackdrop.querySelector("[data-modal-body]");
    const modalClose = modalBackdrop.querySelector("[data-modal-close]");
    let lastFocused = null;

    function openNewsModal(trigger) {
      lastFocused = trigger;
      if (modalDate) modalDate.textContent = trigger.dataset.date || "";
      if (modalCat) modalCat.textContent = trigger.dataset.cat || "";
      if (modalTitle) modalTitle.textContent = trigger.dataset.title || "";
      if (modalBody) modalBody.textContent = trigger.dataset.body || "";

      modalBackdrop.classList.add("is-open");
      modalBackdrop.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      if (modalClose) modalClose.focus();
    }

    function closeNewsModal() {
      modalBackdrop.classList.remove("is-open");
      modalBackdrop.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      if (lastFocused) lastFocused.focus();
    }

    newsTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => openNewsModal(trigger));
    });

    if (modalClose) {
      modalClose.addEventListener("click", closeNewsModal);
    }

    modalBackdrop.addEventListener("click", (event) => {
      if (event.target === modalBackdrop) closeNewsModal();
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modalBackdrop.classList.contains("is-open")) {
        closeNewsModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. FAQ Accordion
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-faq-trigger]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
    });
  });

  /* ------------------------------------------------------------------------
     7. Static Interactive Reservation Form (Client-side Demo Only)
     ------------------------------------------------------------------------ */
  const reserveForm = document.querySelector("[data-reserve-form]");

  if (reserveForm) {
    const dateInput = reserveForm.querySelector("#reserve-date");
    if (dateInput && !dateInput.value) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const iso = tomorrow.toISOString().split("T")[0];
      dateInput.min = iso;
    }

    const resultBox = document.querySelector("[data-reserve-result]");
    const summaryList = document.querySelector("[data-reserve-summary]");

    function setFieldError(input, message) {
      const errorEl = reserveForm.querySelector(`[data-error-for="${input.id}"]`);
      if (message) {
        input.setAttribute("aria-invalid", "true");
        if (errorEl) errorEl.textContent = message;
      } else {
        input.removeAttribute("aria-invalid");
        if (errorEl) errorEl.textContent = "";
      }
    }

    reserveForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const fields = [
        { el: reserveForm.querySelector("#reserve-date"), msg: "ご希望日を選択してください。" },
        { el: reserveForm.querySelector("#reserve-time"), msg: "ご来店時間を選択してください。" },
        { el: reserveForm.querySelector("#reserve-guests"), msg: "ご利用人数を選択してください。" },
        { el: reserveForm.querySelector("#reserve-course"), msg: "ご希望のコースまたはお席のみを選択してください。" },
        { el: reserveForm.querySelector("#reserve-name"), msg: "お名前をご入力ください。" },
        { el: reserveForm.querySelector("#reserve-email"), msg: "有効なメールアドレスをご入力ください。" },
        { el: reserveForm.querySelector("#reserve-tel"), msg: "ご連絡先のお電話番号をご入力ください。" }
      ];

      let firstInvalid = null;

      fields.forEach(({ el, msg }) => {
        if (!el) return;
        const val = el.value.trim();
        let error = "";
        if (!val) {
          error = msg;
        } else if (el.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          error = "メールアドレスの形式をご確認ください。";
        }
        setFieldError(el, error);
        if (error && !firstInvalid) firstInvalid = el;
      });

      const agree = reserveForm.querySelector("#reserve-agree");
      if (agree && !agree.checked) {
        setFieldError(agree, "デモ予約フォームの確認事項にチェックを入れてください。");
        if (!firstInvalid) firstInvalid = agree;
      } else if (agree) {
        setFieldError(agree, "");
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (resultBox && summaryList) {
        const pairs = [
          ["ご希望日時", `${reserveForm.querySelector("#reserve-date").value} ${reserveForm.querySelector("#reserve-time").value}`],
          ["ご利用人数", reserveForm.querySelector("#reserve-guests").value],
          ["お席のご希望", reserveForm.querySelector("#reserve-seat").value],
          ["コース内容", reserveForm.querySelector("#reserve-course").value],
          ["お名前", reserveForm.querySelector("#reserve-name").value.trim()],
          ["ご連絡先", `${reserveForm.querySelector("#reserve-tel").value.trim()} / ${reserveForm.querySelector("#reserve-email").value.trim()}`]
        ];
        const noteVal = reserveForm.querySelector("#reserve-note").value.trim();
        if (noteVal) {
          pairs.push(["アレルギー・ご要望", noteVal]);
        }

        summaryList.innerHTML = "";
        pairs.forEach(([label, value]) => {
          const dt = document.createElement("dt");
          dt.textContent = label;
          const dd = document.createElement("dd");
          dd.textContent = value;
          summaryList.appendChild(dt);
          summaryList.appendChild(dd);
        });

        resultBox.hidden = false;
        resultBox.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "center" });
        resultBox.setAttribute("tabindex", "-1");
        resultBox.focus({ preventScroll: true });
      }
    });
  }
})();
