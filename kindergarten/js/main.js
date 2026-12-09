/* つむぎ坂どんぐり園（架空の見本サイト）共通スクリプト */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.remove('no-js');

  // モバイルメニュー
  var toggle = document.querySelector('[data-menu-toggle]');
  var drawer = document.querySelector('[data-drawer]');
  function setMenu(open) {
    if (!toggle || !drawer) return;
    drawer.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'メニューを閉じる' : 'メニューを開く');
    toggle.textContent = open ? '閉じる' : 'メニュー';
    document.body.style.overflow = open ? 'hidden' : '';
  }
  if (toggle && drawer) {
    toggle.addEventListener('click', function () { setMenu(!drawer.classList.contains('is-open')); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    window.matchMedia('(min-width: 960px)').addEventListener('change', function (m) { if (m.matches) setMenu(false); });
  }

  // スクロール連動の表示演出
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.15 });
    items.forEach(function (el, i) { el.style.setProperty('--d', (i % 3) * 0.12 + 's'); io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-in'); });
  }

  // 見学申込フォーム（デモ：送信・保存は行いません）
  var form = document.querySelector('[data-visit-form]');
  if (form) {
    var result = document.querySelector('[data-form-result]');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      form.querySelectorAll('[data-required]').forEach(function (f) {
        var err = f.parentElement.querySelector('.err');
        var empty = !f.value.trim();
        f.setAttribute('aria-invalid', String(empty));
        if (err) err.textContent = empty ? 'こちらは入力してください。' : '';
        if (empty) ok = false;
      });
      if (!ok) { var first = form.querySelector('[aria-invalid="true"]'); if (first) first.focus(); return; }
      form.reset();
      if (result) { result.classList.add('is-show'); result.focus(); }
    });
  }

  // おしゃべりどんぐり（タップで吹き出しのセリフが変わり、小さく跳ねる）
  var acornBtn = document.querySelector('[data-acorn-btn]');
  var acornBubble = document.querySelector('[data-acorn-bubble]');
  if (acornBtn && acornBubble) {
    var lines = [
      'いっしょにあそぼ！',
      'どんぐりころころ♪',
      'きょうもげんきいっぱい！',
      'おそとであそぼうね！',
      'にこにこえがおがすてき！',
      'おはなみつけたよ！',
      'またあそびにきてね♪'
    ];
    var lineIdx = 0;
    var hideTimer = null;
    var hopTimer = null;
    acornBtn.addEventListener('click', function () {
      acornBubble.textContent = lines[lineIdx];
      lineIdx = (lineIdx + 1) % lines.length;
      acornBubble.classList.add('is-show');

      acornBtn.classList.remove('is-hop');
      void acornBtn.offsetWidth;
      acornBtn.classList.add('is-hop');

      clearTimeout(hopTimer);
      hopTimer = setTimeout(function () { acornBtn.classList.remove('is-hop'); }, 600);

      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () { acornBubble.classList.remove('is-show'); }, 3800);
    });
  }
})();
