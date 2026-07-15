(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var navToggle = document.querySelector('.nav-toggle');
  var navLinks = document.querySelector('.nav-links');

  // Sticky header shadow on scroll
  function onScroll() {
    if (window.scrollY > 12) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile nav toggle
  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      var isOpen = navLinks.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Scroll reveal
  var revealEls = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window && revealEls.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach(function (el) { observer.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  // Active nav link on scroll
  var sections = document.querySelectorAll('main section[id]');
  var navAnchors = document.querySelectorAll('.nav-links a[href*="#"]');
  if (sections.length && navAnchors.length) {
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.getAttribute('id');
            navAnchors.forEach(function (a) {
              var hash = a.getAttribute('href').split('#')[1];
              a.classList.toggle('active', hash === id);
            });
          }
        });
      },
      { rootMargin: '-45% 0px -45% 0px' }
    );
    sections.forEach(function (s) { sectionObserver.observe(s); });
  }

  // Back to top
  var backToTop = document.querySelector('#back-to-top');
  if (backToTop) {
    window.addEventListener('scroll', function () {
      backToTop.classList.toggle('visible', window.scrollY > 600);
    }, { passive: true });
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Animated number counters (stat blocks)
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var counterEls = document.querySelectorAll('.stat-box strong, .hero-meta strong');
  if ('IntersectionObserver' in window && counterEls.length && !reduceMotion) {
    var lang = (document.documentElement.lang || 'pt').toLowerCase();
    var isPt = lang.indexOf('pt') === 0;
    var thousandSep = isPt ? '.' : ',';
    var decimalSep = isPt ? ',' : '.';
    var sepPattern = thousandSep === '.' ? '\\.' : ',';
    var decPattern = decimalSep === '.' ? '\\.' : ',';
    var numRegex = new RegExp('^([^0-9]*)([0-9](?:[0-9' + sepPattern + ']*[0-9])?(?:' + decPattern + '[0-9]+)?)(.*)$');

    var counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        counterObserver.unobserve(el);
        var raw = el.textContent.trim();
        var match = raw.match(numRegex);
        if (!match) return;
        var prefix = match[1], numStr = match[2], suffix = match[3];
        var hasDecimal = numStr.indexOf(decimalSep) !== -1;
        var decimalPlaces = hasDecimal ? numStr.split(decimalSep)[1].length : 0;
        var normalized = numStr.split(thousandSep).join('').replace(decimalSep, '.');
        var target = parseFloat(normalized);
        if (isNaN(target)) return;

        var duration = 1100;
        var start = null;
        function formatNumber(value) {
          var fixed = value.toFixed(decimalPlaces);
          var parts = fixed.split('.');
          parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, thousandSep);
          return parts.length > 1 ? parts.join(decimalSep) : parts[0];
        }
        function tick(timestamp) {
          if (start === null) start = timestamp;
          var progress = Math.min((timestamp - start) / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = prefix + formatNumber(target * eased) + suffix;
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            el.textContent = raw;
          }
        }
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.4 });
    counterEls.forEach(function (el) { counterObserver.observe(el); });
  }

  // Footer year
  var yearEl = document.querySelector('[data-year]');
  if (yearEl) { yearEl.textContent = new Date().getFullYear(); }
})();
