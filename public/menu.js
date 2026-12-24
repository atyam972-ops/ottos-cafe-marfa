/* Otto’s — the full menu page: filters, dish cards, preview dialog. */
(function () {
  'use strict';

  var DISHES = [
    /* ---------- Breakfast ---------- */
    {
      id: 'full-otto', name: 'The full Otto', cat: 'breakfast', price: 15, kind: 'cut', tile: '#a9bfd8',
      img: 'assets/img/d-full-otto.webp', badge: 'Most ordered', tone: 'navy', ls: true,
      note: 'Scrambled eggs, sausage, potatoes, sourdough',
      desc: 'The plate we are known for. Two eggs scrambled soft, house pork sausage, crisp fried potatoes and thick slices of sourdough from the five o’clock bake.',
      list: ['Two eggs, scrambled soft', 'House pork sausage patties', 'Fried potatoes with sea salt', 'Sourdough toast and salted butter'],
      pair: 'Black coffee — free refills until we close', tags: ['House favourite', 'Gluten-free on request'], size: 'One very full plate'
    },
    {
      id: 'berry-waffle', name: 'Berry waffle', cat: 'breakfast', price: 12, kind: 'cut', tile: '#f1c840',
      img: 'assets/img/d-berry-waffle.webp', badge: 'Weekend pick', tone: 'yellow', ls: true,
      note: 'Raspberries, blueberries, dark syrup',
      desc: 'A thick Belgian waffle, crisp at the edges and soft in the middle, piled with raspberries and blueberries and finished with warm dark syrup.',
      list: ['One thick Belgian waffle', 'Raspberries and blueberries', 'Warm dark maple syrup', 'A spoon of whipped butter'],
      pair: 'Iced coffee, brewed overnight', tags: ['Vegetarian', 'Sweet'], size: 'One waffle, plenty for one'
    },
    {
      id: 'two-eggs', name: 'Two eggs your way', cat: 'breakfast', price: 9, kind: 'cut', tile: '#d95848',
      img: 'assets/img/d-two-eggs.webp', badge: '', ls: true,
      note: 'Fried eggs, bacon, hash browns, toast',
      desc: 'Simple and done right. Two eggs any style you like, smoked bacon, a hash brown fried golden and your choice of toast.',
      list: ['Two eggs — fried, scrambled or poached', 'Smoked bacon', 'Golden hash brown', 'White or sourdough toast'],
      pair: 'Fresh orange juice, four oranges, nothing else', tags: ['Classic', 'Under 12 minutes'], size: 'One plate'
    },
    {
      id: 'pancakes', name: 'Pancakes', cat: 'breakfast', price: 11, kind: 'cut', tile: '#a9bfd8',
      img: 'assets/img/d-pancakes.webp', badge: '', ls: true,
      note: 'A stack of three, cherry sauce',
      desc: 'Three fat buttermilk pancakes off the griddle with warm cherry sauce made from the same fruit that goes into our pies.',
      list: ['Three buttermilk pancakes', 'Warm cherry sauce', 'Whipped butter', 'Powdered sugar, if you ask'],
      pair: 'Black coffee or a cappuccino', tags: ['Vegetarian', 'Sweet'], size: 'A stack of three'
    },
    {
      id: 'avocado-toast', name: 'Avocado toast', cat: 'breakfast', price: 12, kind: 'photo', tile: '#f1c840',
      img: 'assets/img/d-avocado-toast.webp', badge: 'New', tone: 'red',
      note: 'Smashed avocado, blistered tomatoes, lime, chilli',
      desc: 'Thick sourdough piled with smashed avocado, blistered cherry tomatoes, lime and a scatter of chilli flakes. Finished with good olive oil and flaky salt.',
      list: ['Toasted sourdough', 'Smashed avocado with lime', 'Blistered cherry tomatoes', 'Chilli flakes, olive oil, flaky salt'],
      pair: 'Iced coffee, brewed overnight', tags: ['Vegan', 'Vegetarian'], size: 'One generous slice'
    },
    {
      id: 'biscuits', name: 'Buttermilk biscuits', cat: 'breakfast', price: 7, kind: 'photo', tile: '#d95848',
      img: 'assets/img/d-biscuits.webp', badge: 'Baked at five', tone: 'navy',
      note: 'Two warm biscuits, honey butter, strawberry jam',
      desc: 'Two tall buttermilk biscuits from the first bake of the day, split warm and served with honey butter and strawberry jam we put up in the summer.',
      list: ['Two buttermilk biscuits', 'Whipped honey butter', 'House strawberry jam', 'Sea salt'],
      pair: 'Black coffee — free refills until we close', tags: ['Vegetarian', 'Baked here'], size: 'Two biscuits'
    },

    /* ---------- Lunch ---------- */
    {
      id: 'burger', name: 'Half burger and chips', cat: 'lunch', price: 13, kind: 'cut', tile: '#f1c840',
      img: 'assets/img/d-burger.webp', badge: '', ls: true,
      note: 'Quarter pound, house pickles, brioche',
      desc: 'A quarter-pound beef patty cooked on the flat top, house pickles, shredded lettuce and mustard on a toasted brioche bun, with a pile of house chips.',
      list: ['Quarter-pound beef patty', 'House pickles and mustard', 'Shredded lettuce, toasted brioche', 'House potato chips'],
      pair: 'Iced coffee, brewed overnight', tags: ['Lunch', 'Goes fast'], size: 'One half burger and chips'
    },
    {
      id: 'blt', name: 'The Main Street BLT', cat: 'lunch', price: 12, kind: 'photo', tile: '#a9bfd8',
      img: 'assets/img/d-blt.webp', badge: '', 
      note: 'Triple bacon, beefsteak tomato, butter lettuce',
      desc: 'A proper BLT: three rashers of smoked bacon, beefsteak tomato, butter lettuce and mayonnaise on toasted white bread, cut in half and served with chips.',
      list: ['Smoked bacon, three rashers', 'Beefsteak tomato and butter lettuce', 'Mayonnaise on toasted white bread', 'House potato chips'],
      pair: 'Tomato soup, if you want to make it a combo', tags: ['Lunch', 'Classic'], size: 'One sandwich, cut in half'
    },
    {
      id: 'soup', name: 'Tomato soup', cat: 'lunch', price: 8, kind: 'cut', tile: '#d95848',
      img: 'assets/img/d-soup.webp', badge: '', ls: true,
      note: 'Roasted tomatoes, parsley, croutons',
      desc: 'Roasted tomatoes blitzed smooth with a little cream, finished with parsley oil and sourdough croutons. It comes with warm bread.',
      list: ['Slow-roasted tomatoes', 'A touch of cream', 'Parsley oil and sourdough croutons', 'Warm bread on the side'],
      pair: 'Grilled cheese for dipping, or half a salad', tags: ['Vegetarian', 'Under 12 minutes'], size: 'One big bowl'
    },
    {
      id: 'grilled-cheese', name: 'Grilled cheese and tomato', cat: 'lunch', price: 11, kind: 'photo', tile: '#f1c840',
      img: 'assets/img/d-grilled-cheese.webp', badge: '', 
      note: 'Sharp cheddar, sourdough, cup of tomato soup',
      desc: 'Sharp cheddar folded between sourdough slices and griddled in butter until the crust is crisp and the cheese runs. Served with a cup of our tomato soup for dipping.',
      list: ['Sharp cheddar', 'Buttered sourdough, griddled golden', 'A cup of tomato soup', 'House potato chips'],
      pair: 'Black coffee or a small salad', tags: ['Vegetarian', 'Comfort'], size: 'One sandwich and a cup of soup'
    },
    {
      id: 'salad', name: 'Chicken salad', cat: 'lunch', price: 14, kind: 'cut', tile: '#a9bfd8',
      img: 'assets/img/d-salad.webp', badge: '', ls: true,
      note: 'Little gem, radicchio, apple, herbs',
      desc: 'Little gem and radicchio with roast chicken, crisp apple, soft herbs and a sharp mustard vinaigrette. Lighter than the rest of the menu, and just as filling.',
      list: ['Roast chicken breast', 'Little gem and radicchio', 'Crisp apple and soft herbs', 'Mustard vinaigrette'],
      pair: 'Fresh orange juice or iced tea', tags: ['Gluten-free', 'Lighter'], size: 'One big bowl'
    },
    {
      id: 'pickle-dog', name: 'Pickle dog', cat: 'lunch', price: 10, kind: 'cut', tile: '#f1c840',
      img: 'assets/img/d-pickle-dog.webp', badge: '', ls: true,
      note: 'Jalapeño, pink onion, mustard',
      desc: 'A griddled hot dog in a soft bun with pickled jalapeño, pink pickled onion, yellow mustard and a ribbon of mayo. Messy in the best way.',
      list: ['Griddled all-beef hot dog', 'Pickled jalapeño', 'Pink pickled onion', 'Yellow mustard and mayo'],
      pair: 'Black coffee — free refills until we close', tags: ['Lunch', 'A little spicy'], size: 'One dog'
    },

    /* ---------- Coffee & pie ---------- */
    {
      id: 'black-coffee', name: 'Black coffee', cat: 'coffee', price: 3, kind: 'cut', tile: '#d95848',
      img: 'assets/img/d-black-coffee.webp', badge: 'Free refills', tone: 'navy', ls: true,
      note: 'Free refills until we close',
      desc: 'Our house blend, ground to order and brewed by the pot. Medium roast, a little chocolate, a little orange. Refills are free until we close the doors.',
      list: ['House blend, medium roast', 'Brewed by the pot all day', 'Free refills until we close', 'Oat milk available'],
      pair: 'Cherry pie — the classic order', tags: ['Free refills', 'House blend'], size: '12 oz mug'
    },
    {
      id: 'cappuccino', name: 'Cappuccino', cat: 'coffee', price: 4, kind: 'photo', tile: '#a9bfd8',
      img: 'assets/img/d-cappuccino.webp', badge: 'Baker’s pick', tone: 'yellow',
      note: 'Two shots, steamed milk, a thin cap of foam',
      desc: 'Two shots of our house espresso with steamed milk and a thin cap of foam, dusted with cocoa if you like it the old way.',
      list: ['Two shots of house espresso', 'Steamed whole or oat milk', 'Thin cap of foam', 'Cocoa on request'],
      pair: 'Pecan pie, warm', tags: ['Espresso', 'Vegetarian'], size: '6 oz cup'
    },
    {
      id: 'iced-coffee', name: 'Iced coffee', cat: 'coffee', price: 5, kind: 'cut', tile: '#a9bfd8',
      img: 'assets/img/d-iced-coffee.webp', badge: '', ls: true,
      note: 'Brewed overnight, poured over big ice',
      desc: 'We brew a pot at night and leave it to go cold and smooth. Poured over big ice with a splash of milk, or black if you mean it.',
      list: ['Cold-brewed overnight', 'Poured over big ice', 'Milk or oat milk on request', 'No sugar needed'],
      pair: 'The Main Street BLT or avocado toast', tags: ['Overnight brew', 'Vegan'], size: '16 oz cup'
    },
    {
      id: 'orange-juice', name: 'Fresh orange juice', cat: 'coffee', price: 6, kind: 'cut', tile: '#f1c840',
      img: 'assets/img/d-orange-juice.webp', badge: '', ls: true,
      note: 'Four oranges, nothing else',
      desc: 'Squeezed to order while you wait. Four oranges, nothing else — no ice, no sugar, no water.',
      list: ['Four oranges, squeezed to order', 'Nothing else', 'Served cold', 'No added sugar'],
      pair: 'Two eggs your way', tags: ['Vegan', 'Squeezed to order'], size: '12 oz glass'
    },
    {
      id: 'cherry-pie', name: 'Cherry pie', cat: 'coffee', price: 6, kind: 'cut', tile: '#d95848',
      img: 'assets/img/d-cherry-pie.webp', badge: 'Sells out by two', tone: 'red', ls: true,
      note: 'Lattice top, baked every morning',
      desc: 'The one people drive in for. Sour cherries in a thick, glossy filling under a lattice top that we weave by hand, baked every morning at six.',
      list: ['Sour cherries, pitted by hand', 'Lattice top, woven by hand', 'Butter crust', 'Baked every morning at six'],
      pair: 'Black coffee — free refills until we close', tags: ['Baked here', 'Contains gluten'], size: 'One generous slice'
    },
    {
      id: 'pecan-pie', name: 'Pecan pie', cat: 'coffee', price: 6, kind: 'photo', tile: '#f1c840',
      img: 'assets/img/d-pecan-pie.webp', badge: 'Baker’s pick', tone: 'yellow',
      note: 'Dark brown sugar custard, butter crust, pecan halves',
      desc: 'Texas pecans in a dark brown-sugar custard on a blind-baked butter crust. Served warm with a spoon of whipped cream, or cold if you like it set.',
      list: ['Texas pecan halves', 'Dark brown-sugar custard', 'Butter crust, blind-baked', 'Whipped cream on the side'],
      pair: 'Cappuccino', tags: ['Baked here', 'Contains nuts'], size: 'One generous slice'
    }
  ];

  var CATS = [
    { id: 'all', label: 'Everything' },
    { id: 'breakfast', label: 'Breakfast' },
    { id: 'lunch', label: 'Lunch' },
    { id: 'coffee', label: 'Coffee & pie' }
  ];

  var grid = document.getElementById('mgrid');
  if (!grid) return;
  var chipsBox = document.getElementById('chips');
  var countEl = document.getElementById('mgridCount');
  var modal = document.getElementById('dishModal');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ESC = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var reduce = false; /* animations forced on by user request */

  var state = { cat: 'all', list: DISHES.slice(), open: -1, lastFocus: null };

  function stars(n) {
    var out = '';
    for (var i = 0; i < 5; i++) out += '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="' + (i < n ? 's-on' : 's-off') + '" d="M8 1.4l2 4.2 4.6.6-3.4 3.2.9 4.6L8 11.8 3.9 14l.9-4.6L1.4 6.2 6 5.6z"/></svg>';
    return '<span class="stars" aria-hidden="true">' + out + '</span>';
  }

  function priceLabel(n) { return '$' + n; }

  /* ---------- Cards ---------- */
  function cardHTML(d, i) {
    var tile = d.tile || '#a9bfd8';
    return '' +
      '<article class="dcard" data-id="' + d.id + '" data-cat="' + d.cat + '" data-reveal="tilt" style="--d:' + ((i % 3) * 90) + 'ms">' +
        '<a class="dcard__link" href="?dish=' + d.id + '" aria-label="' + ESC(d.name) + ', ' + priceLabel(d.price) + '. See the dish."></a>' +
        '<figure class="dcard__fig dcard__fig--' + d.kind + '" style="--tile:' + tile + '">' +
          (d.badge ? '<span class="dcard__badge' + (d.tone ? ' dcard__badge--' + d.tone : '') + '">' + ESC(d.badge) + '</span>' : '') +
          '<img src="' + d.img + '" alt="' + ESC(d.name) + '" loading="lazy" decoding="async" width="' + (d.kind === 'cut' ? 1200 : 900) + '" height="' + (d.kind === 'cut' ? 960 : 900) + '">' +
          '<span class="pt" style="--tag-fill:#f1c840;--tag-ink:#0d3f87"><svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M3.5 6.2C22 3.6 58 2 95.4 2.6C97.6 18 97 37 98.6 53.4C70 55 34 56.4 5.6 58.4C3 41 4.4 24 3.5 6.2Z"/></svg><span>' + priceLabel(d.price) + '</span></span>' +
        '</figure>' +
        '<div class="dcard__body">' +
          '<h3 class="dcard__name">' + ESC(d.name) + '</h3>' +
          '<p class="dcard__note">' + ESC(d.note) + '</p>' +
          '<ul class="dcard__tags">' + d.tags.map(function (t) { return '<li>' + ESC(t) + '</li>'; }).join('') + '</ul>' +
          '<span class="dcard__more">See the dish <svg width="16" height="12" viewBox="0 0 16 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h13M9.5 1.5L14 6l-4.5 4.5"/></svg></span>' +
        '</div>' +
      '</article>';
  }

  function renderGrid(cat, animate) {
    state.cat = cat;
    state.list = DISHES.filter(function (d) { return cat === 'all' || d.cat === cat; });
    grid.innerHTML = state.list.map(function (d, i) { return cardHTML(d, i); }).join('');
    var cards = Array.prototype.slice.call(grid.children);
    if (countEl) countEl.textContent = state.list.length + (state.list.length === 1 ? ' dish' : ' dishes');
    cards.forEach(function (c, i) {
      if (window.__reveal) window.__reveal([c]);
      if (animate && !reduce) {
        c.classList.add('is-entering');
        c.style.animationDelay = (i % 6) * 45 + 'ms';
        c.addEventListener('animationend', function () { c.classList.remove('is-entering'); c.style.animationDelay = ''; }, { once: true });
      }
    });
    // chips
    Array.prototype.forEach.call(chipsBox.querySelectorAll('.chip'), function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-cat') === cat ? 'true' : 'false');
    });
  }

  /* ---------- Chips ---------- */
  CATS.forEach(function (c) {
    var n = c.id === 'all' ? DISHES.length : DISHES.filter(function (d) { return d.cat === c.id; }).length;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip';
    b.setAttribute('data-cat', c.id);
    b.setAttribute('aria-pressed', c.id === 'all' ? 'true' : 'false');
    b.innerHTML = ESC(c.label) + ' <small>' + n + '</small>';
    b.addEventListener('click', function () {
      if (state.cat === c.id) return;
      renderGrid(c.id, true);
      var url = c.id === 'all' ? location.pathname : location.pathname + '?cat=' + c.id;
      try { history.replaceState(null, '', url); } catch (e) {}
    });
    chipsBox.appendChild(b);
  });

  /* ---------- Preview dialog ---------- */
  function fill(d, idx) {
    state.open = idx;
    var media = $('.dishmodal__media', modal);
    media.className = 'dishmodal__media dishmodal__media--' + d.kind;
    media.style.setProperty('--tile', d.tile || '#a9bfd8');
    var img = $('img', media);
    img.src = d.img;
    img.alt = d.name;
    $('.pt > span', media).textContent = priceLabel(d.price);
    $('.dishmodal__cat', media).textContent = CATS.filter(function (c) { return c.id === d.cat; })[0].label;
    $('.dishmodal__title', modal).textContent = d.name;
    $('.dishmodal__note', modal).textContent = d.desc;
    $('.dishmodal__ing', modal).innerHTML = d.list.map(function (x) { return '<li>' + ESC(x) + '</li>'; }).join('');
    $('.dishmodal__pair-t', modal).textContent = d.pair;
    $('.dishmodal__tags', modal).innerHTML = d.tags.map(function (t) { return '<li>' + ESC(t) + '</li>'; }).join('') + (d.size ? '<li>' + ESC(d.size) + '</li>' : '');
    $('.dishmodal__ls', modal).hidden = !d.ls;
    $('.dishmodal__count', modal).textContent = (idx + 1) + ' / ' + state.list.length;
  }

  function openDish(id) {
    var idx = -1;
    for (var i = 0; i < state.list.length; i++) if (state.list[i].id === id) { idx = i; break; }
    if (idx < 0) return;
    state.lastFocus = document.activeElement;
    fill(state.list[idx], idx);
    modal.hidden = false;
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('nav-open');
    requestAnimationFrame(function () { requestAnimationFrame(function () { modal.classList.add('is-open'); }); });
    var closeBtn = $('.dishmodal__close', modal);
    if (closeBtn) closeBtn.focus({ preventScroll: true });
    try { history.replaceState(null, '', location.pathname + '?dish=' + id); } catch (e) {}
  }

  function closeDish() {
    if (modal.hidden) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('nav-open');
    state.open = -1;
    var done = function () {
      modal.hidden = true;
      try { history.replaceState(null, '', location.pathname + (state.cat === 'all' ? '' : '?cat=' + state.cat)); } catch (e) {}
    };
    if (reduce) done(); else setTimeout(done, 260);
    if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus({ preventScroll: true });
  }

  function step(dir) {
    if (state.open < 0 || !state.list.length) return;
    var n = (state.open + dir + state.list.length) % state.list.length;
    var d = state.list[n];
    fill(d, n);
    var box = $('.dishmodal__box', modal);
    if (box && !reduce) {
      box.animate([
        { opacity: .35, transform: 'translateY(' + (dir > 0 ? 14 : -14) + 'px) scale(.99)' },
        { opacity: 1, transform: 'none' }
      ], { duration: 380, easing: 'cubic-bezier(.32,.72,0,1)' });
    }
    var media = $('.dishmodal__media', modal);
    if (media && !reduce) {
      media.animate([{ opacity: .4, transform: 'scale(1.03)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.32,.72,0,1)' });
    }
    try { history.replaceState(null, '', location.pathname + '?dish=' + d.id); } catch (e) {}
  }

  grid.addEventListener('click', function (e) {
    var link = e.target.closest('.dcard__link');
    if (!link) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    openDish(link.closest('.dcard').getAttribute('data-id'));
  });

  if (modal) {
    $('.dishmodal__scrim', modal).addEventListener('click', closeDish);
    $('.dishmodal__close', modal).addEventListener('click', closeDish);
    $('.dishmodal__prev', modal).addEventListener('click', function () { step(-1); });
    $('.dishmodal__next', modal).addEventListener('click', function () { step(1); });
    document.addEventListener('keydown', function (e) {
      if (modal.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); closeDish(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); step(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1); }
      else if (e.key === 'Tab') {
        // keep focus inside the dialog
        var f = Array.prototype.slice.call(modal.querySelectorAll('button, a[href], [tabindex="0"]')).filter(function (el) { return el.offsetParent !== null; });
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
  }

  /* ---------- Boot: deep links ---------- */
  var params = new URLSearchParams(location.search);
  var cat = params.get('cat');
  if (cat && CATS.some(function (c) { return c.id === cat; })) renderGrid(cat, false);
  else renderGrid('all', false);

  var want = params.get('dish') || (location.hash.indexOf('#d-') === 0 ? location.hash.slice(3) : '');
  if (want) {
    var target = DISHES.filter(function (d) { return d.id === want; })[0];
    if (target) {
      if (state.cat !== 'all' && target.cat !== state.cat) renderGrid('all', false);
      setTimeout(function () { openDish(want); }, 350);
    }
  }
})();
