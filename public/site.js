/* Otto’s — shared behaviour for every page:
   mobile menu sheet, reveals, counters, open/closed line,
   FAQ accordion, today’s hours, catering inquiry form. */
(function () {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Mobile menu sheet ---------- */
  var burger = $('.nav__burger');
  var sheet = $('#navSheet');
  if (burger && sheet) {
    var setOpen = function (open) {
      sheet.classList.toggle('is-open', open);
      sheet.setAttribute('aria-hidden', open ? 'false' : 'true');
      if ('inert' in sheet) sheet.inert = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      document.body.classList.toggle('nav-open', open);
      var target = open ? $('a, button', sheet) : burger;
      if (target) target.focus({ preventScroll: true });
    };
    setOpen(false);
    burger.addEventListener('click', function () {
      setOpen(!sheet.classList.contains('is-open'));
    });
    sheet.addEventListener('click', function (e) {
      if (e.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && sheet.classList.contains('is-open')) setOpen(false);
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && sheet.classList.contains('is-open')) setOpen(false);
    });
  }

  /* ---------- Inner-page pill nav: hide near the footer ---------- */
  var nav = $('#nav');
  var foot = $('.foot');
  if (nav && nav.classList.contains('nav--page') && foot) {
    var onScroll = function () {
      var atFoot = foot.getBoundingClientRect().top < Math.max(90, window.innerHeight * 0.45);
      nav.classList.toggle('is-hidden', atFoot && !nav.matches(':focus-within'));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ---------- Reveal on scroll ---------- */
  var io = null;
  if ('IntersectionObserver' in window && !reduce) {
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  }
  function reveal(list) {
    list.forEach(function (el) {
      if (el.dataset.revealed) return;
      el.dataset.revealed = '1';
      if (!io) { el.classList.add('in'); return; }
      io.observe(el);
    });
  }
  window.__reveal = reveal;
  reveal($$('[data-reveal]').filter(function (el) { return !el.closest('#mgrid, #rgrid'); }));

  /* ---------- Count-up numbers ---------- */
  var counters = $$('[data-count]');
  if (counters.length) {
    var run = function (el) {
      var to = parseFloat(el.getAttribute('data-count'));
      var dec = parseInt(el.getAttribute('data-dec') || '0', 10);
      var fmt = function (v) {
        return v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      };
      if (reduce) { el.textContent = fmt(to); return; }
      var t0 = performance.now(), dur = 1500;
      var step = function (t) {
        var k = Math.min(1, (t - t0) / dur);
        var e = 1 - Math.pow(1 - k, 3);
        el.textContent = fmt(to * e);
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    if ('IntersectionObserver' in window) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { run(en.target); cio.unobserve(en.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { cio.observe(el); });
    } else {
      counters.forEach(run);
    }
  }

  /* ---------- Open now / closed line (6 am – 3 pm, every day) ---------- */
  var now = new Date();
  var mins = now.getHours() * 60 + now.getMinutes();
  var isOpen = mins >= 6 * 60 && mins < 15 * 60;
  $$('[data-open-status]').forEach(function (el) {
    el.textContent = isOpen ? 'Open now, until 3 pm' : 'Closed now, opens 6 am';
  });
  $$('[data-open-badge]').forEach(function (el) {
    el.classList.toggle('is-open', isOpen);
    var t = el.querySelector('[data-open-status]');
    if (t) t.textContent = isOpen ? 'Open now, until 3 pm' : 'Closed now, opens 6 am';
  });

  /* ---------- Today’s hours row ---------- */
  var today = now.getDay();
  $$('.hours li[data-day]').forEach(function (li) {
    li.classList.toggle('is-today', parseInt(li.getAttribute('data-day'), 10) === today);
  });

  /* ---------- FAQ: one answer open at a time ---------- */
  var faqs = $$('.faq details');
  faqs.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (d.open) faqs.forEach(function (o) { if (o !== d) o.open = false; });
    });
  });

  /* ---------- Catering inquiry form ---------- */
  var inq = $('#inqForm');
  if (inq) {
    var done = $('#inqDone');
    var btn = $('button[type="submit"]', inq);
    var showMsg = function (text, ok) {
      done.hidden = false;
      done.className = 'form__done ' + (ok ? 'is-ok' : 'is-err');
      done.textContent = text;
    };
    var markErr = function (field, on) {
      var wrap = field.closest('.field');
      if (wrap) wrap.classList.toggle('field--err', !!on);
    };
    inq.addEventListener('input', function (e) {
      if (e.target.closest('.field')) markErr(e.target, false);
    });
    $$('[data-pkg]').forEach(function (b) {
      b.addEventListener('click', function () {
        var name = b.getAttribute('data-pkg');
        var sel = $('#inqKind');
        if (sel) sel.value = 'catering';
        var msg = $('#inqMsg');
        if (msg) {
          msg.value = 'We are interested in ' + name + '. ';
          msg.focus();
          msg.setSelectionRange(msg.value.length, msg.value.length);
          msg.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
        }
      });
    });
    inq.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#inqName'), phone = $('#inqPhone'), email = $('#inqEmail'), msg = $('#inqMsg');
      var bad = null;
      if (name.value.trim().length < 2) { markErr(name, true); bad = bad || name; bad.setAttribute('aria-invalid', 'true'); }
      if (phone.value.replace(/\D/g, '').length < 7) { markErr(phone, true); bad = bad || phone; }
      if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) { markErr(email, true); bad = bad || email; }
      if (msg.value.trim().length < 5) { markErr(msg, true); bad = bad || msg; }
      if (bad) { showMsg('Please check the highlighted fields and try again.', false); bad.focus(); return; }
      var payload = {
        name: name.value.trim(),
        phone: phone.value.trim(),
        email: email.value.trim(),
        kind: $('#inqKind') ? $('#inqKind').value : 'catering',
        day: $('#inqDay') ? $('#inqDay').value : '',
        guests: $('#inqGuests') && $('#inqGuests').value ? parseInt($('#inqGuests').value, 10) : null,
        message: msg.value.trim()
      };
      btn.disabled = true;
      fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) { return { ok: r.ok, data: data }; });
      }).then(function (res) {
        btn.disabled = false;
        if (res.ok) {
          inq.reset();
          showMsg(res.data.message || 'Thanks. We have your note and will call you back.', true);
        } else {
          showMsg((res.data && res.data.message) || 'Something went wrong. Please call us on (432) 555-0142.', false);
        }
      }).catch(function () {
        btn.disabled = false;
        showMsg('We could not reach the kitchen. Please call us on (432) 555-0142.', false);
      });
    });
  }
})();
