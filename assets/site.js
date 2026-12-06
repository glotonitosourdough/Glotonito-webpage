/* ─────────────────────────────────────────────────────────────
   Glotonito Sourdough — site settings
   Fill these in when ready. Anything left as '' stays hidden on
   the page, so nothing half-finished is ever shown to customers.
   ───────────────────────────────────────────────────────────── */
var CONFIG = {
  orderFormUrl: '',   // e.g. 'https://forms.gle/xxxxxxxx'  → turns on the "Open the order form" button
  lineUrl: '',        // e.g. 'https://line.me/R/ti/p/@yourid' → turns on all LINE buttons and links
  lineId: '',         // e.g. '@yourid' (the text shown for the LINE link)
  chatHours: '',      // e.g. '09:00–20:00'
  promptPayName: '',  // account name shown next to "PromptPay"
  promptPayQr: ''     // e.g. 'assets/promptpay-qr.png'
};

(function () {
  var root = document.documentElement;

  /* ---------- settings → page ---------- */
  function each(selector, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), fn);
  }
  each('[data-href]', function (el) {
    var v = CONFIG[el.getAttribute('data-href')];
    if (v) el.setAttribute('href', v);
  });
  each('[data-src]', function (el) {
    var v = CONFIG[el.getAttribute('data-src')];
    if (v) el.setAttribute('src', v);
  });
  each('[data-text]', function (el) {
    el.textContent = CONFIG[el.getAttribute('data-text')] || '';
  });
  each('[data-if]', function (el) {
    el.hidden = !CONFIG[el.getAttribute('data-if')];
  });
  each('[data-unless]', function (el) {
    el.hidden = !!CONFIG[el.getAttribute('data-unless')];
  });

  /* ---------- language toggle ---------- */
  var META = {
    en: {
      title: 'Glotonito Sourdough — Born in Oxford, Baked in Thailand',
      description: 'Small-batch sourdough baked once a week in Bangkok, by pre-order only. Orders close Wednesday 20:00, delivered Saturday morning.'
    },
    th: {
      title: 'Glotonito Sourdough — เกิดที่ออกซ์ฟอร์ด อบที่ไทย',
      description: 'ซาวร์โดว์โฮมเมด อบสัปดาห์ละ 1 รอบในกรุงเทพฯ รับพรีออเดอร์เท่านั้น ปิดรับวันพุธ 20:00 น. จัดส่งเช้าวันเสาร์'
    }
  };

  function setLang(lang, remember) {
    if (lang !== 'th') lang = 'en';
    root.lang = lang;
    document.title = META[lang].title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', META[lang].description);
    each('[data-set-lang]', function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-lang') === lang));
    });
    if (remember) {
      try { localStorage.setItem('glotonito-lang', lang); } catch (e) {}
    }
  }

  each('[data-set-lang]', function (btn) {
    btn.addEventListener('click', function () {
      setLang(btn.getAttribute('data-set-lang'), true);
    });
  });

  // The inline script in <head> already chose the language; sync the UI to it.
  setLang(root.lang, false);
})();
