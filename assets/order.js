/* ─────────────────────────────────────────────────────────────
   Glotonito Sourdough — order builder
   Builds the menu from assets/menu.js, keeps the customer's basket
   and writes the order message for LINE (or Instagram / email).
   Nothing is sent anywhere until the customer taps a button,
   and nothing is charged: the bakery replies with the total.
   ───────────────────────────────────────────────────────────── */
(function () {
  var STORE = 'glotonito-order-v1';
  var list = document.getElementById('menu-list');
  var basketEl = document.getElementById('basket');
  if (!list || !basketEl) return;

  var loaves = MENU.filter(function (m) { return m.onMenu; });
  var byId = {};
  loaves.forEach(function (m) { byId[m.id] = m; });

  /* ---------- state ---------- */
  var state = { lines: {}, pick: {}, how: 'pickup' };
  try {
    var saved = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (saved && saved.lines) state = saved;
  } catch (e) {}
  Object.keys(state.lines).forEach(function (k) { if (!byId[k.split('|')[0]]) delete state.lines[k]; });
  loaves.forEach(function (m) { if (!state.pick[m.id]) state.pick[m.id] = { size: 'full', slice: 'sliced' }; });
  if (state.how !== 'delivery') state.how = 'pickup';

  function save() { try { localStorage.setItem(STORE, JSON.stringify(state)); } catch (e) {} }
  function key(id, p) { return id + '|' + p.size + '|' + p.slice; }
  function baht(n) { return '฿' + n.toLocaleString('en-US'); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function both(o) { return '<span lang="en">' + esc(o.en) + '</span><span lang="th">' + esc(o.th) + '</span>'; }

  var LOAF_ICON = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 40c0-13 10-22 22-22s22 9 22 22v4H10z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 30c4-4 12-4 16 0" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';

  /* ---------- menu rows ---------- */
  list.innerHTML = loaves.map(function (m) {
    var allergens = m.allergens.map(function (a) { return WORDS.allergen[a]; });
    var contains = {
      en: 'Contains ' + allergens.map(function (a) { return a.en; }).join(', '),
      th: 'มี' + allergens.map(function (a) { return a.th; }).join(' ')
    };
    var w = m.weight || {};
    return '<article class="loaf" data-id="' + esc(m.id) + '">' +
      (m.photo
        ? '<img class="loaf-pic" src="' + esc(m.photo) + '" alt="" loading="lazy">'
        : '<div class="loaf-pic loaf-pic-empty">' + LOAF_ICON + '</div>') +
      '<div class="loaf-text">' +
        '<h3>' + both(m.name) + '</h3>' +
        '<p>' + both(m.blurb) + '</p>' +
        '<p class="contains">' + both(contains) + '</p>' +
      '</div>' +
      '<div class="loaf-controls">' +
        '<div class="seg" role="group" aria-label="Size / ขนาด">' +
          ['full', 'half'].map(function (s) {
            return '<button type="button" data-size="' + s + '">' + both(WORDS.size[s]) +
              ' <b>' + baht(m.price[s]) + '</b>' + (w[s] ? ' <small>' + esc(w[s]) + '</small>' : '') + '</button>';
          }).join('') +
        '</div>' +
        '<div class="seg" role="group" aria-label="Slicing / การหั่น">' +
          ['sliced', 'whole'].map(function (s) {
            return '<button type="button" data-slice="' + s + '">' + both(WORDS.slice[s]) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="stepper">' +
          '<button type="button" data-step="-1" aria-label="One less / ลดลง">−</button>' +
          '<output aria-live="polite">0</output>' +
          '<button type="button" data-step="1" aria-label="One more / เพิ่ม">+</button>' +
        '</div>' +
        '<p class="in-order"></p>' +
      '</div>' +
    '</article>';
  }).join('');

  list.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var id = btn.closest('.loaf').getAttribute('data-id');
    var p = state.pick[id];
    if (btn.hasAttribute('data-size')) p.size = btn.getAttribute('data-size');
    else if (btn.hasAttribute('data-slice')) p.slice = btn.getAttribute('data-slice');
    else if (btn.hasAttribute('data-step')) change(key(id, p), +btn.getAttribute('data-step'));
    render();
  });

  function change(k, d) {
    var q = (state.lines[k] || 0) + d;
    if (q > 0) state.lines[k] = Math.min(q, 20); else delete state.lines[k];
  }

  /* ---------- basket ---------- */
  var els = {
    lines: basketEl.querySelector('.lines'),
    empty: basketEl.querySelector('.empty'),
    filled: basketEl.querySelector('.filled'),
    total: basketEl.querySelector('[data-total]'),
    deal: basketEl.querySelector('[data-deal]'),
    name: document.getElementById('o-name'),
    address: document.getElementById('o-address'),
    addressRow: document.getElementById('address-row'),
    note: document.getElementById('o-note'),
    msg: document.getElementById('o-msg'),
    line: document.getElementById('send-line'),
    copy: basketEl.querySelectorAll('[data-copy]'),
    email: basketEl.querySelectorAll('[data-email]'),
    status: document.getElementById('o-status'),
    bar: document.getElementById('basket-bar'),
    barText: document.querySelector('#basket-bar [data-bar]')
  };

  basketEl.querySelectorAll('input[name="how"]').forEach(function (r) {
    r.checked = r.value === state.how;
    r.addEventListener('change', function () { state.how = r.value; render(); });
  });
  els.lines.addEventListener('click', function (e) {
    var btn = e.target.closest('button[data-line]');
    if (!btn) return;
    change(btn.getAttribute('data-line'), +btn.getAttribute('data-d'));
    render();
  });
  [els.name, els.address, els.note].forEach(function (f) { f.addEventListener('input', writeMessage); });

  function entries() {
    return Object.keys(state.lines).map(function (k) {
      var b = k.split('|'), m = byId[b[0]];
      return { key: k, loaf: m, size: b[1], slice: b[2], qty: state.lines[k], price: m.price[b[1]] * state.lines[k] };
    }).sort(function (a, b) { return loaves.indexOf(a.loaf) - loaves.indexOf(b.loaf); });
  }

  /* big orders: numbers live in BIG in assets/menu.js */
  function deal(es) {
    var loaves = es.reduce(function (s, e) { return s + e.qty * (e.size === 'half' ? BIG.mini : 1); }, 0);
    var sub = es.reduce(function (s, e) { return s + e.price; }, 0);
    var off = loaves >= BIG.off10 ? sub * BIG.percent / 100 : 0;
    return { loaves: loaves, free: loaves >= BIG.freeDelivery, off: off, sub: sub, total: sub - off };
  }

  function describe(e, l) {
    return e.loaf.name[l] + (l === 'th' ? ' ' : ', ') +
      WORDS.size[e.size][l].toLowerCase() + (l === 'th' ? ' ' : ', ') + WORDS.slice[e.slice][l].toLowerCase();
  }

  function message(l) {
    var es = entries(), r = SITE.round(), day = SITE.fmt(r.delivery, false, l);
    var d = deal(es), total = d.total;
    var name = els.name.value.trim(), addr = els.address.value.trim(), note = els.note.value.trim();
    var out = [];
    if (l === 'th') {
      out.push('สวัสดี Glotonito ขอสั่งขนมปังรอบส่ง ' + day + ' ค่ะ/ครับ');
      es.forEach(function (e) { out.push('• ' + describe(e, 'th') + ' × ' + e.qty + ' = ' + baht(e.price)); });
      if (d.off) out.push('สั่งก้อนใหญ่ 10 ก้อนขึ้นไป ลด 10%: -' + baht(d.off));
      out.push('รวมค่าขนมปัง ' + baht(total));
      if (d.free && state.how === 'delivery') out.push('ส่งฟรีในกรุงเทพฯ (ก้อนใหญ่ 5 ก้อนขึ้นไป)');
      out.push(state.how === 'delivery' ? 'จัดส่งที่: ' + (addr || '…') : 'รับเองที่ ' + CONFIG.pickup.th);
      if (name) out.push('ชื่อ: ' + name);
      if (note) out.push('หมายเหตุ: ' + note);
    } else {
      out.push('Hi Glotonito! I’d like to order for ' + day + ':');
      es.forEach(function (e) { out.push('• ' + describe(e, 'en') + ' × ' + e.qty + ' = ' + baht(e.price)); });
      if (d.off) out.push('10 Big loaves or more, 10% off: -' + baht(d.off));
      out.push('Bread total: ' + baht(total));
      if (d.free && state.how === 'delivery') out.push('Free Bangkok delivery (5 Big loaves or more)');
      out.push(state.how === 'delivery' ? 'Delivery to: ' + (addr || '…') : 'Pickup at ' + CONFIG.pickup.en);
      if (name) out.push('Name: ' + name);
      if (note) out.push('Note: ' + note);
    }
    return out.join('\n');
  }

  function writeMessage() {
    var l = SITE.lang(), text = message(l);
    els.msg.textContent = text;
    var enc = encodeURIComponent(text);
    if (CONFIG.lineId) {
      els.line.href = 'https://line.me/R/oaMessage/' + encodeURIComponent(CONFIG.lineId) + '/?' + enc;
    }
    var mail = 'mailto:' + CONFIG.email + '?subject=' +
      encodeURIComponent(l === 'th' ? 'สั่งขนมปัง Glotonito' : 'Glotonito order') + '&body=' + enc;
    els.email.forEach(function (a) { a.href = mail; });
    return text;
  }

  function render() {
    var es = entries();
    var count = es.reduce(function (s, e) { return s + e.qty; }, 0);
    var d = deal(es), total = d.total;

    list.querySelectorAll('.loaf').forEach(function (row) {
      var id = row.getAttribute('data-id'), p = state.pick[id];
      row.querySelectorAll('[data-size]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-size') === p.size)); });
      row.querySelectorAll('[data-slice]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-slice') === p.slice)); });
      row.querySelector('output').textContent = state.lines[key(id, p)] || 0;
      var mine = es.filter(function (e) { return e.loaf.id === id; });
      var n = mine.reduce(function (s, e) { return s + e.qty; }, 0);
      row.classList.toggle('picked', n > 0);
      row.querySelector('.in-order').innerHTML = n ? both({
        en: 'In your order: ' + mine.map(function (e) { return e.qty + ' × ' + WORDS.size[e.size].en.toLowerCase() + ', ' + WORDS.slice[e.slice].en.toLowerCase(); }).join('; '),
        th: 'ในออเดอร์: ' + mine.map(function (e) { return WORDS.size[e.size].th + ' ' + WORDS.slice[e.slice].th + ' × ' + e.qty; }).join(', ')
      }) : '';
    });

    els.empty.hidden = count > 0;
    els.filled.hidden = count === 0;
    els.lines.innerHTML = es.map(function (e) {
      return '<li><span class="line-name">' + both({ en: describe(e, 'en'), th: describe(e, 'th') }) + '</span>' +
        '<span class="stepper small">' +
          '<button type="button" data-line="' + esc(e.key) + '" data-d="-1" aria-label="One less / ลดลง">−</button>' +
          '<output>' + e.qty + '</output>' +
          '<button type="button" data-line="' + esc(e.key) + '" data-d="1" aria-label="One more / เพิ่ม">+</button>' +
        '</span><span class="line-price">' + baht(e.price) + '</span></li>';
    }).join('');
    els.total.textContent = baht(total);
    if (els.deal) {
      var n = (d.free ? BIG.off10 : BIG.freeDelivery) - d.loaves;
      // 2 Minis = 1 loaf, so half a loaf left means one more Mini
      var left = n === BIG.mini ? { en: '1 Mini', th: 'มินิ 1 ก้อน' } : { en: n + ' more', th: 'อีก ' + n + ' ก้อน' };
      els.deal.innerHTML = both(d.off
        ? { en: '10% off (-' + baht(d.off) + ') and free Bangkok delivery.', th: 'ลด 10% (-' + baht(d.off) + ') และส่งฟรีในกรุงเทพฯ' }
        : d.free
          ? { en: 'Free Bangkok delivery. Add ' + left.en + ' for 10% off.', th: 'ส่งฟรีในกรุงเทพฯ เพิ่ม' + left.th + ' ลด 10%' }
          : { en: 'Add ' + left.en + ' for free Bangkok delivery. 2 Minis count as 1 Big loaf.', th: 'เพิ่ม' + left.th + ' ส่งฟรีในกรุงเทพฯ ก้อนมินิ 2 ก้อน นับเป็นก้อนใหญ่ 1 ก้อน' });
    }
    els.addressRow.hidden = state.how !== 'delivery';

    els.bar.classList.toggle('has-items', count > 0);
    els.barText.innerHTML = both({
      en: count + (count === 1 ? ' loaf · ' : ' loaves · ') + baht(total),
      th: count + ' ชิ้น · ' + baht(total)
    });

    writeMessage();
    save();
  }

  /* ---------- sending ---------- */
  function ready() {
    if (state.how === 'delivery' && !els.address.value.trim()) {
      say({ en: 'Please add your delivery address first.', th: 'กรุณาใส่ที่อยู่จัดส่งก่อนนะคะ' });
      els.address.focus();
      return false;
    }
    return true;
  }
  function say(o) {
    els.status.innerHTML = both(o);
    clearTimeout(say.t);
    say.t = setTimeout(function () { els.status.textContent = ''; }, 6000);
  }
  function copy(text) {
    function fallback() {
      var t = document.createElement('textarea');
      t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
      document.body.appendChild(t); t.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(t);
      return ok ? Promise.resolve() : Promise.reject();
    }
    return navigator.clipboard && navigator.clipboard.writeText
      ? navigator.clipboard.writeText(text).catch(fallback)
      : fallback();
  }

  els.line.addEventListener('click', function (e) { if (!ready()) e.preventDefault(); });
  els.email.forEach(function (a) { a.addEventListener('click', function (e) { if (!ready()) e.preventDefault(); }); });
  els.copy.forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!ready()) return;
      copy(writeMessage()).then(function () {
        say({ en: 'Copied. Paste it into a chat with us and send.', th: 'คัดลอกแล้ว วางในแชทแล้วกดส่งได้เลย' });
      }, function () {
        basketEl.querySelector('details').open = true;
        say({ en: 'Your phone didn’t allow copying. The message is shown below to copy by hand.', th: 'คัดลอกอัตโนมัติไม่ได้ ข้อความอยู่ด้านล่าง กดค้างเพื่อคัดลอกได้' });
      });
    });
  });

  /* ---------- sticky bar on phones ---------- */
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (items) {
      els.bar.classList.toggle('basket-visible', items[0].isIntersecting);
    }, { threshold: 0.15 });
    seen.observe(basketEl);
  }

  SITE.onLang(writeMessage);
  render();
})();
