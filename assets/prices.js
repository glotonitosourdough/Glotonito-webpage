/* ─────────────────────────────────────────────────────────────
   Glotonito Sourdough — the price table (home, menu and pre-order dates pages)
   Draws every [data-price-rows]: a navy row for each group, then its items.
   Sourdough loaves and prices come from assets/menu.js.
   OTHER below holds the other groups (edit names, notes and prices here).
   On the pre-order dates page, THIS_WEEK can pick loaves, rename one
   for that page, or mark a loaf sold out.
   ───────────────────────────────────────────────────────────── */
var OTHER = [
  { group: { en: 'Other bread', th: 'ขนมปังอื่น ๆ' }, soon: true, items: [
    { name: { en: 'Focaccia', th: 'โฟคาเชีย' }, note: { en: 'Olive, rosemary and more', th: 'มะกอก โรสแมรี่ และอื่น ๆ' } },
    { name: { en: 'Bagels', th: 'เบเกิล' }, note: { en: 'Minimum order 4', th: 'สั่งขั้นต่ำ 4 ชิ้น' } }
  ] },
  { group: { en: 'Drinks', th: 'เครื่องดื่ม' }, soon: true, items: [
    { name: { en: 'Cold brew', th: 'โคลด์บรูว์' }, note: { en: 'Slow-steeped coffee', th: 'กาแฟสกัดเย็น' } }
  ] }
];

(function () {
  var bodies = document.querySelectorAll('[data-price-rows]');
  if (!bodies.length || typeof MENU === 'undefined') return;
  var W = window.THIS_WEEK || {};
  var names = W.names || {}, soldOut = W.soldOut || [];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function both(o) { return '<span lang="en">' + esc(o.en) + '</span><span lang="th">' + esc(o.th) + '</span>'; }
  var SOON = { en: 'Coming soon', th: 'เร็ว ๆ นี้' };
  function group(g, soon) {
    return '<tr class="group"><td colspan="3">' + both(g) + (soon ? ' <span class="group-soon">' + both(SOON) + '</span>' : '') + '</td></tr>';
  }
  var byId = {};
  MENU.forEach(function (m) { byId[m.id] = m; });
  var ids = W.loaves || MENU.filter(function (m) { return m.onMenu; }).map(function (m) { return m.id; });
  var html = group({ en: 'Sourdough', th: 'ซาวร์โดว์' }, false) + ids.filter(function (id) { return byId[id]; }).map(function (id) {
    var m = byId[id], n = names[id] || m.name, sold = soldOut.indexOf(id) !== -1;
    return '<tr' + (sold ? ' class="sold"' : '') + '><td>' + both(n) +
      '<span class="sub"><span lang="en">' + esc(n.th) + '</span><span lang="th">' + esc(n.en) + '</span>' +
      (sold ? ' · ' + both({ en: 'sold out', th: 'หมดแล้ว' }) : '') + '</span></td>' +
      '<td class="p">฿' + m.price.full + '</td><td class="p">฿' + m.price.half + '</td></tr>';
  }).join('');
  OTHER.forEach(function (g) {
    html += group(g.group, g.soon) + g.items.map(function (it) {
      return '<tr class="soon-row"><td>' + both(it.name) + (it.note ? '<span class="sub">' + both(it.note) + '</span>' : '') +
        '</td><td class="p soon" colspan="2">' + both(SOON) + '</td></tr>';
    }).join('');
  });
  Array.prototype.forEach.call(bodies, function (b) { b.innerHTML = html; });
})();
