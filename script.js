(function () {
  'use strict';

  // The address is split in the HTML so spam bots scanning the source don't find it
  var emailLink = document.getElementById('contactEmail');
  var CONTACT_EMAIL = emailLink.getAttribute('data-u') + '@' + emailLink.getAttribute('data-d');
  var root = document.documentElement;

  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) { return null; }
  }

  /* ---------------- Language menu ---------------- */
  // Each language is its own static page (/, /ru/, /lv/), so switching is a plain link.
  var langWrap = document.getElementById('lang');
  var langBtn = document.getElementById('langBtn');

  function setLangMenu(open) {
    langWrap.classList.toggle('is-open', open);
    langBtn.setAttribute('aria-expanded', String(open));
  }
  langBtn.addEventListener('click', function (e) {
    e.stopPropagation();
    setLangMenu(!langWrap.classList.contains('is-open'));
  });
  document.addEventListener('click', function (e) {
    if (!langWrap.contains(e.target)) setLangMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setLangMenu(false); setNav(false); }
  });

  /* ---------------- Theme ---------------- */
  document.getElementById('themeToggle').addEventListener('click', function () {
    var current = root.getAttribute('data-theme') ||
      (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
    var next = current === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    store('theme', next);
  });

  /* ---------------- Mobile nav ---------------- */
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function setNav(open) {
    nav.classList.toggle('is-open', open);
    burger.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('no-scroll', open);
  }
  burger.addEventListener('click', function () { setNav(!nav.classList.contains('is-open')); });
  nav.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setNav(false); });
  });
  matchMedia('(min-width: 900px)').addEventListener('change', function (e) { if (e.matches) setNav(false); });

  /* ---------------- Header state ---------------- */
  var header = document.getElementById('header');
  function onScroll() { header.classList.toggle('is-scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true });
  requestAnimationFrame(onScroll); // read scroll position after first layout, not during it

  /* ---------------- Active nav link ---------------- */
  var links = document.querySelectorAll('.nav__link');
  if ('IntersectionObserver' in window) {
    var sectionObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (l) {
          l.classList.toggle('is-active', l.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('main section[id]').forEach(function (s) { sectionObs.observe(s); });

    /* ---------------- Reveal on scroll ---------------- */
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    // Stagger siblings inside grids
    document.querySelectorAll('.services, .pricing, .process, .faq, .highlights').forEach(function (group) {
      Array.prototype.forEach.call(group.children, function (child, i) {
        child.style.transitionDelay = (i * 70) + 'ms';
      });
    });
    document.querySelectorAll('.reveal').forEach(function (el) { revealObs.observe(el); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------- Service card spotlight ---------------- */
  document.querySelectorAll('.service-card').forEach(function (card) {
    card.addEventListener('pointermove', function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      card.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* ---------------- FAQ: one open at a time ---------------- */
  var faqItems = document.querySelectorAll('.faq__item');
  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) { if (other !== item) other.open = false; });
    });
  });

  /* ---------------- Contact form ---------------- */
  emailLink.href = 'mailto:' + CONTACT_EMAIL;
  emailLink.textContent = CONTACT_EMAIL;

  var form = document.getElementById('contactForm');
  function t(key) { return form.getAttribute('data-' + key) || ''; }
  var statusEl = document.getElementById('formStatus');
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function setError(input, msg) {
    var field = input.closest('.field');
    field.classList.toggle('is-invalid', !!msg);
    field.querySelector('.field__error').textContent = msg || '';
    return !msg;
  }

  function validate() {
    var ok = true;
    ok = setError(form.name, form.name.value.trim() ? '' : t('err-name')) && ok;
    ok = setError(form.email, emailRe.test(form.email.value.trim()) ? '' : t('err-email')) && ok;
    ok = setError(form.message, form.message.value.trim().length >= 10 ? '' : t('err-message')) && ok;
    return ok;
  }

  ['name', 'email', 'message'].forEach(function (n) {
    form[n].addEventListener('input', function () {
      if (form[n].closest('.field').classList.contains('is-invalid')) validate();
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    statusEl.textContent = '';
    if (!validate()) {
      var firstBad = form.querySelector('.is-invalid input, .is-invalid textarea');
      if (firstBad) firstBad.focus();
      return;
    }
    var serviceLabel = form.querySelector('input[name="service"]:checked').nextElementSibling.textContent;
    var subject = t('subject') + ': ' + serviceLabel;
    var body =
      form.message.value.trim() + '\n\n— ' +
      form.name.value.trim() + ' <' + form.email.value.trim() + '>';

    // No backend: hand the message to the visitor's mail client.
    // To use a form service (Formspree, your own API), replace this with a fetch() POST.
    window.location.href = 'mailto:' + CONTACT_EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(body);

    statusEl.textContent = t('ok');
    form.reset();
  });

  /* ---------------- Tech marquee: seamless infinite loop ---------------- */
  // Clone the item group until the track is at least one group wider than the strip,
  // then scroll by exactly one group width so the loop never shows a gap.
  var track = document.querySelector('.marquee__track');
  if (track) {
    var group = track.querySelector('.marquee__group');
    var fillMarquee = function () {
      track.querySelectorAll('.marquee__group[aria-hidden]').forEach(function (g) { g.remove(); });
      var groupW = group.getBoundingClientRect().width;
      if (!groupW) return;
      // The track scrolls by one group width, so the copies only need to cover the visible strip
      var needed = Math.ceil(track.parentElement.clientWidth / groupW);
      for (var i = 0; i < needed; i++) {
        var clone = group.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
      }
      track.style.setProperty('--marquee-shift', groupW + 'px');
      track.style.setProperty('--marquee-duration', Math.round(groupW / 60) + 's'); // ~60px per second
    };
    var resizeTimer;
    window.addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(fillMarquee, 150); });
    // Measure once fonts are in, so the group width is final and startup layout isn't forced
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fillMarquee); else requestAnimationFrame(fillMarquee);
  }

  /* ---------------- Footer year ---------------- */
  document.getElementById('year').textContent = new Date().getFullYear();
})();
