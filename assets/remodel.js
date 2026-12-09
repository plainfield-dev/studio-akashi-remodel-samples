/* ==========================================================================
   Studio AKASHI Remodel Runtime — dinggao Physics, Optics & Odometer
   No external libraries. Pure vanilla JS + inline SVG optical filters.
   ========================================================================== */

(function () {
  'use strict';

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Physics Primitives
        - Exponential damping: damp(k, dt) = 1 - exp(-k * min(dt, 0.05))
        - Underdamped spring: zeta in [0.59, 0.71] (here 0.64)
        - Velocity-linked stretch: clamped to [-0.08, +0.24]
     ------------------------------------------------------------------------ */
  function damp(k, dt) {
    return 1 - Math.exp(-k * Math.min(dt, 0.05));
  }

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function stepSpring(state, target, dt, omega, zeta) {
    const h = Math.min(dt, 0.05);
    const force = -omega * omega * (state.x - target) - 2 * zeta * omega * state.v;
    state.v += force * h;
    state.x += state.v * h;
    return state;
  }

  /* ------------------------------------------------------------------------
     2. Inject Shared SVG Refractive & Chromatic Aberration Filter Defs
     ------------------------------------------------------------------------ */
  function injectSvgOpticalDefs() {
    if (document.getElementById('dg-svg-defs')) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('id', 'dg-svg-defs');
    svg.setAttribute('class', 'remodel-svg-defs');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML =
      '<defs>' +
        '<filter id="dg-refract-ca" x="-8%" y="-8%" width="116%" height="116%" color-interpolation-filters="sRGB">' +
          '<feOffset in="SourceGraphic" dx="0.6" dy="0" result="rShift"/>' +
          '<feColorMatrix in="rShift" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="rOnly"/>' +
          '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="gOnly"/>' +
          '<feOffset in="SourceGraphic" dx="-0.6" dy="0" result="bShift"/>' +
          '<feColorMatrix in="bShift" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="bOnly"/>' +
          '<feBlend in="rOnly" in2="gOnly" mode="screen" result="rg"/>' +
          '<feBlend in="rg" in2="bOnly" mode="screen"/>' +
        '</filter>' +
      '</defs>';
    document.body.insertBefore(svg, document.body.firstChild);
  }

  /* ------------------------------------------------------------------------
     3. Ambient Watermark + Pointer Polarized Reveal + 5.6s Optical Sweep
     ------------------------------------------------------------------------ */
  function initOpticalBackdrop() {
    if (document.querySelector('.dg-backdrop-root')) return;

    const site = document.body.getAttribute('data-remodel-site') || 'portal';
    const marks = {
      restaurant: 'YOINAGI 宵凪',
      beauty: 'KOZUE 梢',
      nail: 'HANAKAGE 花影',
      dance: 'STUDIO AOLA',
      clinic: 'AKASHI CLINIC',
      izakaya: 'AKARI 灯り',
      kindergarten: 'DONGURI EN',
      patisserie: 'MUGI TO TSUKI',
      portal: 'STUDIO AKASHI'
    };
    const label = marks[site] || 'STUDIO AKASHI';

    const root = document.createElement('div');
    root.className = 'dg-backdrop-root';
    root.setAttribute('aria-hidden', 'true');

    const wm = document.createElement('div');
    wm.className = 'dg-watermark-layer';
    const grid = document.createElement('div');
    grid.className = 'dg-watermark-grid';
    for (let i = 0; i < 12; i++) {
      const span = document.createElement('span');
      span.textContent = label;
      grid.appendChild(span);
    }
    wm.appendChild(grid);

    const polar = document.createElement('div');
    polar.className = 'dg-polar-layer';

    const sweep = document.createElement('div');
    sweep.className = 'dg-polar-sweep';

    root.appendChild(wm);
    root.appendChild(polar);
    root.appendChild(sweep);
    document.body.insertBefore(root, document.body.firstChild);

    if (reducedMotion) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let curX = targetX;
    let curY = targetY;
    let targetActive = 0;
    let curActive = 0;
    let lastTime = performance.now();

    window.addEventListener('pointermove', function (e) {
      targetX = e.clientX;
      targetY = e.clientY;
      targetActive = 1;
    }, { passive: true });

    window.addEventListener('pointerleave', function () {
      targetActive = 0;
    }, { passive: true });

    window.addEventListener('scroll', function () {
      const ratio = (window.scrollY % 600) / 600;
      if (targetActive < 0.2) {
        targetX = window.innerWidth * (0.25 + 0.5 * Math.sin(ratio * Math.PI * 2) * 0.5 + 0.25);
        targetY = window.innerHeight * (0.28 + 0.34 * Math.cos(ratio * Math.PI));
      }
    }, { passive: true });

    function tickBackdrop(now) {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      const kPos = damp(10, dt);
      const kAct = damp(6, dt);
      curX += (targetX - curX) * kPos;
      curY += (targetY - curY) * kPos;
      curActive += (targetActive - curActive) * kAct;

      document.documentElement.style.setProperty('--dg-px', curX.toFixed(1) + 'px');
      document.documentElement.style.setProperty('--dg-py', curY.toFixed(1) + 'px');
      document.documentElement.style.setProperty('--dg-pactive', curActive.toFixed(3));

      requestAnimationFrame(tickBackdrop);
    }
    requestAnimationFrame(tickBackdrop);
  }

  /* ------------------------------------------------------------------------
     4. Dock-Style Refractive Lens Navigation (Underdamped Spring + Stretch)
     ------------------------------------------------------------------------ */
  function attachDockLens(container, itemSelector) {
    if (!container || container.dataset.dgDockReady) return;
    const items = Array.from(container.querySelectorAll(itemSelector));
    if (items.length < 2) return;

    container.dataset.dgDockReady = '1';
    container.classList.add('dg-dock');
    items.forEach(function (el) {
      el.classList.add('dg-dock-item');
    });

    const lens = document.createElement('span');
    lens.className = 'dg-dock-lens';
    lens.setAttribute('aria-hidden', 'true');
    container.insertBefore(lens, container.firstChild);

    const posX = { x: 0, v: 0 };
    const widthS = { x: 80, v: 0 };
    let targetX = 0;
    let targetW = 80;
    let visible = false;
    let activeItem = items.find(function (el) {
      return el.getAttribute('aria-current') === 'page' || el.classList.contains('is-active');
    }) || null;

    function measureItem(el) {
      const cRect = container.getBoundingClientRect();
      const iRect = el.getBoundingClientRect();
      return {
        x: iRect.left - cRect.left,
        w: iRect.width
      };
    }

    function setActive(el, snap) {
      items.forEach(function (item) {
        item.classList.toggle('is-lens-active', item === el);
      });
      if (!el) {
        visible = false;
        lens.style.opacity = '0';
        return;
      }
      const m = measureItem(el);
      targetX = m.x;
      targetW = m.w;
      if (snap || !visible) {
        posX.x = targetX;
        posX.v = 0;
        widthS.x = targetW;
        widthS.v = 0;
      }
      visible = true;
      lens.style.opacity = '1';
    }

    if (activeItem) {
      requestAnimationFrame(function () {
        setActive(activeItem, true);
      });
    }

    items.forEach(function (el) {
      el.addEventListener('pointerenter', function () {
        setActive(el, false);
      });
      el.addEventListener('focus', function () {
        setActive(el, false);
      });
    });

    container.addEventListener('pointerleave', function () {
      if (activeItem) {
        setActive(activeItem, false);
      } else {
        setActive(null, false);
      }
    });

    window.addEventListener('resize', function () {
      const current = items.find(function (el) {
        return el.classList.contains('is-lens-active');
      });
      if (current) setActive(current, true);
    }, { passive: true });

    let lastTime = performance.now();
    function tickDock(now) {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (visible) {
        if (reducedMotion) {
          posX.x = targetX;
          widthS.x = targetW;
          lens.style.width = widthS.x.toFixed(1) + 'px';
          lens.style.transform = 'translate3d(' + posX.x.toFixed(1) + 'px, 0, 0)';
        } else {
          // Underdamped spring: zeta = 0.64 (within 0.59..0.71)
          stepSpring(posX, targetX, dt, 18, 0.64);
          stepSpring(widthS, targetW, dt, 18, 0.68);

          // Velocity-linked elastic stretch: max +24% / -8%
          const speed = Math.abs(posX.v);
          const stretchX = clamp(speed / 1900, 0, 0.24);
          const squashY = clamp(-stretchX * 0.33, -0.08, 0);
          const sx = 1 + stretchX;
          const sy = 1 + squashY;

          lens.style.width = Math.max(40, widthS.x).toFixed(1) + 'px';
          lens.style.transform =
            'translate3d(' + posX.x.toFixed(1) + 'px, 0, 0) scale(' + sx.toFixed(3) + ', ' + sy.toFixed(3) + ')';
        }
      }
      requestAnimationFrame(tickDock);
    }
    requestAnimationFrame(tickDock);
  }

  function initDockBars() {
    document.querySelectorAll('.header-nav-list, .nav-list').forEach(function (list) {
      attachDockLens(list, '.nav-link');
    });

    // nail/index.html desktop nav
    const nailNav = document.querySelector('body[data-remodel-site="nail"] > header nav');
    if (nailNav) {
      attachDockLens(nailNav, 'a');
    }

    // Portal nav
    const portalNav = document.querySelector('.portal-nav');
    if (portalNav) {
      attachDockLens(portalNav, 'a');
    }

    // Mobile floating bar lens
    document.querySelectorAll('.sp-floating-bar').forEach(function (bar) {
      attachDockLens(bar, '.sp-floating-btn');
    });
  }

  /* ------------------------------------------------------------------------
     5. Magnetic CTA Buttons (Spring + Velocity Stretch max +24% / -8%)
     ------------------------------------------------------------------------ */
  function initMagneticCtas() {
    if (reducedMotion) return;

    const selectors = [
      '.btn-primary',
      '.btn--primary',
      '.btn-warm',
      '.header-cta',
      '.btn-light',
      '.btn-shine',
      '.cta-band .btn',
      'body[data-remodel-site="kindergarten"] .btn:not(.btn--sub)',
      '.sp-floating-btn--accent',
      '.portal-card-cta'
    ];
    const buttons = Array.from(document.querySelectorAll(selectors.join(',')));

    buttons.forEach(function (btn) {
      if (btn.dataset.dgMagnetic) return;
      btn.dataset.dgMagnetic = '1';

      const sx = { x: 0, v: 0 };
      const sy = { x: 0, v: 0 };
      let tx = 0;
      let ty = 0;
      let active = false;
      let rafId = 0;
      let lastTime = performance.now();

      function run(now) {
        const dt = (now - lastTime) / 1000;
        lastTime = now;

        stepSpring(sx, tx, dt, 16, 0.62);
        stepSpring(sy, ty, dt, 16, 0.62);

        const speed = Math.hypot(sx.v, sy.v);
        const stretch = clamp(speed / 650, 0, 0.24);
        const compress = clamp(-stretch * 0.33, -0.08, 0);

        btn.style.transform =
          'translate3d(' + sx.x.toFixed(2) + 'px, ' + sy.x.toFixed(2) + 'px, 0) ' +
          'scale(' + (1 + stretch).toFixed(3) + ', ' + (1 + compress).toFixed(3) + ')';

        if (active || Math.abs(sx.x - tx) > 0.05 || Math.abs(sy.x - ty) > 0.05 || speed > 0.5) {
          rafId = requestAnimationFrame(run);
        } else {
          btn.style.transform = '';
          rafId = 0;
        }
      }

      function ensureLoop() {
        if (!rafId) {
          lastTime = performance.now();
          rafId = requestAnimationFrame(run);
        }
      }

      btn.addEventListener('pointermove', function (e) {
        if (e.pointerType === 'touch') return;
        const rect = btn.getBoundingClientRect();
        const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        tx = clamp(relX * 8, -9, 9);
        ty = clamp(relY * 6, -7, 7);
        active = true;
        ensureLoop();
      });

      btn.addEventListener('pointerleave', function () {
        tx = 0;
        ty = 0;
        active = false;
        ensureLoop();
      });

      btn.addEventListener('pointerdown', function () {
        ty = 2.5;
        sx.v += 18;
        ensureLoop();
      });

      btn.addEventListener('pointerup', function () {
        ty = 0;
        ensureLoop();
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Odometer Numeric Roll (60ms stagger per digit)
     ------------------------------------------------------------------------ */
  function buildOdometer(el) {
    if (!el || el.dataset.dgOdoBuilt) return;
    const raw = el.textContent;
    if (!raw || !/\d/.test(raw)) return;

    el.dataset.dgOdoBuilt = '1';
    el.setAttribute('aria-label', raw.trim());
    el.classList.add('dg-odo');

    let digitIndex = 0;

    function wrapTextNode(node) {
      const text = node.nodeValue || '';
      if (!/\d/.test(text)) return;
      const frag = document.createDocumentFragment();
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch >= '0' && ch <= '9') {
          const targetDigit = parseInt(ch, 10);
          const slot = document.createElement('span');
          slot.className = 'dg-odo-digit';
          slot.setAttribute('aria-hidden', 'true');

          const reel = document.createElement('span');
          reel.className = 'dg-odo-reel';
          reel.style.setProperty('--odo-delay', (digitIndex * 60) + 'ms');
          reel.dataset.targetDigit = String(targetDigit);

          for (let d = 0; d <= 9; d++) {
            const numSpan = document.createElement('span');
            numSpan.textContent = String(d);
            reel.appendChild(numSpan);
          }

          reel.style.transform = reducedMotion
            ? 'translate3d(0, -' + (targetDigit * 10) + '%, 0)'
            : 'translate3d(0, 0%, 0)';

          slot.appendChild(reel);
          frag.appendChild(slot);
          digitIndex++;
        } else {
          const txt = document.createElement('span');
          txt.className = 'dg-odo-char';
          txt.setAttribute('aria-hidden', 'true');
          txt.textContent = ch;
          frag.appendChild(txt);
        }
      }
      node.parentNode.replaceChild(frag, node);
    }

    Array.from(el.childNodes).forEach(function (child) {
      if (child.nodeType === Node.TEXT_NODE) {
        wrapTextNode(child);
      }
    });
  }

  function triggerOdometer(el) {
    const reels = el.querySelectorAll('.dg-odo-reel');
    reels.forEach(function (reel) {
      const d = parseInt(reel.dataset.targetDigit || '0', 10);
      reel.style.transform = 'translate3d(0, -' + (d * 10) + '%, 0)';
    });
  }

  function resetOdometer(el) {
    if (reducedMotion) return;
    el.querySelectorAll('.dg-odo-reel').forEach(function (reel) {
      reel.style.transition = 'none';
      reel.style.transform = 'translate3d(0, 0%, 0)';
      void reel.offsetHeight;
      reel.style.transition = '';
    });
  }

  function initOdometers() {
    const targets = new Set(
      document.querySelectorAll(
        '.menu-item-price, .course-price, .price-tag, .trial-offer-price, .hero-metric-num, [data-odometer]'
      )
    );

    // Also detect nail/index.html price cells (e.g., ¥7,700)
    if (document.body.getAttribute('data-remodel-site') === 'nail') {
      document.querySelectorAll('#menu article p').forEach(function (p) {
        if (/^\s*¥[\d,]+/.test(p.textContent || '')) {
          targets.add(p);
        }
      });
    }

    const list = Array.from(targets);
    list.forEach(buildOdometer);

    if (reducedMotion || !('IntersectionObserver' in window)) {
      list.forEach(triggerOdometer);
      return;
    }

    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          requestAnimationFrame(function () {
            triggerOdometer(entry.target);
          });
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });

    list.forEach(function (el) {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        setTimeout(function () {
          triggerOdometer(el);
        }, 120);
      } else {
        io.observe(el);
      }
    });

    // Re-trigger odometers when tabs are switched
    document.querySelectorAll('.tab-btn').forEach(function (tab) {
      tab.addEventListener('click', function () {
        setTimeout(function () {
          document.querySelectorAll('.tab-panel:not([hidden]) .dg-odo').forEach(function (odo) {
            resetOdometer(odo);
            requestAnimationFrame(function () {
              triggerOdometer(odo);
            });
          });
        }, 40);
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Optical Sheen Cards + Nail Mobile Dock Harmonization
     ------------------------------------------------------------------------ */
  function initOpticalCards() {
    const cardSelectors = [
      '.dish-card',
      '.course-panel--featured',
      '.genre-card',
      '.hero-float-card',
      '.dept-card',
      '.director-card',
      '.tel-panel',
      '.space-card',
      'body[data-remodel-site="kindergarten"] .card',
      '.craft-card',
      '.portal-card'
    ];
    document.querySelectorAll(cardSelectors.join(',')).forEach(function (card, idx) {
      card.classList.add('dg-optic-card');
      card.style.animationDelay = ((idx % 3) * 0.85) + 's';
    });
  }

  /* ------------------------------------------------------------------------
     8. Boot
     ------------------------------------------------------------------------ */
  function boot() {
    injectSvgOpticalDefs();
    initOpticalBackdrop();
    initDockBars();
    initMagneticCtas();
    initOdometers();
    initOpticalCards();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
