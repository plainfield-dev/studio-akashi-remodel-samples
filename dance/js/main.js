/* ==========================================================================
   Main Interactions — DANCE STUDIO AOLA (アオラ)
   Vanilla ES6+ | Hero Choreography, Scroll Reveal & Progress, Drawer,
   Accessible Tabs, Class Filter, Modal Focus Trap, FAQ, Trial Demo Form
   ========================================================================== */

(function () {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-ready");

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReduced = reducedMotionQuery.matches;

  /* ------------------------------------------------------------------------
     1. Opening Hero Choreography
     ------------------------------------------------------------------------ */
  if (prefersReduced) {
    root.classList.add("is-loaded");
  } else {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.add("is-loaded");
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header, Scroll Progress Bar, Floating Bar & Subtle Parallax
     ------------------------------------------------------------------------ */
  const header = document.querySelector("[data-site-header]");
  const progressBar = document.querySelector("[data-scroll-progress]");
  const floatingBar = document.querySelector("[data-floating-bar]");
  const footer = document.querySelector(".site-footer");
  const parallaxTargets = prefersReduced
    ? []
    : Array.from(document.querySelectorAll("[data-parallax]"));
  const scrollDanceTargets = prefersReduced
    ? []
    : Array.from(document.querySelectorAll("[data-scroll-dance]"));

  let scrollTicking = false;

  function updateScrollEffects() {
    scrollTicking = false;
    const y = window.scrollY || window.pageYOffset;

    if (header) {
      header.classList.toggle("is-scrolled", y > 20);
    }

    if (progressBar) {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, y / scrollable)) : 0;
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }

    if (floatingBar) {
      let nearFooter = false;
      if (footer) {
        nearFooter = footer.getBoundingClientRect().top < window.innerHeight - 36;
      }
      floatingBar.classList.toggle("is-visible", y > 280 && !nearFooter);
    }

    if (parallaxTargets.length > 0 && window.innerWidth > 900) {
      parallaxTargets.forEach((el) => {
        const speed = Number(el.dataset.parallax) || 0.08;
        const offset = Math.max(-28, Math.min(28, y * speed));
        el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      });
    }

    if (scrollDanceTargets.length > 0) {
      scrollDanceTargets.forEach((el, idx) => {
        const mode = el.dataset.scrollDance;
        const dir = idx % 2 === 0 ? 1 : -1;
        if (mode === "spin") {
          const deg = ((y * 0.16 * dir) % 360).toFixed(1);
          const bob = (Math.sin(y * 0.015 + idx) * 10).toFixed(1);
          el.style.transform = `translate3d(0, ${bob}px, 0) rotate(${deg}deg)`;
        } else {
          const bounce = (Math.sin(y * 0.018 + idx) * 14).toFixed(1);
          const tilt = (Math.cos(y * 0.014 + idx) * 12 * dir).toFixed(1);
          el.style.transform = `translate3d(0, ${bounce}px, 0) rotate(${tilt}deg)`;
        }
      });
    }
  }

  function onScroll() {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(updateScrollEffects);
    }
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  updateScrollEffects();

  /* ------------------------------------------------------------------------
     2b. Stage Extras — Ticker acceleration on scroll & hero spotlight follow
     ------------------------------------------------------------------------ */
  if (!prefersReduced) {
    const tickerAnims = Array.from(document.querySelectorAll(".ribbon-track"))
      .map((el) => (el.getAnimations ? el.getAnimations()[0] : null))
      .filter(Boolean);

    if (tickerAnims.length > 0) {
      let lastY = window.scrollY;
      let rate = 1;
      let boost = 0;
      let looping = false;

      const tick = () => {
        boost *= 0.92;
        rate += ((1 + boost) - rate) * 0.18;
        tickerAnims.forEach((a) => {
          a.playbackRate = rate;
        });
        if (rate > 1.02 || boost > 0.05) {
          requestAnimationFrame(tick);
        } else {
          looping = false;
          tickerAnims.forEach((a) => {
            a.playbackRate = 1;
          });
        }
      };

      window.addEventListener(
        "scroll",
        () => {
          const y = window.scrollY;
          boost = Math.min(9, Math.max(boost, Math.abs(y - lastY) * 0.4));
          lastY = y;
          if (!looping) {
            looping = true;
            requestAnimationFrame(tick);
          }
        },
        { passive: true }
      );
    }

    const stageHero = document.querySelector(".hero, .page-hero");
    const follow = stageHero ? stageHero.querySelector(".stage-follow") : null;
    if (follow) {
      let fx = 0;
      let fy = 0;
      let followTick = false;
      stageHero.addEventListener("pointermove", (event) => {
        const rect = stageHero.getBoundingClientRect();
        fx = event.clientX - rect.left;
        fy = event.clientY - rect.top;
        follow.classList.add("is-on");
        if (!followTick) {
          followTick = true;
          requestAnimationFrame(() => {
            followTick = false;
            follow.style.transform = `translate3d(${fx.toFixed(0)}px, ${fy.toFixed(0)}px, 0)`;
          });
        }
      });
      stageHero.addEventListener("pointerleave", () => follow.classList.remove("is-on"));
    }
  }

  /* ------------------------------------------------------------------------
     3. Mobile Drawer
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
     4. Scroll Reveal (IntersectionObserver + Stagger Choreography)
     ------------------------------------------------------------------------ */
  const revealSelector = ".reveal, .reveal-pop, .reveal-left, .reveal-right, .reveal-scale";

  document.querySelectorAll("[data-stagger]").forEach((group) => {
    const items = group.querySelectorAll(revealSelector);
    items.forEach((item, idx) => {
      if (!item.style.getPropertyValue("--stagger")) {
        item.style.setProperty("--stagger", String(idx % 6));
      }
    });
  });

  const revealTargets = document.querySelectorAll(revealSelector);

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
        { rootMargin: "0px 0px -6% 0px", threshold: 0 }
      );

      revealTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.94) {
          el.classList.add("is-visible");
        } else {
          observer.observe(el);
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     5. Accessible Tabs (Lessons & Pricing)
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

    const hash = window.location.hash.replace("#", "");
    const initial = tabs.find((tab) => tab.getAttribute("aria-controls") === hash);
    if (initial) activateTab(initial);
  });

  /* ------------------------------------------------------------------------
     6. Class Filter (Schedule & Class Lineup)
     ------------------------------------------------------------------------ */
  const filterBar = document.querySelector("[data-filter-bar]");
  const classCards = Array.from(document.querySelectorAll("[data-class-card]"));
  const filterStatus = document.querySelector("[data-filter-status]");

  if (filterBar && classCards.length > 0) {
    const chips = Array.from(filterBar.querySelectorAll("[data-filter]"));

    function applyFilter(value, animate) {
      let count = 0;
      classCards.forEach((card) => {
        const tags = (card.dataset.tags || "").split(/\s+/).filter(Boolean);
        const show = value === "all" || tags.includes(value);
        card.hidden = !show;
        card.classList.remove("is-filter-pop");
        if (show) {
          card.classList.add("is-visible");
          if (animate && !prefersReduced) {
            void card.offsetWidth;
            card.classList.add("is-filter-pop");
          }
          count += 1;
        }
      });
      chips.forEach((chip) => {
        chip.setAttribute("aria-pressed", String(chip.dataset.filter === value));
      });
      if (filterStatus) {
        filterStatus.textContent = `${count} クラスを表示中`;
      }
    }

    chips.forEach((chip) => {
      chip.addEventListener("click", () => applyFilter(chip.dataset.filter, true));
    });

    const initialFilter = new URLSearchParams(window.location.search).get("genre");
    if (initialFilter && chips.some((c) => c.dataset.filter === initialFilter)) {
      applyFilter(initialFilter);
    } else {
      applyFilter("all");
    }
  }

  /* ------------------------------------------------------------------------
     7. Class Detail Modal (Full Focus Trap)
     ------------------------------------------------------------------------ */
  const modalBackdrop = document.querySelector("[data-class-modal]");

  if (modalBackdrop) {
    const triggers = document.querySelectorAll("[data-class-trigger]");
    const modalImg = modalBackdrop.querySelector("[data-modal-img]");
    const modalGenre = modalBackdrop.querySelector("[data-modal-genre]");
    const modalTitle = modalBackdrop.querySelector("[data-modal-title]");
    const modalSchedule = modalBackdrop.querySelector("[data-modal-schedule]");
    const modalTarget = modalBackdrop.querySelector("[data-modal-target]");
    const modalInstructor = modalBackdrop.querySelector("[data-modal-instructor]");
    const modalBody = modalBackdrop.querySelector("[data-modal-body]");
    const modalTrialLink = modalBackdrop.querySelector("[data-modal-trial-link]");
    const modalClose = modalBackdrop.querySelector("[data-modal-close]");
    let lastFocused = null;

    function getFocusable() {
      return Array.from(
        modalBackdrop.querySelectorAll(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
        )
      );
    }

    function openModal(trigger) {
      lastFocused = trigger;
      const d = trigger.dataset;
      modalImg.src = d.img || "";
      modalImg.alt = d.alt || "";
      modalGenre.textContent = d.genre || "";
      modalTitle.textContent = d.title || "";
      modalSchedule.textContent = d.schedule || "";
      modalTarget.textContent = d.target || "";
      modalInstructor.textContent = d.instructor || "";
      modalBody.textContent = d.body || "";
      if (modalTrialLink && d.classParam) {
        modalTrialLink.href = `./trial.html?class=${encodeURIComponent(d.classParam)}`;
      }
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
        const focusables = getFocusable();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. FAQ Accordion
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
     9. Static Trial & Inquiry Form (Client-side Demo Only)
     ------------------------------------------------------------------------ */
  const trialForm = document.querySelector("[data-trial-form]");

  if (trialForm) {
    const dateInput = trialForm.querySelector("#trial-date");
    if (dateInput) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const pad = (n) => String(n).padStart(2, "0");
      dateInput.min = `${tomorrow.getFullYear()}-${pad(tomorrow.getMonth() + 1)}-${pad(tomorrow.getDate())}`;
    }

    // Pre-select class if ?class=... query param is provided
    const classSelect = trialForm.querySelector("#trial-class");
    const preClass = new URLSearchParams(window.location.search).get("class");
    if (classSelect && preClass) {
      const match = Array.from(classSelect.options).find((opt) => opt.value === preClass);
      if (match) classSelect.value = preClass;
    }

    const resultBox = document.querySelector("[data-reserve-result]");
    const summaryList = document.querySelector("[data-reserve-summary]");

    function setFieldError(input, message) {
      const errorEl = trialForm.querySelector(`[data-error-for="${input.id}"]`);
      if (message) {
        input.setAttribute("aria-invalid", "true");
      } else {
        input.removeAttribute("aria-invalid");
      }
      if (errorEl) errorEl.textContent = message || "";
    }

    const rules = [
      ["#trial-type", "お問い合わせ種別を選択してください。"],
      ["#trial-class", "ご希望のクラスを選択してください。"],
      ["#trial-age", "ご年齢区分を選択してください。"],
      ["#trial-name", "お名前をご入力ください。"],
      ["#trial-tel", "お電話番号をご入力ください。"],
      ["#trial-email", "メールアドレスをご入力ください。"]
    ];

    trialForm.addEventListener("submit", (event) => {
      event.preventDefault();
      let firstInvalid = null;

      rules.forEach(([selector, msg]) => {
        const el = trialForm.querySelector(selector);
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

      const agree = trialForm.querySelector("#trial-agree");
      if (agree) {
        const bad = !agree.checked;
        setFieldError(
          agree,
          bad ? "デモフォームであることへの確認にチェックを入れてください。" : ""
        );
        if (bad && !firstInvalid) firstInvalid = agree;
      }

      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }

      if (resultBox && summaryList) {
        const val = (id) => {
          const el = trialForm.querySelector(id);
          return el ? el.value.trim() : "";
        };

        const pairs = [
          ["お問い合わせ種別", val("#trial-type")],
          ["ご希望クラス", val("#trial-class")],
          ["ご年齢区分", val("#trial-age")],
          ["ダンス経験", val("#trial-exp") || "未選択"],
          ["ご希望日", val("#trial-date") || "未指定（候補日の相談を希望）"],
          ["お名前", val("#trial-name")],
          ["ご連絡先", `${val("#trial-tel")} / ${val("#trial-email")}`]
        ];
        if (val("#trial-note")) {
          pairs.push(["ご質問・ご要望", val("#trial-note")]);
        }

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
