/* GoPrakriti — interactions */
(function () {
  document.documentElement.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hdr = document.querySelector('.hdr'), bar = document.querySelector('.progress');

  // Scroll: header shadow, progress bar, parallax, process line
  var par = document.querySelectorAll('[data-parallax] img');
  var procs = document.querySelectorAll('.proc');
  var ticking = false;
  function onScroll() {
    var y = window.scrollY, vh = window.innerHeight;
    if (hdr) hdr.classList.toggle('scrolled', y > 20);
    if (bar) { var h = document.body.scrollHeight - vh; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(y / h, 1) : 0) + ')'; }
    if (!reduce) par.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      var p = (r.top + r.height / 2 - vh / 2) / vh;
      img.style.transform = 'translate3d(0,' + (p * -40).toFixed(1) + 'px,0)';
    });
    procs.forEach(function (pr) {
      var r = pr.getBoundingClientRect(), vert = window.innerWidth <= 900;
      var p = Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.3)));
      var line = pr.querySelector('.bar');
      if (line) { if (vert) { line.style.height = (p * 100) + '%'; line.style.width = ''; } else { line.style.width = (p * 92) + '%'; line.style.height = ''; } }
      var steps = pr.querySelectorAll('.step');
      steps.forEach(function (s, i) { s.classList.toggle('lit', p >= (i + 0.5) / steps.length); });
    });
    ticking = false;
  }
  window.addEventListener('scroll', function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  // Mobile menu
  var btn = document.querySelector('.menu-btn');
  if (btn) {
    var close = function () { document.body.classList.remove('menu-open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', function () { var o = document.body.classList.toggle('menu-open'); btn.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    document.querySelectorAll('.nav a').forEach(function (a) { a.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  }

  // Products drop-down: tap to open on touch / small screens, keyboard friendly
  document.querySelectorAll('.has-mega').forEach(function (li) {
    var a = li.querySelector(':scope > a');
    a.addEventListener('click', function (e) {
      var small = window.innerWidth <= 1100 || !window.matchMedia('(hover:hover)').matches;
      if (small && !li.classList.contains('open')) { e.preventDefault(); e.stopImmediatePropagation(); li.classList.add('open'); a.setAttribute('aria-expanded', 'true'); }
    }, true);
    document.addEventListener('click', function (e) { if (!li.contains(e.target)) { li.classList.remove('open'); a.setAttribute('aria-expanded', 'false'); } });
    li.addEventListener('keydown', function (e) { if (e.key === 'Escape') { li.classList.remove('open'); a.focus(); } });
  });

  // Reveal on scroll (staggered groups)
  document.querySelectorAll('[data-stagger]').forEach(function (g) {
    Array.prototype.forEach.call(g.children, function (c, i) { if (!c.hasAttribute('data-reveal')) c.setAttribute('data-reveal', ''); c.style.setProperty('--d', (i * 0.08).toFixed(2) + 's'); });
  });
  // Clipped images are invisible to IntersectionObserver, so watch their parent and reveal them with it
  var imgs = document.querySelectorAll('.img-in');
  imgs.forEach(function (im) { if (im.parentElement && !im.closest('[data-reveal]')) im.parentElement.setAttribute('data-host', ''); });
  var tg = document.querySelectorAll('[data-reveal], [data-host]');
  var show = function (el) { el.classList.add('in'); el.querySelectorAll('.img-in').forEach(function (i) { i.classList.add('in'); }); };
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -5% 0px', threshold: 0 });
    tg.forEach(function (t) { io.observe(t); });
    // Safety net: anything still hidden after 2.5s once on screen is shown anyway
    setTimeout(function () { imgs.forEach(function (i) { var r = i.getBoundingClientRect(); if (r.top < innerHeight && r.bottom > 0) i.classList.add('in'); }); }, 2500);
  } else { tg.forEach(show); imgs.forEach(function (i) { i.classList.add('in'); }); }

  // Subtle tilt on product images
  if (!reduce && window.matchMedia('(hover:hover)').matches) document.querySelectorAll('[data-tilt]').forEach(function (el) {
    el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; el.style.transform = 'perspective(900px) rotateY(' + (x * 6) + 'deg) rotateX(' + (-y * 6) + 'deg)'; });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  });

  // One FAQ open at a time
  document.querySelectorAll('.faq').forEach(function (f) { f.addEventListener('toggle', function (e) { if (e.target.open) f.querySelectorAll('details').forEach(function (d) { if (d !== e.target) d.open = false; }); }, true); });

  // Soft page transition
  if (!reduce) {
    document.querySelectorAll('a[href$=".html"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
        e.preventDefault(); document.body.classList.add('leaving');
        var href = a.getAttribute('href'); setTimeout(function () { window.location.href = href; }, 240);
      });
    });
    window.addEventListener('pageshow', function () { document.body.classList.remove('leaving'); });
  }

  // Product pre-select from URL (?product=Areca Leaf Bowls)
  var form = document.getElementById('enquiry');
  if (form) {
    try {
      var q = new URLSearchParams(window.location.search).get('product');
      if (q && form.elements.product) Array.prototype.forEach.call(form.elements.product.options, function (o) { if (o.value === q) o.selected = true; });
    } catch (e) {}
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      ['name', 'phone', 'type', 'product'].forEach(function (n) {
        var el = form.elements[n], f = el.closest('.field'), bad = !el.value.trim();
        f.classList.toggle('bad', bad); if (bad && ok) { el.focus(); ok = false; }
      });
      if (!ok) return;
      var v = function (n) { var el = form.elements[n]; return el ? el.value.trim() : ''; };
      var lines = ['Hello GoPrakriti, I would like a quote.', '', 'Name: ' + v('name')];
      if (v('company')) lines.push('Company: ' + v('company'));
      if (v('email')) lines.push('Email: ' + v('email'));
      lines.push('Phone: ' + v('phone'));
      if (v('country')) lines.push('Country: ' + v('country'));
      lines.push('Enquiry type: ' + v('type'), 'Interested product: ' + v('product'));
      if (v('qty')) lines.push('Estimated quantity: ' + v('qty'));
      if (v('message')) lines.push('', 'Message: ' + v('message'));
      var msg = lines.join('\n');
      var wa = 'https://wa.me/' + form.getAttribute('data-wa') + '?text=' + encodeURIComponent(msg);
      var mail = 'mailto:' + form.getAttribute('data-mail') + '?subject=' + encodeURIComponent('Quote request — ' + (v('company') || v('name'))) + '&body=' + encodeURIComponent(msg);
      var box = document.getElementById('sent');
      box.querySelector('.wa').href = wa; box.querySelector('.ml').href = mail; box.classList.add('show');
      var w = null; try { w = window.open(wa, '_blank'); } catch (err) {}
      if (!w) { try { window.top.location.href = wa; } catch (err2) { window.location.href = wa; } }
    });
    form.addEventListener('input', function (e) { var f = e.target.closest('.field'); if (f && e.target.value.trim()) f.classList.remove('bad'); });
  }

  var yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
