/* Otto’s — guest reviews page: seeded wall of reviews + live reviews from /api/reviews. */
(function () {
  'use strict';

  var SEED = [
    { name: 'Hannah Ward', city: 'Austin, TX', date: 'Dec 2026', rating: 5, dish: 'Cherry pie', source: 'Google',
      text: 'We drove from Austin for the pie and it was worth every mile. The lattice top shatters, the cherries are still a little tart, and the coffee keeps coming. Sat at the long table with two strangers and left with plans to meet again in spring.' },
    { name: 'Marcus Bell', city: 'Marfa, TX', date: 'Dec 2026', rating: 5, dish: 'The full Otto', source: 'Local',
      text: 'I have eaten breakfast here more mornings than I can count. The full Otto is the same every single time, which is the highest compliment I can give a kitchen.' },
    { name: 'Sofia Reyes', city: 'Santa Fe, NM', date: 'Nov 2026', rating: 5, dish: 'Berry waffle', source: 'Tripadvisor',
      text: 'That waffle. Crisp outside, soft inside, and the syrup is warm and dark, not just sweet. The room smells like butter and coffee. My new favourite stop on the drive west.' },
    { name: 'Tom Whitaker', city: 'Dallas, TX', date: 'Nov 2026', rating: 4, dish: 'Half burger and chips', source: 'Google',
      text: 'Busy at noon and I waited about ten minutes for a seat, which nobody minded because the room is so friendly. The burger is honest and good, chips are proper. Only complaint: I wanted a second one.' },
    { name: 'Priya Natarajan', city: 'Houston, TX', date: 'Nov 2026', rating: 5, dish: 'Avocado toast', source: 'Instagram',
      text: 'Came for the photos, stayed for the avocado toast. Lime, chilli, proper olive oil — someone in that kitchen actually tastes things. The iced coffee is smooth and not bitter at all.' },
    { name: 'Daniel Okafor', city: 'El Paso, TX', date: 'Oct 2026', rating: 5, dish: 'Two eggs your way', source: 'Google',
      text: 'Eggs exactly how I asked for them, bacon that snaps, hash browns worth fighting over. Simple food done with care. We took a whole cherry pie home for Thanksgiving and it was gone before dinner.' },
    { name: 'Claire Fontaine', city: 'New Orleans, LA', date: 'Oct 2026', rating: 5, dish: 'Tomato soup', source: 'Tripadvisor',
      text: 'A bowl of tomato soup and the grilled cheese on a cool morning — I felt like a local by the time I left. The people at the counter remembered our names on the second visit.' },
    { name: 'Josh Mendez', city: 'Alpine, TX', date: 'Oct 2026', rating: 4, dish: 'Pickle dog', source: 'Google',
      text: 'Pickle dog is a little spicy, a lot messy, and completely worth it. Pie had sold out by the time we arrived at two, so plan your day around it. We will be back earlier.' },
    { name: 'Eleanor Price', city: 'Marfa, TX', date: 'Oct 2026', rating: 5, dish: 'Pancakes', source: 'Local',
      text: 'My kids call it “the pancake place” and my husband calls it “the only place”. The cherry sauce on the pancakes is the same fruit as the pie. Consistency like that is a kind of love.' },
    { name: 'Ben Carter', city: 'Lubbock, TX', date: 'Sep 2026', rating: 5, dish: 'Cappuccino', source: 'Google',
      text: 'Proper cappuccino, two shots, foam like velvet. I am fussy about coffee and I have nothing to complain about. The barista even told me which beans they use and how they roast them.' },
    { name: 'Ava Lindqvist', city: 'Stockholm, Sweden', date: 'Sep 2026', rating: 5, dish: 'Buttermilk biscuits', source: 'Tripadvisor',
      text: 'We found this place by chance on a road trip across Texas and it was the best breakfast of the whole trip. The biscuits with honey butter are ridiculous. Everyone at the long table talked to us like old friends.' },
    { name: 'Robert Nash', city: 'San Antonio, TX', date: 'Sep 2026', rating: 4, dish: 'Chicken salad', source: 'Google',
      text: 'Fresh, crunchy, generous with the chicken. I had the salad and my wife had the BLT and there was not a scrap left. The lemonade was a nice surprise.' },
    { name: 'Maya Thompson', city: 'Phoenix, AZ', date: 'Aug 2026', rating: 5, dish: 'Pecan pie', source: 'Instagram',
      text: 'The pecan pie is the best I have had in Texas, and I have done research. Warm with whipped cream, a dark brown-sugar centre. We came back the next morning for the cherry.' },
    { name: 'Liam Fitzgerald', city: 'Chicago, IL', date: 'Aug 2026', rating: 5, dish: 'Black coffee', source: 'Google',
      text: 'Free refills until close. This is the kind of place that makes you want to move to a small town. Stayed for two hours, read a book, nobody rushed us once.' },
    { name: 'Grace Adeyemi', city: 'Fort Worth, TX', date: 'Aug 2026', rating: 5, dish: 'Fresh orange juice', source: 'Tripadvisor',
      text: 'Orange juice squeezed while we waited, four oranges, nothing else. You can taste the difference. The whole room feels warm and unhurried, like Sunday morning even on a Tuesday.' }
  ];

  var grid = document.getElementById('rgrid');
  if (!grid) return;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var ESC = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function stars(n) {
    var out = '';
    for (var i = 0; i < 5; i++) out += '<svg viewBox="0 0 16 16" aria-hidden="true"><path class="' + (i < n ? 's-on' : 's-off') + '" d="M8 1.4l2 4.2 4.6.6-3.4 3.2.9 4.6L8 11.8 3.9 14l.9-4.6L1.4 6.2 6 5.6z"/></svg>';
    return '<span class="stars" role="img" aria-label="' + n + ' out of 5 stars">' + out + '</span>';
  }

  function initials(name) {
    return name.trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('');
  }

  function monthYear(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  function cardHTML(r, isNew) {
    var source = r.source || 'Guest review';
    var date = r.date || monthYear(r.created_at) || 'Just now';
    var dish = r.dish ? '<span class="rcard__dish">Ordered: ' + ESC(r.dish) + '</span>' : '';
    return '' +
      '<article class="rcard' + (isNew ? ' rcard--new' : '') + '" data-reveal>' +
        '<div class="rcard__top">' +
          '<span class="avatar" aria-hidden="true">' + ESC(initials(r.name)) + '</span>' +
          '<div class="rcard__who">' +
            '<p class="rcard__name">' + ESC(r.name) + '</p>' +
            '<p class="rcard__meta">' + ESC(r.city ? r.city + ' · ' : '') + ESC(date) + '</p>' +
          '</div>' +
        '</div>' +
        stars(Math.max(1, Math.min(5, parseInt(r.rating, 10) || 5))) +
        '<p class="rcard__text">' + ESC(r.text || r.body || '') + '</p>' +
        '<div class="rcard__foot">' + dish + '<span class="rcard__src">' + ESC(source) + '</span></div>' +
      '</article>';
  }

  var live = [];

  function renderAll() {
    var html = live.map(function (r) { return cardHTML({ name: r.name, city: '', date: monthYear(r.created_at), rating: r.rating, dish: r.dish, source: 'Guest review', text: r.body }, false); }).join('');
    html += SEED.map(function (r) { return cardHTML(r, false); }).join('');
    grid.innerHTML = html;
    if (window.__reveal) window.__reveal(Array.prototype.slice.call(grid.children));
    var count = $('#rCount');
    if (count) count.textContent = (1284 + live.length).toLocaleString('en-US');
  }

  /* ---------- Fetch live reviews ---------- */
  function loadLive() {
    return fetch('/api/reviews', { headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        if (data && Array.isArray(data.reviews)) {
          live = data.reviews;
          renderAll();
        }
      })
      .catch(function () {});
  }

  /* ---------- Rating bars animate in ---------- */
  var bars = $('.rbars');
  if (bars) {
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { bars.classList.add('in'); io.disconnect(); } });
      }, { threshold: 0.4 });
      io.observe(bars);
    } else bars.classList.add('in');
  }

  /* ---------- Review form ---------- */
  var form = document.getElementById('reviewForm');
  if (form) {
    var done = document.getElementById('rvDone');
    var btn = form.querySelector('button[type="submit"]');
    var showMsg = function (text, ok) {
      done.hidden = false;
      done.className = 'form__done ' + (ok ? 'is-ok' : 'is-err');
      done.textContent = text;
    };
    var markErr = function (field, on) {
      var wrap = field.closest('.field');
      if (wrap) wrap.classList.toggle('field--err', !!on);
    };
    var picked = function () {
      var el = form.querySelector('input[name="rating"]:checked');
      return el ? parseInt(el.value, 10) : 0;
    };
    form.addEventListener('input', function (e) {
      if (e.target.closest('.field')) markErr(e.target, false);
    });
    form.addEventListener('change', function (e) {
      if (e.target.name === 'rating') {
        var wrap = e.target.closest('.field');
        if (wrap) wrap.classList.remove('field--err');
      }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('rvName');
      var body = document.getElementById('rvBody');
      var dish = document.getElementById('rvDish');
      var rating = picked();
      var bad = null;
      if (name.value.trim().length < 2) { markErr(name, true); bad = bad || name; }
      var starField = form.querySelector('.starpick');
      if (!rating) { if (starField) starField.classList.add('field--err'); bad = bad || form.querySelector('input[name="rating"]'); }
      if (body.value.trim().length < 10) { markErr(body, true); bad = bad || body; }
      if (bad) {
        var msg = !rating ? 'Please pick a star rating from 1 to 5.' : 'Please add your name and a few words about your visit (10 characters or more).';
        showMsg(msg, false);
        if (bad.focus) bad.focus();
        return;
      }
      var payload = {
        name: name.value.trim(),
        rating: rating,
        dish: dish && dish.value ? dish.value : '',
        body: body.value.trim()
      };
      btn.disabled = true;
      fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) { return { ok: r.ok, data: data }; });
      }).then(function (res) {
        btn.disabled = false;
        if (!res.ok || !res.data.review) {
          showMsg((res.data && res.data.message) || 'We could not post your review. Please try again.', false);
          return;
        }
        var rv = res.data.review;
        live.unshift(rv);
        var el = document.createElement('div');
        el.innerHTML = cardHTML({ name: rv.name, city: '', date: 'Just now', rating: rv.rating, dish: rv.dish, source: 'Guest review', text: rv.body }, true);
        var card = el.firstElementChild;
        grid.insertBefore(card, grid.firstChild);
        form.reset();
        showMsg(res.data.message || 'Thank you. Your review is up.', true);
        // scroll the new card into view on small screens
        var rect = card.getBoundingClientRect();
        if (rect.top < 80 || rect.top > window.innerHeight - 120) {
          card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        }
        var count = $('#rCount');
        if (count) count.textContent = (1284 + live.length).toLocaleString('en-US');
      }).catch(function () {
        btn.disabled = false;
        showMsg('We could not reach the kitchen. Please try again in a moment.', false);
      });
    });
  }

  renderAll();
  loadLive();
})();
