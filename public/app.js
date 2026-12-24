(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function clamp(v, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, v)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function localISO(d) { return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }

  /* Cubic-bezier solver (same curves as the original site) */
  function bezier(x1, y1, x2, y2) {
    var cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
    var cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
    function sampleX(t) { return ((ax * t + bx) * t + cx) * t; }
    function sampleY(t) { return ((ay * t + by) * t + cy) * t; }
    function dX(t) { return (3 * ax * t + 2 * bx) * t + cx; }
    return function (x) {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      var t = x;
      for (var i = 0; i < 6; i++) {
        var e = sampleX(t) - x;
        var d = dX(t);
        if (Math.abs(e) < 1e-5 || Math.abs(d) < 1e-6) break;
        t -= e / d;
      }
      return sampleY(t);
    };
  }
  var EASE = bezier(0.32, 0.72, 0, 1);
  var EASE_IO = bezier(0.65, 0, 0.35, 1);

  /* =========================================================
     Load: page cover lifts, hero pieces arrive
     (exact timings of the original appear animations)
     ========================================================= */
  var cover = $('#cover');
  if (cover) {
    if (reduce) cover.classList.add('is-done');
    else cover.addEventListener('animationend', function () { cover.classList.add('is-done'); });
  }

  /* =========================================================
     Navigation: strip gathers into the pill + panel unrolls,
     hides before the footer, links roll over + hand-drawn line
     ========================================================= */
  var nav = $('#nav');
  var foot = $('.foot');
  var menuSec = $('.menu');
  var navLinks = $$('.nav__links a');
  function updateNav() {
    var y = window.scrollY;
    var atFooter = foot && foot.getBoundingClientRect().top < Math.max(90, window.innerHeight * 0.45);
    var scrolled = y > 80;
    nav.classList.toggle('is-scrolled', scrolled);
    nav.classList.toggle('is-hidden', !!atFooter && !nav.matches(':focus-within'));
  }

  /* =========================================================
     Scroll reveals (cards, menu button, long-table plates,
     chairs) — tween y + rotate, ease [.32,.72,0,1]
     ========================================================= */
  function onInView(els, opts, cb) {
    if (!('IntersectionObserver' in window) || reduce) {
      els.forEach(function (el) { cb(el); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { io.unobserve(e.target); cb(e.target); }
      });
    }, opts);
    els.forEach(function (el) { io.observe(el); });
  }
  onInView($$('[data-rise], [data-rise-sm]'), { threshold: 0.12, rootMargin: '0px 0px -4% 0px' }, function (el) {
    el.classList.add('in');
  });

  /* =========================================================
     On the line: polaroids swing on a bouncy spring when
     hovered (stiffness 110, damping 5, mass 1) and straighten
     ========================================================= */
  function runSwing(swing, st, k, c) {
    if (st.raf) return;
    var last = 0;
    function loop(now) {
      var dt = last ? Math.min(0.032, (now - last) / 1000) : 1 / 60;
      last = now;
      var steps = Math.max(1, Math.ceil(dt * 240));
      var h = dt / steps;
      for (var i = 0; i < steps; i++) {
        var a = -k * (st.x - st.target) - c * st.v;
        st.v += a * h;
        st.x += st.v * h;
      }
      swing.style.transform = 'rotate(' + st.x.toFixed(3) + 'deg)';
      if (Math.abs(st.x - st.target) > 0.02 || Math.abs(st.v) > 0.04) {
        st.raf = requestAnimationFrame(loop);
      } else {
        st.x = st.target; st.v = 0; st.raf = 0;
        swing.style.transform = 'rotate(' + st.x + 'deg)';
      }
    }
    st.raf = requestAnimationFrame(loop);
  }
  $$('.polaroid').forEach(function (card) {
    var swing = $('.polaroid__swing', card);
    if (!swing) return;
    var tilt = parseFloat(card.style.getPropertyValue('--tilt')) || 0;
    var st = { x: tilt, v: 0, target: tilt, raf: 0 };
    swing.style.transform = 'rotate(' + tilt + 'deg)';
    if (reduce) return;
    function enter() { st.target = 0; runSwing(swing, st, 110, 5); }
    function leave() { st.target = tilt; runSwing(swing, st, 110, 5); }
    card.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') enter(); });
    card.addEventListener('pointerleave', leave);
    card.addEventListener('focus', enter);
    card.addEventListener('blur', leave);
  });

  /* =========================================================
     Lazy Susan — the circular menu of the original site:
     drag / swipe the wheel, click a dish, arrow keys; the wheel
     spins in on first view; price tag pops, text blurs over
     ========================================================= */
  var DISHES = [
    { id: 'full-otto', name: 'The full Otto', note: 'Scrambled eggs, sausage, potatoes, sourdough', price: '$15', tile: '#a9bfd8', img: 'assets/img/d-full-otto.webp' },
    { id: 'berry-waffle', name: 'Berry waffle', note: 'Raspberries, blueberries, dark syrup', price: '$12', tile: '#f1c840', img: 'assets/img/d-berry-waffle.webp' },
    { id: 'two-eggs', name: 'Two eggs your way', note: 'Fried eggs, bacon, hash browns, toast', price: '$9', tile: '#d95848', img: 'assets/img/d-two-eggs.webp' },
    { id: 'pancakes', name: 'Pancakes', note: 'A stack of three, cherry sauce', price: '$11', tile: '#a9bfd8', img: 'assets/img/d-pancakes.webp' },
    { id: 'burger', name: 'Half burger and chips', note: 'Quarter pound, house pickles, brioche', price: '$13', tile: '#f1c840', img: 'assets/img/d-burger.webp' },
    { id: 'soup', name: 'Tomato soup', note: 'Roasted tomatoes, parsley, croutons', price: '$8', tile: '#d95848', img: 'assets/img/d-soup.webp' },
    { id: 'salad', name: 'Chicken salad', note: 'Little gem, radicchio, apple, herbs', price: '$14', tile: '#a9bfd8', img: 'assets/img/d-salad.webp' },
    { id: 'pickle-dog', name: 'Pickle dog', note: 'Jalapeño, pink onion, mustard', price: '$10', tile: '#f1c840', img: 'assets/img/d-pickle-dog.webp' },
    { id: 'black-coffee', name: 'Black coffee', note: 'Free refills until we close', price: '$3', tile: '#d95848', img: 'assets/img/d-black-coffee.webp' },
    { id: 'iced-coffee', name: 'Iced coffee', note: 'Brewed overnight, poured over big ice', price: '$5', tile: '#a9bfd8', img: 'assets/img/d-iced-coffee.webp' },
    { id: 'orange-juice', name: 'Fresh orange juice', note: 'Four oranges, nothing else', price: '$6', tile: '#f1c840', img: 'assets/img/d-orange-juice.webp' },
    { id: 'cherry-pie', name: 'Cherry pie', note: 'Lattice top, baked every morning', price: '$6', tile: '#d95848', img: 'assets/img/d-cherry-pie.webp' }
  ];
  var STEP = 30;

  function lsShape(deg, hole) {
    var e = deg * Math.PI / 180;
    var n = 2 * Math.sin(e);
    var r = 1 - hole * Math.cos(e);
    var i = 0.016, t = hole;
    var a = function (x, y) {
      return [(n / 2 + x * Math.sin(y)) / n, (1 - x * Math.cos(y)) / r].map(function (v) { return v.toFixed(4); }).join(' ');
    };
    var s = function (x) { return (x / n).toFixed(4) + ' ' + (x / r).toFixed(4) + ' 0 0'; };
    var c = i, l = i / t;
    return {
      w: n, h: r,
      d: 'M' + a(1, -e + c) + 'A' + s(1) + ' 1 ' + a(1, e - c) + 'Q' + a(1, e) + ' ' + a(.984, e) +
        'L' + a(t + i, e) + 'Q' + a(t, e) + ' ' + a(t, e - l) + 'A' + s(t) + ' 0 ' + a(t, -e + l) +
        'Q' + a(t, -e) + ' ' + a(t + i, -e) + 'L' + a(.984, -e) + 'Q' + a(1, -e) + ' ' + a(1, -e + c) + 'Z'
    };
  }

  var ls = $('#ls');
  var lsRoom = ls;
  if (ls) {
    var hub = $('#lsHub'), wheel = $('#lsWheel'), priceWrap = $('#lsPriceWrap'), priceBox = $('#lsPrice');
    var center = $('#lsCenter'), textBox = $('#lsText');
    var clipPathEl = $('#lsClipPath');
    var lsTiles = [], lsState = { rot: -2 * STEP, N: -1, P: null, key: '', tween: 0, textNode: null, priceNode: null };

    function lsParams() {
      var w = window.innerWidth;
      if (w <= 600) return { r: 88, cy: 66, hole: 46, ty: 76, name: 46, note: 18, price: 44, h: 146 };
      if (w <= 999) return { r: 72, cy: 96, hole: 56, ty: 84, name: 64, note: 20, price: 46, h: 86 };
      return { r: 64, cy: 120, hole: 64, ty: 90, name: 100, note: 26, price: 62, h: 62 };
    }

    function applyWheel() { wheel.style.transform = 'rotate(' + lsState.rot + 'deg)'; }

    function buildLs(p) {
      var M = lsShape(STEP / 2 - 1.1, p.hole / 100);
      clipPathEl.setAttribute('d', M.d);
      wheel.innerHTML = '';
      lsTiles = DISHES.map(function (d, i) {
        var t = document.createElement('div');
        t.className = 'ls__tile';
        t.style.cssText = 'position:absolute;left:50%;top:0;width:' + (M.w * 50) + '%;height:' + (M.h * 50) + '%;margin-left:' + (-M.w * 25) + '%;transform-origin:50% ' + (100 / M.h) + '%;transform:rotate(' + (i * STEP) + 'deg);pointer-events:none';
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'ls-tile'; b.setAttribute('aria-label', 'Show ' + d.name); b.setAttribute('aria-pressed', 'false'); b.dataset.i = i;
        var s = document.createElement('span');
        s.style.cssText = 'position:absolute;inset:0;clip-path:url(#lsClip)';
        s.style.setProperty('--tile', d.tile);
        var img = document.createElement('img');
        img.src = d.img; img.alt = ''; img.loading = 'lazy'; img.decoding = 'async'; img.draggable = false;
        img.setAttribute('data-cut', '');
        b.appendChild(s); b.appendChild(img); t.appendChild(b); wheel.appendChild(t);
        return t;
      });
    }

    function layoutLs(rebuild) {
      var p = lsParams();
      var W = lsRoom.clientWidth;
      if (!W) return;
      lsRoom.style.height = Math.round(W * p.h / 100) + 'px';
      var size = 2 * p.r / 100 * W;
      hub.style.left = '50%';
      hub.style.top = p.cy + '%';
      wheel.style.width = size + 'px';
      wheel.style.height = size + 'px';
      wheel.style.left = (-size / 2) + 'px';
      wheel.style.top = (-size / 2) + 'px';
      var le = (p.r * p.hole / 100 + p.r * 0.015) * W / 100;
      var a = 12.3 * Math.PI / 180;
      priceWrap.style.left = Math.round(W * 0.5 + Math.sin(a) * le) + 'px';
      priceWrap.style.top = Math.round(W * p.h / 100 * p.cy / 100 - Math.cos(a) * le) + 'px';
      center.style.top = p.ty + '%';
      center.style.width = 'min(' + (p.hole / 100 * p.r * 1.45).toFixed(2) + 'cqw, 76cqw)';
      var key = p.r + '/' + p.hole;
      var changed = key !== lsState.key;
      lsState.key = key; lsState.P = p;
      if (changed && rebuild) { buildLs(p); markPressed(); }
      // refresh text + price at the new sizes
      if (lsState.N >= 0) { renderText(lsState.N, false); renderPrice(lsState.N, false); }
    }

    function markPressed() {
      lsTiles.forEach(function (t, i) {
        var on = i === lsState.N;
        t.style.zIndex = on ? 2 : 1;
        $('.ls-tile', t).setAttribute('aria-pressed', on ? 'true' : 'false');
      });
    }

    function renderText(n, animate) {
      var p = lsState.P, d = DISHES[n];
      var node = document.createElement('div');
      node.style.cssText = 'grid-area:1 / 1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:14px';
      var h = document.createElement('h3');
      h.style.cssText = 'margin:0;font-family:var(--display);font-weight:400;letter-spacing:0;line-height:1.02;font-size:' + p.name + 'px;color:var(--cream);text-align:center';
      h.textContent = d.name;
      var q = document.createElement('p');
      q.style.cssText = 'margin:0;font-family:var(--body);font-weight:500;line-height:1.25;letter-spacing:-.035em;color:var(--yellow);text-wrap:balance;font-size:' + p.note + 'px';
      q.textContent = d.note;
      node.appendChild(h); node.appendChild(q);
      var old = lsState.textNode;
      textBox.appendChild(node);
      lsState.textNode = node;
      if (old) {
        if (animate && !reduce) {
          var out = old.animate([
            { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0)' },
            { opacity: 0, filter: 'blur(8px)', transform: 'translateY(-14px)' }
          ], { duration: 500, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' });
          out.onfinish = function () { if (old.parentNode) old.parentNode.removeChild(old); };
          setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 650);
        } else if (old.parentNode) old.parentNode.removeChild(old);
      }
      if (animate && !reduce) {
        node.animate([
          { opacity: 0, filter: 'blur(8px)', transform: 'translateY(14px)' },
          { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0)' }
        ], { duration: 500, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'backwards' });
      }
    }

    function renderPrice(n, animate) {
      var p = lsState.P, d = DISHES[n];
      var pop = document.createElement('div');
      pop.style.cssText = 'transform-origin:50% 50%';
      var tag = document.createElement('span');
      tag.className = 'pt';
      tag.style.cssText = '--tilt:-7deg;--tag-fill:#f1c840;--tag-ink:#0d3f87;font-size:' + p.price + 'px';
      tag.innerHTML = '<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path d="M3.5 6.2C22 3.6 58 2 95.4 2.6C97.6 18 97 37 98.6 53.4C70 55 34 56.4 5.6 58.4C3 41 4.4 24 3.5 6.2Z"/></svg><span></span>';
      tag.querySelector('span').textContent = d.price;
      pop.appendChild(tag);
      var old = lsState.priceNode;
      priceBox.appendChild(pop);
      lsState.priceNode = pop;
      if (old) {
        if (animate && !reduce) {
          var out = old.animate([
            { transform: 'scale(1) rotate(0deg)', opacity: 1 },
            { transform: 'scale(0) rotate(30deg)', opacity: 0 }
          ], { duration: 180, easing: 'cubic-bezier(.4,0,1,1)', fill: 'forwards' });
          out.onfinish = function () { if (old.parentNode) old.parentNode.removeChild(old); };
          setTimeout(function () { if (old.parentNode) old.parentNode.removeChild(old); }, 260);
        } else if (old.parentNode) old.parentNode.removeChild(old);
      }
      if (animate && !reduce) {
        pop.animate([
          { transform: 'scale(0) rotate(-40deg)', opacity: 0 },
          { offset: 0.55, transform: 'scale(1.12) rotate(5deg)', opacity: 1 },
          { offset: 0.78, transform: 'scale(.95) rotate(-3deg)', opacity: 1 },
          { transform: 'scale(1) rotate(0deg)', opacity: 1 }
        ], { duration: 900, delay: 480, easing: 'cubic-bezier(.25,.7,.35,1)', fill: 'backwards' });
      }
    }

    function setN(i, animate) {
      var n = ((i % DISHES.length) + DISHES.length) % DISHES.length;
      var prev = lsState.N;
      lsState.N = n;
      markPressed();
      renderText(n, animate && prev >= 0);
      renderPrice(n, animate && prev >= 0);
      var ord = document.getElementById('lsOrder');
      if (ord && DISHES[n].id) ord.setAttribute('href', 'menu.html?dish=' + DISHES[n].id);
    }

    function cancelTween() { if (lsState.tween) { cancelAnimationFrame(lsState.tween); lsState.tween = 0; } }

    function spinTo(target, dur, done) {
      cancelTween();
      if (reduce || !dur) {
        lsState.rot = target; applyWheel();
        if (done) done();
        return;
      }
      var from = lsState.rot, start = performance.now();
      function step(now) {
        var t = clamp((now - start) / dur);
        lsState.rot = from + (target - from) * EASE(t);
        applyWheel();
        if (t < 1) lsState.tween = requestAnimationFrame(step);
        else { lsState.tween = 0; if (done) done(); }
      }
      lsState.tween = requestAnimationFrame(step);
    }

    function goToTile(t) {
      var base = -t * STEP;
      var target = base + Math.round((lsState.rot - base) / 360) * 360;
      spinTo(target, 950);
      setN(t, true);
    }
    function snapToNearest() {
      var t = Math.round(-lsState.rot / STEP);
      var target = -t * STEP;
      spinTo(target, 950);
      setN(t, true);
    }
    function stepDir(d) {
      var t = lsState.N + d;
      goToTile(t);
    }

    /* drag / swipe the wheel */
    var drag = { on: false, moved: 0, last: 0, speed: 0, time: 0, id: null };
    function pointerAngle(ev) {
      var r = lsRoom.getBoundingClientRect();
      var cx = r.left + r.width * 0.5;
      var cy = r.top + r.height * (lsState.P.cy / 100);
      return Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180 / Math.PI;
    }
    wheel.addEventListener('pointerdown', function (ev) {
      if (reduce || (ev.pointerType === 'mouse' && ev.button !== 0)) return;
      cancelTween();
      drag.on = true; drag.moved = 0; drag.last = pointerAngle(ev); drag.speed = 0; drag.time = performance.now(); drag.id = ev.pointerId;
      lsRoom.classList.add('is-drag');
    });
    window.addEventListener('pointermove', function (ev) {
      if (!drag.on || ev.pointerId !== drag.id) return;
      var a = pointerAngle(ev);
      var d = a - drag.last;
      if (d > 180) d -= 360;
      if (d < -180) d += 360;
      var now = performance.now();
      drag.speed = 0.7 * drag.speed + 0.3 * d / Math.max(8, now - drag.time);
      drag.time = now; drag.last = a; drag.moved += Math.abs(d);
      if (drag.moved > 1 && wheel.setPointerCapture) {
        try { wheel.setPointerCapture(ev.pointerId); } catch (e) { /* noop */ }
      }
      lsState.rot += d;
      applyWheel();
    });
    function endDrag(ev) {
      if (!drag.on || ev.pointerId !== drag.id) return;
      drag.on = false;
      lsRoom.classList.remove('is-drag');
      if (drag.moved > 1) {
        lsState.rot += drag.speed * 260;
        applyWheel();
        snapToNearest();
      } else {
        var host = ev.target && ev.target.closest ? ev.target.closest('.ls-tile') : null;
        if (host) goToTile(+host.dataset.i);
      }
    }
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);

    lsRoom.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight') { ev.preventDefault(); stepDir(1); }
      else if (ev.key === 'ArrowLeft') { ev.preventDefault(); stepDir(-1); }
    });
    $('#lsPrev').addEventListener('click', function () { stepDir(-1); });
    $('#lsNext').addEventListener('click', function () { stepDir(1); });

    // init
    lsState.P = lsParams();
    buildLs(lsState.P);
    lsState.key = lsState.P.r + '/' + lsState.P.hole;
    layoutLs(false);
    lsState.rot = -2 * STEP; applyWheel();
    setN(0, false);
    if (!reduce) {
      var lsIO = new IntersectionObserver(function (entries) {
        if (entries[0].isIntersecting) {
          lsIO.disconnect();
          lsState.rot = -2 * STEP; applyWheel();
          spinTo(0, 1800, function () { setN(0, true); });
        }
      }, { threshold: 0.35 });
      lsIO.observe(lsRoom);
    } else {
      lsState.rot = 0; applyWheel();
    }
    window.__layoutLs = layoutLs;
  }

  /* =========================================================
     One long table: the whole track scrolls sideways with the
     page (CSS handles the transforms from --p); plates pop in
     ========================================================= */
  var lt = $('.lt'), ltRoom = $('.lt-room');
  function updateLt() {
    if (!lt || !ltRoom) return;
    var r = ltRoom.getBoundingClientRect();
    var total = ltRoom.offsetHeight - window.innerHeight;
    if (total <= 0) { lt.style.setProperty('--p', '0'); return; }
    lt.style.setProperty('--p', clamp(-r.top / total).toFixed(4));
  }
  onInView($$('.lt-plate'), { threshold: 0.15 }, function (el) { el.classList.add('is-in'); });

  /* =========================================================
     Chairs ("Tap a chair for everyone who is coming") + the
     big "Table for 3" counter, both driving the booking party
     ========================================================= */
  var CHAIRS = ['assets/img/ch-yellow.webp', 'assets/img/ch-red.webp', 'assets/img/ch-blue.webp'];
  var SEATS = 8;
  var party = 0;
  var chRow = $('.ch-row');
  var seats = [];
  var partyNum = $('#partyNum');
  var partyMinus = $('#partyMinus');
  var partyPlus = $('#partyPlus');

  function mirror(i) { return i % 2 ? 'scaleX(-1)' : 'none'; }
  if (chRow) {
    for (var si = 0; si < SEATS; si++) {
      (function (i) {
        var btn = document.createElement('button');
        btn.type = 'button'; btn.className = 'ch-seat'; btn.setAttribute('aria-label', 'Table for ' + (i + 1));
        btn.setAttribute('aria-pressed', 'false'); btn.dataset.i = i;
        var ghost = document.createElement('span'); ghost.className = 'ch-ghost';
        var gimg = document.createElement('img'); gimg.src = CHAIRS[i % CHAIRS.length]; gimg.alt = ''; gimg.loading = 'lazy'; gimg.decoding = 'async'; gimg.style.transform = mirror(i);
        ghost.appendChild(gimg);
        var anim = document.createElement('span'); anim.className = 'seat__anim';
        var real = document.createElement('span'); real.className = 'ch-real';
        var rimg = document.createElement('img'); rimg.src = CHAIRS[i % CHAIRS.length]; rimg.alt = ''; rimg.loading = 'lazy'; rimg.decoding = 'async'; rimg.style.transform = mirror(i);
        real.appendChild(rimg); anim.appendChild(real); btn.appendChild(ghost); btn.appendChild(anim);
        btn.addEventListener('click', function () { setParty(i + 1, true); });
        chRow.appendChild(btn);
        seats.push({ btn: btn, anim: anim });
      })(si);
    }
  }

  function springKF(from, to, k, c, dur, build) {
    var x = from, v = 0, h = 1 / 240, t = 0, out = [], lastT = -1;
    out.push(Object.assign({ offset: 0 }, build(x)));
    while (t < dur) {
      t += h;
      var a = -k * (x - to) - c * v;
      v += a * h; x += v * h;
      var sec = Math.floor(t * 60) / 60;
      if (sec !== lastT && sec <= dur) {
        lastT = sec;
        out.push(Object.assign({ offset: Math.min(1, sec / dur) }, build(x)));
      }
      if (Math.abs(x - to) < 0.002 && Math.abs(v) < 0.01) break;
    }
    out.push({ offset: 1, opacity: 1, transform: 'none' });
    return out;
  }

  function setParty(n, animate) {
    n = Math.max(1, Math.min(SEATS, n || 1));
    var old = party;
    party = n;
    if (partyNum) {
      var span = partyNum.firstElementChild || partyNum;
      span.textContent = String(n);
      if (animate && !reduce) {
        span.animate([
          { opacity: 0, transform: 'translateY(-60%)' },
          { opacity: 1, transform: 'translateY(0)' }
        ], { duration: 260, easing: 'cubic-bezier(.32,.72,0,1)' });
      }
    }
    if (partyMinus) partyMinus.disabled = n <= 1;
    if (partyPlus) partyPlus.disabled = n >= SEATS;
    seats.forEach(function (s, i) {
      var on = i < n, was = i < old;
      s.btn.setAttribute('aria-pressed', on ? 'true' : 'false');
      s.btn.style.zIndex = on ? 2 : 1;
      if (on === was) return;
      if (on) {
        s.anim.classList.add('is-on');
        if (animate && !reduce) {
          var rot = i % 2 ? 16 : -16;
          var kf = springKF(0, 1, 260, 15, 0.9, function (x) {
            return { opacity: Math.min(1, x * 3), transform: 'translateY(' + ((1 - x) * -46).toFixed(2) + '%) rotate(' + ((1 - x) * rot).toFixed(2) + 'deg)' };
          });
          s.anim.animate(kf, { duration: 900, delay: Math.max(0, i - old) * 70, easing: 'linear', fill: 'backwards' });
        }
      } else if (animate && !reduce) {
        var out = s.anim.animate([
          { opacity: 1, transform: 'translateY(0) rotate(0deg)' },
          { opacity: 0, transform: 'translateY(-22%) rotate(' + (i % 2 ? -12 : 12) + 'deg)' }
        ], { duration: 300, delay: Math.max(0, SEATS - i - 1) * 20, easing: 'cubic-bezier(.32,.72,0,1)', fill: 'forwards' });
        out.onfinish = function () { s.anim.classList.remove('is-on'); out.cancel(); };
      } else {
        s.anim.classList.remove('is-on');
      }
    });
    applyAvailability();
  }
  if (partyMinus) partyMinus.addEventListener('click', function () { setParty(party - 1, true); });
  if (partyPlus) partyPlus.addEventListener('click', function () { setParty(party + 1, true); });

  // chairs drop in the first time the row is seen
  if (chRow) {
    if (reduce) {
      seats.forEach(function (s, i) { if (i < party) s.anim.classList.add('is-on'); });
    } else {
      var chIO = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        chIO.disconnect();
        seats.forEach(function (s, i) {
          if (i >= party) return;
          s.anim.classList.add('is-on');
          var rot = i % 2 ? 16 : -16;
          var kf = springKF(0, 1, 260, 15, 0.9, function (x) {
            return { opacity: Math.min(1, x * 3), transform: 'translateY(' + ((1 - x) * -46).toFixed(2) + '%) rotate(' + ((1 - x) * rot).toFixed(2) + 'deg)' };
          });
          s.anim.animate(kf, { duration: 900, delay: Math.max(0, i - party) * 70, easing: 'linear', fill: 'backwards' });
        });
      }, { threshold: 0.3 });
      chIO.observe(chRow);
    }
  }

  /* =========================================================
     Booking form: real API, availability, validation
     ========================================================= */
  var form = $('#bookForm');
  var daySelect = $('#daySelect');
  var timeSelect = $('#timeSelect');
  var done = $('#formDone');
  var submitBtn = $('button[type="submit"]', form);

  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function timeLabel(hhmm) {
    var h = parseInt(hhmm.slice(0, 2), 10);
    var m = hhmm.slice(3, 5);
    var suffix = h >= 12 ? 'pm' : 'am';
    var h12 = ((h + 11) % 12) + 1;
    return h12 + (m === '00' ? '' : ':' + m) + ' ' + suffix;
  }
  var TIME_SLOTS = [];
  for (var mnt = 6 * 60; mnt <= 14 * 60; mnt += 30) {
    TIME_SLOTS.push({ value: pad2(Math.floor(mnt / 60)) + ':' + pad2(mnt % 60) });
  }
  TIME_SLOTS.forEach(function (s) { s.label = timeLabel(s.value); });

  (function fillDays() {
    var today = new Date();
    for (var i = 0; i < 40; i++) {
      var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      var label = (i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : WEEKDAYS[d.getDay()]) +
        ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
      var o = document.createElement('option');
      o.value = localISO(d);
      o.textContent = label;
      daySelect.appendChild(o);
    }
    TIME_SLOTS.forEach(function (s) {
      var o = document.createElement('option');
      o.value = s.value;
      o.textContent = s.label;
      if (s.value === '09:00') o.selected = true;
      timeSelect.appendChild(o);
    });
  })();

  // availability: {"HH:MM": seatsLeft}
  var availability = {};
  var availabilityReq = 0;

  function applyAvailability() {
    var map = availability[daySelect.value];
    TIME_SLOTS.forEach(function (s, i) {
      var opt = timeSelect.options[i];
      if (!opt) return;
      var left = map ? map[s.value] : undefined;
      if (left === undefined) {
        opt.disabled = false;
        opt.textContent = s.label;
        return;
      }
      var full = left < party;
      opt.disabled = full;
      opt.textContent = s.label + (left <= 0 ? ' · full' : full ? ' · ' + left + ' left' : '');
    });
    var sel = timeSelect.options[timeSelect.selectedIndex];
    if (sel && sel.disabled) {
      for (var i = 0; i < timeSelect.options.length; i++) {
        if (!timeSelect.options[i].disabled) { timeSelect.selectedIndex = i; break; }
      }
    }
  }

  function loadAvailability(day, force) {
    if (!force && availability[day]) { applyAvailability(); return Promise.resolve(); }
    var req = ++availabilityReq;
    return fetch('/api/availability?day=' + encodeURIComponent(day), { headers: { Accept: 'application/json' } })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (!data || req !== availabilityReq) return;
        var map = {};
        (data.slots || []).forEach(function (s) { map[s.time] = s.seats_left; });
        availability[day] = map;
        if (daySelect.value === day) applyAvailability();
      })
      .catch(function () { /* offline: the server still validates on submit */ });
  }

  daySelect.addEventListener('change', function () {
    setMessage('', false);
    loadAvailability(daySelect.value, false);
  });

  function setMessage(text, isError) {
    if (!text) { done.hidden = true; done.textContent = ''; done.classList.remove('is-error', 'is-ok'); return; }
    done.hidden = false;
    done.textContent = text;
    done.classList.toggle('is-error', !!isError);
    done.classList.toggle('is-ok', !isError);
  }

  var nameInput = form.elements.name;
  var phoneInput = form.elements.phone;
  function markInvalid(input, bad) {
    if (bad) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
  [nameInput, phoneInput].forEach(function (inp) {
    inp.addEventListener('input', function () { markInvalid(inp, false); });
  });
  [daySelect, timeSelect].forEach(function (selEl) {
    selEl.addEventListener('change', function () { markInvalid(selEl, false); });
  });

  function validate() {
    var name = nameInput.value.replace(/\s+/g, ' ').trim();
    var phone = phoneInput.value.trim();
    var digits = phone.replace(/\D/g, '');
    if (name.length < 2) {
      markInvalid(nameInput, true);
      return { error: 'Please tell us your name.', field: nameInput };
    }
    if (digits.length < 7 || digits.length > 15) {
      markInvalid(phoneInput, true);
      return { error: 'Please add a phone number we can text (7 to 15 digits).', field: phoneInput };
    }
    return { name: name, phone: phone };
  }

  var sending = false;
  var submitSpan = $('.ot-roll span:first-child', submitBtn);
  var submitRoll = $('.ot-roll', submitBtn);
  function setSubmitLabel(text) {
    if (!submitRoll) { submitBtn.textContent = text; return; }
    $$('span', submitRoll).forEach(function (s) { s.textContent = text; });
  }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (sending) return;
    setMessage('', false);
    markInvalid(nameInput, false);
    markInvalid(phoneInput, false);
    markInvalid(timeSelect, false);

    var v = validate();
    if (v.error) {
      setMessage(v.error, true);
      if (v.field) v.field.focus();
      return;
    }

    var dayLabel = daySelect.options[daySelect.selectedIndex].textContent;
    var payload = {
      name: v.name,
      phone: v.phone,
      day: daySelect.value,
      time: timeSelect.value,
      party: party
    };

    sending = true;
    submitBtn.disabled = true;
    submitBtn.classList.add('is-loading');
    var oldLabel = submitSpan ? submitSpan.textContent : 'Book this table';
    setSubmitLabel('Booking…');

    fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          return { ok: res.ok, status: res.status, data: data };
        });
      })
      .then(function (r) {
        if (r.ok && r.data && r.data.booking) {
          var b = r.data.booking;
          setMessage(
            'Thanks, ' + b.name + '. Table for ' + b.party + ', ' + dayLabel + ' at ' + b.time_label +
            '. Your reference is ' + b.reference + '. We will text you back to say yes.',
            false
          );
          nameInput.value = '';
          phoneInput.value = '';
          delete availability[daySelect.value];
          loadAvailability(daySelect.value, false).then(applyAvailability);
          loadAvailability(b.day, true);
          done.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' });
        } else {
          var err = (r.data && r.data.message) || 'Something went wrong. Please call us.';
          setMessage(err, true);
          var field = r.data && r.data.field;
          if (field === 'name') { markInvalid(nameInput, true); nameInput.focus(); }
          else if (field === 'phone') { markInvalid(phoneInput, true); phoneInput.focus(); }
          else if (field === 'time') { markInvalid(timeSelect, true); timeSelect.focus(); }
          else if (field === 'day') { markInvalid(daySelect, true); }
          if (r.data && (r.data.error === 'slot_full' || r.data.error === 'duplicate')) {
            loadAvailability(daySelect.value, true).then(applyAvailability);
          }
        }
      })
      .catch(function () {
        setMessage('No connection to the booking server. Please try again or call us.', true);
      })
      .then(function () {
        sending = false;
        submitBtn.disabled = false;
        submitBtn.classList.remove('is-loading');
        setSubmitLabel(oldLabel);
      });
  });

  /* =========================================================
     Scroll loop + resize
     ========================================================= */
  function updateLazyLayout() {
    if (window.__layoutLs) window.__layoutLs(true);
  }
  var ticking = false;
  function frame() {
    ticking = false;
    updateNav();
    updateLt();
  }
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(frame);
  }
  var rz = 0;
  window.addEventListener('resize', function () {
    cancelAnimationFrame(rz);
    rz = requestAnimationFrame(function () { updateLazyLayout(); onScroll(); });
  }, { passive: true });

  updateNav();
  updateLt();
  applyAvailability();
  loadAvailability(daySelect.value, false);
  setParty(3, false);
  window.__lsLayout = updateLazyLayout;
  window.__setParty = setParty;
  window.dispatchEvent(new Event('ls-ready'));

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', function () { onScroll(); updateLt(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { updateLazyLayout(); onScroll(); });
})();
