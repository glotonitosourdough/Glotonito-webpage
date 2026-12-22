/* Draws the plain menu table (menu page) from assets/menu.js.
   Change loaves and prices in assets/menu.js, not here. */
(function () {
  var body = document.querySelector('[data-menu-table]');
  if (!body || typeof MENU === 'undefined') return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function both(o) { return '<span lang="en">' + esc(o.en) + '</span><span lang="th">' + esc(o.th) + '</span>'; }
  var rows = MENU.filter(function (l) { return l.onMenu; }).map(function (l) {
    var extra = (l.allergens || []).filter(function (a) { return a !== 'wheat'; }).map(function (a) { return WORDS.allergen[a]; });
    var note = [];
    if (extra.length) note.push({ en: 'Contains ' + extra.map(function (w) { return w.en; }).join(', '), th: 'มี' + extra.map(function (w) { return w.th; }).join(' ') });
    if (l.weight && (l.weight.half || l.weight.full)) note.push({ en: (l.weight.half || '–') + ' / ' + (l.weight.full || '–'), th: (l.weight.half || '–') + ' / ' + (l.weight.full || '–') });
    var a = note.length ? '<span class="a">' + note.map(both).join(' · ') + '</span>' : '';
    return '<tr><td><span class="n">' + both(l.name) + '</span>' + a + '</td><td class="p">' + l.price.half + ' / ' + l.price.full + '</td></tr>';
  });
  body.innerHTML = rows.join('');
})();
