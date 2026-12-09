/* ==========================================================================
   焼きたてシュー菓子 麦と月 (Mugi to Tsuki) — Interactive Logic
   - 4-flavor pastel background slider (buttons, dots, tabs, keyboard, swipe)
   - dinggao weighted spring transitions & drag-follow touch physics
   - Detail modal with animated 4-layer cross-section stacking + receipt list
   ========================================================================== */

(() => {
  'use strict';

  const FLAVORS = [
    {
      id: 'custard',
      num: '01 / 04',
      shortLabel: 'カスタード',
      code: 'ITEM #01',
      en: 'Golden Vanilla Custard',
      name: '黄金バニラカスタード',
      tagline: '濃密卵黄と天然バニラが香る、王道の一品。',
      desc: '放し飼い卵のコク深いカスタードに、北海道産純生クリームを合わせた2層仕立て。マダガスカル産バニラビーンズの甘い余韻が広がります。',
      price: 380,
      subtotal: 352,
      tax: 28,
      img: './assets/img/choux-custard.png',
      alt: '黄金バニラカスタードのシュークリーム',
      panelBg: '#F6E9C8',
      panelGlow: '#FDF6E4',
      ink: '#6D4612',
      allergens: '特定原材料等：小麦・卵・乳成分・アーモンド',
      layers: [
        {
          shape: 'base',
          num: '01',
          label: '発酵バター底皮',
          tag: 'サクサク土台',
          detail: '国産小麦と発酵バターで香ばしく焼き上げた、クリームをしっかり支える底面シュー皮。',
          bg: '#C78E4B',
          text: '#FFFDF8'
        },
        {
          shape: 'core',
          num: '02',
          label: '濃厚卵黄カスタード',
          tag: 'バニラビーンズ',
          detail: '銅鍋で丁寧に炊き上げた、マダガスカル産バニラビーンズが粒ごと香る濃厚カスタード。',
          bg: '#F4D57D',
          text: '#3A280A'
        },
        {
          shape: 'cream',
          num: '03',
          label: '純生シャンティクリーム',
          tag: '軽やかな口どけ',
          detail: '北海道産生クリームをきび糖でふんわり立て、後味を軽やかに整える上の層。',
          bg: '#FFFBF0',
          text: '#4A391E'
        },
        {
          shape: 'dome',
          num: '04',
          label: 'クッキーシュー＆粉糖',
          tag: 'ざっくり食感',
          detail: 'アーモンドプードル入りサブレ生地をのせて焼いた香ばしい上部クラスト。',
          bg: '#B67B3A',
          text: '#FFFDF8'
        }
      ],
      ingredients: [
        { name: '国産薄力粉', note: '北海道産' },
        { name: '発酵バター', note: '生乳100%' },
        { name: '放し飼い卵黄', note: '濃厚仕立て' },
        { name: '低温殺菌牛乳', note: '毎朝入荷' },
        { name: '純生クリーム', note: '乳脂肪38%' },
        { name: 'バニラビーンズ', note: 'マダガスカル産' },
        { name: 'きび砂糖・粉糖', note: 'やさしい甘み' }
      ]
    },
    {
      id: 'matcha',
      num: '02 / 04',
      shortLabel: '抹茶',
      code: 'ITEM #02',
      en: 'Uji First-Harvest Matcha',
      name: '宇治一番茶 濃抹茶',
      tagline: '石臼挽きのほろ苦さと、澄んだ茶葉の香り。',
      desc: '京都・宇治の一番茶を贅沢に練り込んだ濃茶カスタードと、軽やかな抹茶シャンティを重ねました。和三盆の繊細な甘さが茶の旨みを引き立てます。',
      price: 420,
      subtotal: 389,
      tax: 31,
      img: './assets/img/choux-matcha.png',
      alt: '宇治一番茶 濃抹茶のシュークリーム',
      panelBg: '#DCE9D5',
      panelGlow: '#F0F7EC',
      ink: '#295131',
      allergens: '特定原材料等：小麦・卵・乳成分・アーモンド',
      layers: [
        {
          shape: 'base',
          num: '01',
          label: '抹茶練り込み底皮',
          tag: 'ほろ苦生地',
          detail: 'シュー生地にも宇治抹茶をブレンド。ひと口目から茶葉の香りが立ち上ります。',
          bg: '#647C43',
          text: '#F9FCF7'
        },
        {
          shape: 'core',
          num: '02',
          label: '宇治濃茶カスタード',
          tag: '石臼挽き一番茶',
          detail: '旨みと渋みのバランスが際立つ、鮮やかな深緑色の濃厚な抹茶カスタード。',
          bg: '#5F843A',
          text: '#F9FCF7'
        },
        {
          shape: 'cream',
          num: '03',
          label: '和三盆抹茶ホイップ',
          tag: '上品な余韻',
          detail: '純生クリームに和三盆糖と一番茶を合わせた、まろやかで軽やかなクリーム。',
          bg: '#9BB76D',
          text: '#1D3316'
        },
        {
          shape: 'dome',
          num: '04',
          label: '抹茶クッキー＆和三盆',
          tag: '香ばしクラスト',
          detail: 'ざっくり焼き上げた抹茶クッキー皮に、仕上げの抹茶と和三盆をひとふり。',
          bg: '#4E6B31',
          text: '#F9FCF7'
        }
      ],
      ingredients: [
        { name: '宇治一番茶 抹茶', note: '石臼挽き' },
        { name: '国産薄力粉', note: '北海道産' },
        { name: '発酵バター', note: '生乳100%' },
        { name: '放し飼い卵黄', note: 'コクの土台' },
        { name: '純生クリーム', note: '北海道産' },
        { name: '阿波和三盆糖', note: '上品な後味' },
        { name: 'アーモンド粉', note: 'クッキー皮用' }
      ]
    },
    {
      id: 'chocolate',
      num: '03 / 04',
      shortLabel: 'チョコレート',
      code: 'ITEM #03',
      en: 'Roasted Cacao Chocolat',
      name: '深煎りカカオショコラ',
      tagline: 'カカオ66%の濃密ガナッシュと、カリッとニブ。',
      desc: 'ココアを練り込んだ香ばしい生地の中に、とろりとしたビターガナッシュとふんわりショコラクリームを2層に。ローストカカオニブが食感のアクセントです。',
      price: 430,
      subtotal: 398,
      tax: 32,
      img: './assets/img/choux-chocolate.png',
      alt: '深煎りカカオショコラのシュークリーム',
      panelBg: '#E6D5C7',
      panelGlow: '#F5ECE5',
      ink: '#542E1B',
      allergens: '特定原材料等：小麦・卵・乳成分・大豆・アーモンド',
      layers: [
        {
          shape: 'base',
          num: '01',
          label: 'ほろ苦ココア底皮',
          tag: '深煎り生地',
          detail: 'オランダ産純ココアを合わせた、甘さ控えめで香ばしいショコラシュー生地。',
          bg: '#5B3A29',
          text: '#FDF9F5'
        },
        {
          shape: 'core',
          num: '02',
          label: 'ビターガナッシュ',
          tag: 'カカオ66%',
          detail: '口の中でゆっくりほどける、クーベルチュール仕立ての濃厚な生チョコ層。',
          bg: '#3E2318',
          text: '#FDF9F5'
        },
        {
          shape: 'cream',
          num: '03',
          label: 'ショコラシャンティ',
          tag: 'ふんわり口どけ',
          detail: 'ミルクとカカオを軽やかにホイップした、エアリーで香り高いチョコレートクリーム。',
          bg: '#9E745C',
          text: '#FFFBF7'
        },
        {
          shape: 'dome',
          num: '04',
          label: 'ココアクッキー＆ニブ',
          tag: 'カリッと食感',
          detail: 'ザクザクのココアクッキー皮の上に、香ばしく煎ったカカオニブをトッピング。',
          bg: '#4A2C1E',
          text: '#FDF9F5'
        }
      ],
      ingredients: [
        { name: 'クーベルチュール', note: 'カカオ66%' },
        { name: '純ココアパウダー', note: '深煎り焙煎' },
        { name: 'ローストカカオニブ', note: 'トッピング' },
        { name: '純生クリーム', note: '北海道産' },
        { name: '発酵バター', note: '生乳100%' },
        { name: '国産薄力粉', note: '北海道産' },
        { name: 'きび砂糖・海塩', note: '味を引き締め' }
      ]
    },
    {
      id: 'strawberry',
      num: '04 / 04',
      shortLabel: '苺',
      code: 'ITEM #04',
      en: 'Fresh Strawberry & Milk',
      name: '朝摘み苺とミルク',
      tagline: '果肉ごろっと甘酸っぱいコンフィと、練乳ミルク。',
      desc: '完熟苺をさっと炊いた自家製コンフィチュールと、やさしい甘さの苺ミルククリームを重ねました。甘酸っぱいフリーズドライ苺が華やかに香ります。',
      price: 450,
      subtotal: 417,
      tax: 33,
      img: './assets/img/choux-strawberry.png',
      alt: '朝摘み苺とミルクのシュークリーム',
      panelBg: '#F6DADF',
      panelGlow: '#FDF1F3',
      ink: '#8F2940',
      allergens: '特定原材料等：小麦・卵・乳成分・アーモンド',
      layers: [
        {
          shape: 'base',
          num: '01',
          label: '黄金バター底皮',
          tag: '香ばし土台',
          detail: '苺の甘酸っぱさを引き立てる、バターの香り豊かなサクサク底面シュー生地。',
          bg: '#C78E4B',
          text: '#FFFDF8'
        },
        {
          shape: 'core',
          num: '02',
          label: '果肉苺コンフィチュール',
          tag: '自家製ソース',
          detail: '完熟苺の果肉を残し、レモン果汁でキュッと仕上げたみずみずしい苺ソース。',
          bg: '#BE344D',
          text: '#FFF9FA'
        },
        {
          shape: 'cream',
          num: '03',
          label: '練乳苺ミルククリーム',
          tag: 'やさしい甘み',
          detail: '北海道産生クリームと練乳、苺ピューレを合わせた淡いピンクのふんわりクリーム。',
          bg: '#F7C6CF',
          text: '#581D2B'
        },
        {
          shape: 'dome',
          num: '04',
          label: 'クッキー皮＆苺粒',
          tag: '甘酸っぱ仕上げ',
          detail: 'サクサクのクッキーシューに、砕いたフリーズドライ苺と粉糖を散らしました。',
          bg: '#B87C3D',
          text: '#FFFDF8'
        }
      ],
      ingredients: [
        { name: '国産完熟苺', note: '果肉コンフィ' },
        { name: '純生クリーム', note: '北海道産' },
        { name: '加糖練乳', note: 'ミルクのコク' },
        { name: 'フリーズドライ苺', note: 'トッピング' },
        { name: '国産レモン果汁', note: '爽やかな酸味' },
        { name: '発酵バター・小麦', note: 'クッキー皮用' },
        { name: '放し飼い卵・粉糖', note: 'ふんわり仕上げ' }
      ]
    }
  ];

  // State
  let currentIndex = 0;
  let lastTriggerEl = null;
  let stackTimers = [];

  // DOM References
  const root = document.documentElement;
  const header = document.querySelector('[data-site-header]');
  const menuToggle = document.querySelector('[data-menu-toggle]');
  const drawer = document.querySelector('[data-drawer]');

  const stage = document.querySelector('[data-flavor-stage]');
  const viewport = document.querySelector('[data-slider-viewport]');
  const card = document.querySelector('[data-slider-card]');
  const prevBtns = document.querySelectorAll('[data-slider-prev]');
  const nextBtns = document.querySelectorAll('[data-slider-next]');
  const tabBtns = document.querySelectorAll('.flavor-tab');
  const dotBtns = document.querySelectorAll('.slider-dot');
  const openDetailBtns = document.querySelectorAll('[data-open-detail]');
  const chouxSlides = document.querySelectorAll('[data-choux-slide]');

  const elNum = document.querySelector('[data-flavor-num]');
  const elEn = document.querySelector('[data-flavor-en]');
  const elName = document.querySelector('[data-flavor-name]');
  const elTagline = document.querySelector('[data-flavor-tagline]');
  const elDesc = document.querySelector('[data-flavor-desc]');
  const elPrice = document.querySelector('[data-flavor-price]');

  // Modal DOM
  const modal = document.querySelector('[data-modal]');
  const modalDialog = document.querySelector('[data-modal-dialog]');
  const modalCloseBtn = document.querySelector('[data-modal-close]');
  const modalBadge = document.querySelector('[data-modal-badge]');
  const modalTitle = document.querySelector('[data-modal-title]');
  const layerStage = document.querySelector('[data-layer-stage]');
  const layerLegend = document.querySelector('[data-layer-legend]');
  const replayStackBtn = document.querySelector('[data-replay-stack]');

  const receiptName = document.querySelector('[data-receipt-name]');
  const receiptCode = document.querySelector('[data-receipt-code]');
  const receiptList = document.querySelector('[data-receipt-list]');
  const receiptAllergen = document.querySelector('[data-receipt-allergen]');
  const receiptSubtotal = document.querySelector('[data-receipt-subtotal]');
  const receiptTax = document.querySelector('[data-receipt-tax]');
  const receiptPrice = document.querySelector('[data-receipt-price]');

  // Apply Flavor Theme & Content
  function applyFlavorContent(flavor, direction = 1) {
    root.style.setProperty('--flavor-bg', flavor.panelBg);
    root.style.setProperty('--flavor-glow', flavor.panelGlow);
    root.style.setProperty('--flavor-ink', flavor.ink);

    chouxSlides.forEach((img, idx) => {
      const isActive = idx === currentIndex;
      img.classList.toggle('is-prev-exit', !isActive && direction >= 0);
      img.classList.toggle('is-active', isActive);
    });

    elNum.textContent = flavor.num;
    elEn.textContent = flavor.en;
    elName.textContent = flavor.name;
    elTagline.textContent = flavor.tagline;
    elDesc.textContent = flavor.desc;
    elPrice.textContent = `¥${flavor.price.toLocaleString('ja-JP')}`;

    tabBtns.forEach((btn, idx) => {
      const active = idx === currentIndex;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });

    dotBtns.forEach((btn, idx) => {
      const active = idx === currentIndex;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', String(active));
    });
  }

  // Smooth Weighted Spring Slide Transition (non-blocking for instant rapid taps/swipes)
  function goToFlavor(nextIdx, direction = 1) {
    const wrapped = (nextIdx + FLAVORS.length) % FLAVORS.length;
    if (wrapped === currentIndex) return;

    currentIndex = wrapped;
    applyFlavorContent(FLAVORS[currentIndex], direction);
  }

  // Controls: Arrows, Tabs, Dots
  prevBtns.forEach((btn) => {
    btn.addEventListener('click', () => goToFlavor(currentIndex - 1, -1));
  });

  nextBtns.forEach((btn) => {
    btn.addEventListener('click', () => goToFlavor(currentIndex + 1, 1));
  });

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.flavorIndex);
      if (!Number.isNaN(idx) && idx !== currentIndex) {
        goToFlavor(idx, idx > currentIndex ? 1 : -1);
      }
    });
  });

  dotBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.flavorIndex);
      if (!Number.isNaN(idx) && idx !== currentIndex) {
        goToFlavor(idx, idx > currentIndex ? 1 : -1);
      }
    });
  });

  // Keyboard Navigation (ArrowLeft / ArrowRight + Escape)
  document.addEventListener('keydown', (e) => {
    if (modal.classList.contains('is-open')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      }
      return;
    }

    if (drawer && drawer.classList.contains('is-open')) {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDrawerState(false);
      }
      return;
    }

    // Allow Left/Right arrow keys anywhere on page when not typing in an input
    const tag = document.activeElement ? document.activeElement.tagName : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    if (e.key === 'ArrowRight') {
      goToFlavor(currentIndex + 1, 1);
    } else if (e.key === 'ArrowLeft') {
      goToFlavor(currentIndex - 1, -1);
    }
  });

  // Touch & Pointer Horizontal Swipe with Live Elastic Drag-Follow (Mobile 390px)
  let dragStartX = 0;
  let dragStartY = 0;
  let dragDeltaX = 0;
  let isPointerDown = false;
  let isHorizontalSwipe = false;
  let suppressClick = false;

  function onDragStart(clientX, clientY) {
    isPointerDown = true;
    isHorizontalSwipe = false;
    dragStartX = clientX;
    dragStartY = clientY;
    dragDeltaX = 0;
  }

  function onDragMove(clientX, clientY, e) {
    if (!isPointerDown) return;
    const dx = clientX - dragStartX;
    const dy = clientY - dragStartY;

    if (!isHorizontalSwipe && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
      if (Math.abs(dx) > Math.abs(dy) * 1.15) {
        isHorizontalSwipe = true;
        viewport.classList.add('is-dragging');
        card.classList.add('is-dragging');
      } else {
        // Vertical scroll — release drag
        isPointerDown = false;
        return;
      }
    }

    if (isHorizontalSwipe) {
      if (e && e.cancelable) e.preventDefault();
      dragDeltaX = dx;
      // Weighted resistance curve
      const damped = dx * 0.42;
      const tilt = Math.max(-4, Math.min(4, dx * 0.015));
      card.style.transform = `translate3d(${damped}px, 0, 0) rotate(${tilt}deg)`;
    }
  }

  function onDragEnd() {
    if (!isPointerDown) return;
    isPointerDown = false;
    viewport.classList.remove('is-dragging');
    card.classList.remove('is-dragging');
    card.style.transform = '';

    if (isHorizontalSwipe) {
      const threshold = 48;
      if (Math.abs(dragDeltaX) >= threshold) {
        suppressClick = true;
        window.setTimeout(() => { suppressClick = false; }, 260);
        if (dragDeltaX < 0) {
          goToFlavor(currentIndex + 1, 1);
        } else {
          goToFlavor(currentIndex - 1, -1);
        }
      }
    }
    isHorizontalSwipe = false;
    dragDeltaX = 0;
  }

  // Touch Events (iPhone Safari / mobile touch)
  viewport.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    onDragStart(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  viewport.addEventListener('touchmove', (e) => {
    if (e.touches.length !== 1) return;
    onDragMove(e.touches[0].clientX, e.touches[0].clientY, e);
  }, { passive: false });

  viewport.addEventListener('touchend', onDragEnd, { passive: true });
  viewport.addEventListener('touchcancel', onDragEnd, { passive: true });

  // Mouse Drag on Desktop
  viewport.addEventListener('mousedown', (e) => {
    if (e.button !== 0) return;
    onDragStart(e.clientX, e.clientY);
  });
  window.addEventListener('mousemove', (e) => {
    if (!isPointerDown) return;
    onDragMove(e.clientX, e.clientY, e);
  });
  window.addEventListener('mouseup', onDragEnd);

  // ==========================================================================
  // Detail Modal — Cross-Section Stacking Animation + Receipt
  // ==========================================================================

  function clearStackTimers() {
    stackTimers.forEach((id) => window.clearTimeout(id));
    stackTimers = [];
  }

  function highlightLayerByIdx(targetIdx) {
    layerStage.querySelectorAll('.choux-layer').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.layerIdx) === targetIdx);
    });
    layerLegend.querySelectorAll('.layer-legend-item').forEach((el) => {
      el.classList.toggle('is-active', Number(el.dataset.layerIdx) === targetIdx);
    });
  }

  function renderModal(flavor) {
    modalDialog.style.setProperty('--modal-bg', flavor.panelBg);
    modalDialog.style.setProperty('--modal-ink', flavor.ink);

    modalBadge.textContent = `${flavor.num.slice(0, 2)} / ${flavor.shortLabel}`;
    modalTitle.textContent = flavor.name;

    // Build 4 Cross-Section Layers (DOM order 0..3; CSS flex-direction: column-reverse stacks bottom-to-top)
    layerStage.innerHTML = '';
    flavor.layers.forEach((layer, idx) => {
      const layerBtn = document.createElement('button');
      layerBtn.type = 'button';
      layerBtn.className = 'choux-layer';
      layerBtn.dataset.shape = layer.shape;
      layerBtn.dataset.layerIdx = String(idx);
      layerBtn.style.backgroundColor = layer.bg;
      layerBtn.style.color = layer.text;
      layerBtn.innerHTML = `
        <span class="choux-layer-num">${layer.num}</span>
        <span class="choux-layer-label">${layer.label}</span>
        <span class="choux-layer-tag">${layer.tag}</span>
      `;
      layerBtn.addEventListener('click', () => highlightLayerByIdx(idx));
      layerStage.appendChild(layerBtn);
    });

    // Legend items listed top-to-bottom (4 -> 1) for intuitive reading
    layerLegend.innerHTML = '';
    for (let i = flavor.layers.length - 1; i >= 0; i--) {
      const layer = flavor.layers[i];
      const legendBtn = document.createElement('button');
      legendBtn.type = 'button';
      legendBtn.className = 'layer-legend-item';
      legendBtn.dataset.layerIdx = String(i);
      legendBtn.innerHTML = `
        <span class="layer-swatch" style="background:${layer.bg}"></span>
        <span class="layer-legend-text">
          <strong>${layer.num}. ${layer.label}</strong>
          <span>${layer.detail}</span>
        </span>
      `;
      legendBtn.addEventListener('click', () => highlightLayerByIdx(i));
      layerLegend.appendChild(legendBtn);
    }

    // Receipt Ingredients & Price
    receiptName.textContent = flavor.name;
    receiptCode.textContent = flavor.code;
    receiptList.innerHTML = '';
    flavor.ingredients.forEach((ing) => {
      const li = document.createElement('li');
      li.className = 'receipt-row';
      li.innerHTML = `
        <span class="receipt-ing-name">${ing.name}</span>
        <span class="receipt-dots" aria-hidden="true"></span>
        <span class="receipt-ing-note">${ing.note}</span>
      `;
      receiptList.appendChild(li);
    });

    receiptAllergen.textContent = flavor.allergens;
    receiptSubtotal.textContent = `¥${flavor.subtotal.toLocaleString('ja-JP')}`;
    receiptTax.textContent = `¥${flavor.tax.toLocaleString('ja-JP')}`;
    receiptPrice.textContent = `¥${flavor.price.toLocaleString('ja-JP')}`;
  }

  // Override highlightLayer to delegate to highlightLayerByIdx
  function triggerStackAnimation() {
    clearStackTimers();
    const visualLayers = Array.from(layerStage.querySelectorAll('.choux-layer'));
    visualLayers.forEach((el) => el.classList.remove('is-stacked', 'is-active'));
    layerLegend.querySelectorAll('.layer-legend-item').forEach((el) => el.classList.remove('is-active'));

    visualLayers.forEach((el, idx) => {
      const id = window.setTimeout(() => {
        el.classList.add('is-stacked');
        if (idx === visualLayers.length - 1) {
          const hlId = window.setTimeout(() => highlightLayerByIdx(1), 260);
          stackTimers.push(hlId);
        }
      }, 100 + idx * 175);
      stackTimers.push(id);
    });
  }

  function openModal(triggerEl) {
    if (suppressClick) return;
    lastTriggerEl = triggerEl || document.activeElement;
    const flavor = FLAVORS[currentIndex];
    renderModal(flavor);

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-modal-open');
    modalDialog.scrollTop = 0;

    triggerStackAnimation();

    window.setTimeout(() => {
      modalCloseBtn.focus({ preventScroll: true });
    }, 120);
  }

  function closeModal() {
    clearStackTimers();
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('is-modal-open');

    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus({ preventScroll: true });
    }
  }

  openDetailBtns.forEach((btn) => {
    btn.addEventListener('click', () => openModal(btn));
  });

  modalCloseBtn.addEventListener('click', closeModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  replayStackBtn.addEventListener('click', () => {
    triggerStackAnimation();
  });

  // ==========================================================================
  // Header Scroll & Mobile Drawer
  // ==========================================================================

  function setDrawerState(open) {
    if (!drawer || !menuToggle) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    document.body.classList.toggle('is-drawer-open', open);
  }

  if (menuToggle && drawer) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerState(!isOpen);
    });

    drawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerState(false));
    });
  }

  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Scroll Reveal Observer
  const revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -32px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Initial render
  applyFlavorContent(FLAVORS[currentIndex]);
})();
