/* ─────────────────────────────────────────────────────────────
   Glotonito Sourdough — site settings
   Fill these in when ready. Anything left as '' stays hidden,
   so nothing half-finished is ever shown to customers.
   ───────────────────────────────────────────────────────────── */
var CONFIG = {
  // LINE Official Account ID, with the @, e.g. '@glotonito'.
  // When set, "Send order on LINE" opens LINE with the order already typed.
  lineId: '@glotonito',

  instagram: 'glotonito.sourdough',
  email: 'glotonito.sourdough@gmail.com',
  phone: '',            // shown under Contact when set, e.g. '081 234 5678'
  chatHours: '',        // e.g. '09:00–20:00'

  // Weekly round (Thailand time). Orders close Wednesday 20:00, bread arrives Sunday.
  firstRound: { opens: '2027-01-03', closes: '2027-01-06', delivery: '2027-01-10' },
  closeDay: 3,          // 0 = Sunday … 3 = Wednesday
  closeHour: 20,        // 20:00
  deliveryDaysAfterClose: 4,   // Wednesday + 4 = Sunday
  deliveryWindow: { en: '', th: '' },   // e.g. { en: 'before 12:00', th: 'ก่อนเที่ยง' }

  pickup: { en: 'SRT Thung Song Hong station', th: 'สถานีรถไฟทุ่งสองห้อง' },

  promptPayName: '',    // account name shown next to PromptPay
  promptPayQr: ''       // e.g. 'assets/promptpay-qr.png'
};

/* ─────────── Nothing below needs changing for everyday edits ─────────── */
var SITE = (function () {
  var root = document.documentElement;
  var listeners = [];

  function each(selector, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), fn);
  }
  function lang() { return root.lang === 'th' ? 'th' : 'en'; }

  /* ---------- settings → page ---------- */
  var derived = {
    lineUrl: CONFIG.lineId ? 'https://line.me/R/ti/p/' + encodeURIComponent(CONFIG.lineId) : '',
    instagramUrl: 'https://www.instagram.com/' + CONFIG.instagram + '/',
    instagramDm: 'https://ig.me/m/' + CONFIG.instagram,
    emailUrl: 'mailto:' + CONFIG.email,
    phoneUrl: CONFIG.phone ? 'tel:' + CONFIG.phone.replace(/[^0-9+]/g, '') : ''
  };
  function setting(key) { return key in derived ? derived[key] : CONFIG[key]; }

  each('[data-href]', function (el) { var v = setting(el.getAttribute('data-href')); if (v) el.setAttribute('href', v); });
  each('[data-src]', function (el) { var v = setting(el.getAttribute('data-src')); if (v) el.setAttribute('src', v); });
  each('[data-text]', function (el) { el.textContent = setting(el.getAttribute('data-text')) || ''; });
  each('[data-if]', function (el) { el.hidden = !setting(el.getAttribute('data-if')); });
  each('[data-unless]', function (el) { el.hidden = !!setting(el.getAttribute('data-unless')); });

  /* ---------- this week's round (always in Thailand time) ---------- */
  var BKK = 7 * 3600 * 1000;
  function bkkDate(isoDay, hour) {              // a Thailand wall-clock time → real Date
    var p = isoDay.split('-');
    return new Date(Date.UTC(+p[0], p[1] - 1, +p[2], hour || 0) - BKK);
  }
  function round() {
    var now = new Date();
    var f = CONFIG.firstRound;
    var opens = bkkDate(f.opens, 0);
    var firstClose = bkkDate(f.closes, CONFIG.closeHour);
    if (now < firstClose) {
      return { first: true, notOpenYet: now < opens, opens: opens, closes: firstClose, delivery: bkkDate(f.delivery, 9) };
    }
    var t = new Date(now.getTime() + BKK);       // Thailand wall clock, read with getUTC*
    var ahead = (CONFIG.closeDay - t.getUTCDay() + 7) % 7;
    var close = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate() + ahead, CONFIG.closeHour) - BKK);
    if (close <= now) close = new Date(close.getTime() + 7 * 864e5);
    return { first: false, notOpenYet: false, closes: close, delivery: new Date(close.getTime() + CONFIG.deliveryDaysAfterClose * 864e5) };
  }
  function fmt(date, withTime, l) {
    var o = { timeZone: 'Asia/Bangkok', weekday: 'short', day: 'numeric', month: 'short' };
    if (withTime) { o.hour = '2-digit'; o.minute = '2-digit'; o.hour12 = false; }
    try {
      var s = new Intl.DateTimeFormat(l === 'th' ? 'th-TH' : 'en-GB', o).format(date).replace(/^([^\s,]+),/, '$1');
      return l === 'th' && withTime ? s + ' น.' : s;
    } catch (e) { return date.toDateString(); }
  }

  function paintRound() {
    var r = round(), out = { en: '', th: '' };
    var win = CONFIG.deliveryWindow || {};
    ['en', 'th'].forEach(function (l) {
      var close = fmt(r.closes, true, l), day = fmt(r.delivery, false, l);
      var w = win[l] ? ' ' + win[l] : '';
      if (r.notOpenYet) {
        out[l] = l === 'th'
          ? 'รอบแรก: เปิดรับ ' + fmt(r.opens, false, l) + ' ปิดรับ ' + close + ' ส่ง ' + day + w
          : 'First round: orders open ' + fmt(r.opens, false, l) + ', close ' + close + '. Bread arrives ' + day + w + '.';
      } else {
        out[l] = l === 'th'
          ? 'สั่งภายใน ' + close + ' รับขนมปัง ' + day + w
          : 'Order by ' + close + '. Bread arrives ' + day + w + '.';
      }
    });
    each('[data-round]', function (el) {
      var l = el.getAttribute('lang') || lang();
      el.textContent = out[l];
    });
    each('[data-delivery-day]', function (el) {
      el.textContent = fmt(r.delivery, false, el.getAttribute('lang') || lang());
    });
    return r;
  }

  /* ---------- language toggle ---------- */
  var META = {
    en: {
      title: 'Sourdough bread in Bangkok, by pre-order · Glotonito Sourdough',
      description: 'Small-batch sourdough baked once a week in Bangkok, by pre-order. Orders close Wednesday 20:00, bread arrives Sunday.'
    },
    th: {
      title: 'ขนมปังซาวร์โดว์โฮมเมด กรุงเทพฯ สั่งล่วงหน้า · Glotonito Sourdough',
      description: 'ซาวร์โดว์โฮมเมด อบสัปดาห์ละรอบในกรุงเทพฯ รับพรีออเดอร์ ปิดรับวันพุธ 20:00 น. ส่งวันอาทิตย์'
    }
  };

  function setLang(l, remember) {
    if (l !== 'th') l = 'en';
    root.lang = l;
    // Each page can set its own title in <html data-title-en … data-desc-th>; the home page uses META
    document.title = root.getAttribute('data-title-' + l) || META[l].title;
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', root.getAttribute('data-desc-' + l) || META[l].description);
    each('[data-set-lang]', function (btn) {
      btn.setAttribute('aria-pressed', String(btn.getAttribute('data-set-lang') === l));
    });
    // this visit only: every new visit opens in Thai
    if (remember) { try { sessionStorage.setItem('glotonito-lang', l); } catch (e) {} }
    carryLang(l);
    listeners.forEach(function (fn) { fn(l); });
  }

  /* Thai is the default. When a visitor picks English, ?lang=en rides along on this page's
     address and on every link to our own pages, so English stays on page to page even where
     the browser blocks storage. Thai needs nothing, so it takes the tag off. */
  function withLang(href, l) {
    var hash = '', i = href.indexOf('#');
    if (i >= 0) { hash = href.slice(i); href = href.slice(0, i); }
    href = href.replace(/([?&])lang=(en|th)(&|$)/, function (m, a, b, c) { return c ? a : ''; }).replace(/[?&]$/, '');
    if (l === 'en') href += (href.indexOf('?') < 0 ? '?' : '&') + 'lang=en';
    return href + hash;
  }
  function carryLang(l) {
    each('a[href]', function (a) {
      var h = a.getAttribute('href');
      if (!h || /^(#|[a-z][a-z0-9+.-]*:)/i.test(h)) return;   // same-page anchors and other sites stay as they are
      a.setAttribute('href', withLang(h, l));
    });
    try { history.replaceState(history.state, '', withLang(location.pathname + location.search, l) + location.hash); } catch (e) {}
  }

  each('[data-set-lang]', function (btn) {
    btn.addEventListener('click', function () { setLang(btn.getAttribute('data-set-lang'), true); });
  });

  // ── Menu tabs: Sourdough / Focaccia / Bagel ──
  (function () {
    var tabs = [].slice.call(document.querySelectorAll('.menu-tabs [role="tab"]'));
    if (!tabs.length) return;
    function show(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(t, false); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (n) { e.preventDefault(); show(tabs[(i + n + tabs.length) % tabs.length], true); }
      });
    });
    function fromHash() {
      var m = { '#sourdough': 'tab-sourdough', '#other': 'tab-other', '#focaccia': 'tab-other', '#bagel': 'tab-other', '#drinks': 'tab-drinks' }[location.hash];
      if (m) { show(document.getElementById(m), false); document.getElementById('menu').scrollIntoView(); }
    }
    // "Order", "Build your order" and the basket bar always open the Sourdough tab
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href="#menu"], a[href="#basket"]');
      if (a) show(tabs[0], false);
    });
    window.addEventListener('hashchange', fromHash);
    fromHash();
  })();

  paintRound();
  setLang(root.lang, false);   // the inline script in <head> already chose the language

  return {
    lang: lang,
    round: round,
    fmt: fmt,
    setting: setting,
    onLang: function (fn) { listeners.push(fn); }
  };
})();
