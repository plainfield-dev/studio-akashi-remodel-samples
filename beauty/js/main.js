/* ==========================================================================
   Main Interactions — HAIR & HEAD SPA 梢 (KOZUE)
   Vanilla ES6+ | Header/Drawer, Scroll Reveal, Tabs, News Modal, Style Filter,
   Style Detail Modal, FAQ Accordion, Static Reservation Demo (Query Prefill)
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
  const newsModal = document.querySelector("[data-news-modal]");

  if (newsTriggers.length > 0 && newsModal) {
    const modalDate = newsModal.querySelector("[data-modal-date]");
    const modalCat = newsModal.querySelector("[data-modal-cat]");
    const modalTitle = newsModal.querySelector("[data-modal-title]");
    const modalBody = newsModal.querySelector("[data-modal-body]");
    const modalClose = newsModal.querySelector("[data-modal-close]");
    let lastFocused = null;

    function openNewsModal(trigger) {
      lastFocused = trigger;
      if (modalDate) modalDate.textContent = trigger.dataset.date || "";
      if (modalCat) modalCat.textContent = trigger.dataset.cat || "";
      if (modalTitle) modalTitle.textContent = trigger.dataset.title || "";
      if (modalBody) modalBody.textContent = trigger.dataset.body || "";

      newsModal.classList.add("is-open");
      newsModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      if (modalClose) modalClose.focus();
    }

    function closeNewsModal() {
      newsModal.classList.remove("is-open");
      newsModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      if (lastFocused) lastFocused.focus();
    }

    newsTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => openNewsModal(trigger));
    });

    if (modalClose) {
      modalClose.addEventListener("click", closeNewsModal);
    }

    newsModal.addEventListener("click", (event) => {
      if (event.target === newsModal) closeNewsModal();
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && newsModal.classList.contains("is-open")) {
        closeNewsModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Style Gallery Filter (menu.html)
     ------------------------------------------------------------------------ */
  const filterWrap = document.querySelector("[data-style-filter]");
  const styleGrid = document.querySelector("[data-style-grid]");

  if (filterWrap && styleGrid) {
    const filterButtons = Array.from(filterWrap.querySelectorAll("[data-filter-btn]"));
    const styleItems = Array.from(styleGrid.querySelectorAll("[data-style-item]"));
    const countLabel = filterWrap.querySelector("[data-filter-count]");

    const categoryNames = {
      all: "すべて",
      short: "ショート",
      bob: "ボブ",
      medium: "ミディアム",
      long: "ロング"
    };

    function applyFilter(category) {
      let visibleCount = 0;

      filterButtons.forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.dataset.filterBtn === category));
      });

      styleItems.forEach((item) => {
        const match = category === "all" || item.dataset.category === category;
        item.hidden = !match;
        if (match) {
          item.classList.add("is-visible");
          visibleCount += 1;
        }
      });

      if (countLabel) {
        const label = categoryNames[category] || category;
        countLabel.textContent =
          category === "all"
            ? `全 ${visibleCount} スタイルを表示中`
            : `「${label}」 ${visibleCount} 件を表示中`;
      }
    }

    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyFilter(btn.dataset.filterBtn || "all");
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Style Detail Modal (menu.html)
     ------------------------------------------------------------------------ */
  const styleTriggers = document.querySelectorAll("[data-style-trigger]");
  const styleModal = document.querySelector("[data-style-modal]");

  if (styleTriggers.length > 0 && styleModal) {
    const imgEl = styleModal.querySelector("[data-style-modal-img]");
    const catEl = styleModal.querySelector("[data-style-modal-cat]");
    const titleEl = styleModal.querySelector("[data-style-modal-title]");
    const descEl = styleModal.querySelector("[data-style-modal-desc]");
    const menuEl = styleModal.querySelector("[data-style-modal-menu]");
    const durationEl = styleModal.querySelector("[data-style-modal-duration]");
    const stylistEl = styleModal.querySelector("[data-style-modal-stylist]");
    const reserveLink = styleModal.querySelector("[data-style-modal-reserve]");
    const closeBtn = styleModal.querySelector("[data-style-modal-close]");
    let lastStyleTrigger = null;

    function openStyleModal(trigger) {
      lastStyleTrigger = trigger;
      if (imgEl) {
        imgEl.src = trigger.dataset.img || "";
        imgEl.alt = trigger.dataset.imgAlt || "";
      }
      if (catEl) catEl.textContent = trigger.dataset.cat || "";
      if (titleEl) titleEl.textContent = trigger.dataset.title || "";
      if (descEl) descEl.textContent = trigger.dataset.desc || "";
      if (menuEl) menuEl.textContent = trigger.dataset.menuLabel || "";
      if (durationEl) durationEl.textContent = trigger.dataset.duration || "";
      if (stylistEl) stylistEl.textContent = trigger.dataset.stylistName || "";

      if (reserveLink) {
        const params = new URLSearchParams();
        if (trigger.dataset.menuValue) params.set("menu", trigger.dataset.menuValue);
        if (trigger.dataset.stylistValue) params.set("stylist", trigger.dataset.stylistValue);
        const query = params.toString();
        reserveLink.href = query ? `./reserve.html?${query}` : "./reserve.html";
      }

      styleModal.classList.add("is-open");
      styleModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("is-locked");
      if (closeBtn) closeBtn.focus();
    }

    function closeStyleModal() {
      styleModal.classList.remove("is-open");
      styleModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("is-locked");
      if (lastStyleTrigger) lastStyleTrigger.focus();
    }

    styleTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => openStyleModal(trigger));
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", closeStyleModal);
    }

    styleModal.addEventListener("click", (event) => {
      if (event.target === styleModal) closeStyleModal();
    });

    window.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && styleModal.classList.contains("is-open")) {
        closeStyleModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. FAQ Accordion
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
     9. Static Interactive Reservation Form (Client-side Demo + Query Prefill)
     ------------------------------------------------------------------------ */
  const reserveForm = document.querySelector("[data-reserve-form]");

  if (reserveForm) {
    const dateInput = reserveForm.querySelector("#reserve-date");
    const menuSelect = reserveForm.querySelector("#reserve-menu");
    const stylistSelect = reserveForm.querySelector("#reserve-stylist");
    const prefillBanner = document.querySelector("[data-prefill-banner]");

    if (dateInput && !dateInput.value) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      dateInput.min = tomorrow.toISOString().split("T")[0];
    }

    // Apply URL query parameters (?stylist=...&menu=...)
    const params = new URLSearchParams(window.location.search);
    const prefilledLabels = [];

    const stylistParam = params.get("stylist");
    if (stylistParam && stylistSelect) {
      const matchOption = Array.from(stylistSelect.options).find((opt) => opt.value === stylistParam);
      if (matchOption) {
        stylistSelect.value = stylistParam;
        prefilledLabels.push(`担当：${matchOption.textContent}`);
      }
    }

    const menuParam = params.get("menu");
    if (menuParam && menuSelect) {
      const matchOption = Array.from(menuSelect.options).find((opt) => opt.value === menuParam);
      if (matchOption) {
        menuSelect.value = menuParam;
        prefilledLabels.push(`メニュー：${matchOption.textContent}`);
      }
    }

    if (prefilledLabels.length > 0 && prefillBanner) {
      prefillBanner.textContent = `選択いただいた内容を自動反映しました（${prefilledLabels.join(" ／ ")}）。変更も可能です。`;
      prefillBanner.hidden = false;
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

    function getSelectedText(selectEl) {
      if (!selectEl || selectEl.selectedIndex < 0) return "";
      return selectEl.options[selectEl.selectedIndex].textContent.trim();
    }

    reserveForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const fields = [
        { el: reserveForm.querySelector("#reserve-date"), msg: "ご希望日を選択してください。" },
        { el: reserveForm.querySelector("#reserve-time"), msg: "ご来店時間を選択してください。" },
        { el: reserveForm.querySelector("#reserve-menu"), msg: "ご希望のメニューを選択してください。" },
        { el: reserveForm.querySelector("#reserve-visit"), msg: "ご来店回数を選択してください。" },
        { el: reserveForm.querySelector("#reserve-name"), msg: "お名前をご入力ください。" },
        { el: reserveForm.querySelector("#reserve-tel"), msg: "ご連絡先のお電話番号をご入力ください。" },
        { el: reserveForm.querySelector("#reserve-email"), msg: "有効なメールアドレスをご入力ください。" }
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
          ["ご希望メニュー", getSelectedText(menuSelect)],
          ["スタイリスト指名", getSelectedText(stylistSelect)],
          ["ご来店回数", reserveForm.querySelector("#reserve-visit").value],
          ["お名前", reserveForm.querySelector("#reserve-name").value.trim()],
          ["ご連絡先", `${reserveForm.querySelector("#reserve-tel").value.trim()} / ${reserveForm.querySelector("#reserve-email").value.trim()}`]
        ];

        const noteVal = reserveForm.querySelector("#reserve-note").value.trim();
        if (noteVal) {
          pairs.push(["お悩み・ご要望", noteVal]);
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
