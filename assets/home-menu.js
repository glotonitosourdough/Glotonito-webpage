/* Draws the home page menu (photo, name, Big and Mini price) from assets/menu.js.
   Change loaves and prices in assets/menu.js, not here. */
(function () {
  var list = document.querySelector('[data-home-menu]');
  if (!list || typeof MENU === 'undefined') return;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function both(o) { return '<span lang="en">' + esc(o.en) + '</span><span lang="th">' + esc(o.th) + '</span>'; }
  list.innerHTML = MENU.filter(function (l) { return l.onMenu; }).map(function (l) {
    var pic = l.photo ? '<img src="' + esc(l.photo) + '" alt="" loading="lazy">' : '<span class="m-pic-empty"></span>';
    var extra = (l.allergens || []).filter(function (a) { return a !== 'wheat'; }).map(function (a) { return WORDS.allergen[a]; });
    var note = extra.length ? '<small>' + both({ en: 'Contains ' + extra.map(function (w) { return w.en; }).join(', '), th: 'มี' + extra.map(function (w) { return w.th; }).join(' ') }) + '</small>' : '';
    return '<li>' + pic + '<span class="m-name">' + both(l.name) + note + '</span><span class="m-p">' + l.price.half + '</span><span class="m-p">' + l.price.full + '</span></li>';
  }).join('');
})();
