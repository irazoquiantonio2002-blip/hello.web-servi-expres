/* ══════════════════════════════════════════════════════
   SERVI-EXPRESS — main.js
══════════════════════════════════════════════════════ */
(function () {
  'use strict';

  document.body.classList.add('lock-scroll');

  /* ── PRELOADER ────────────────────────────────────── */
  var MIN_LOADER_MS = 2200;
  var startTime = Date.now();

  function hideLoader() {
    var elapsed = Date.now() - startTime;
    var wait = Math.max(0, MIN_LOADER_MS - elapsed);
    setTimeout(function () {
      document.body.classList.add('loaded');
      document.body.classList.remove('lock-scroll');
      setTimeout(function () {
        var loader = document.getElementById('loader');
        if (loader) loader.style.display = 'none';
      }, 2400);
    }, wait);
  }
  window.addEventListener('load', hideLoader);
  setTimeout(hideLoader, 4500); // safety fallback

  /* ── FOOTER YEAR ──────────────────────────────────── */
  var yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ── NAVBAR SCROLL STATE ──────────────────────────── */
  var navbar = document.getElementById('navbar');
  function onScrollNav() {
    if (window.scrollY > 30) navbar.classList.add('scrolled');
    else navbar.classList.remove('scrolled');
  }
  onScrollNav();
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ── MOBILE MENU ──────────────────────────────────── */
  var hamburger = document.getElementById('hamburger');
  var mobMenu = document.getElementById('mob-menu');
  function closeMenu() {
    mobMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }
  if (hamburger && mobMenu) {
    hamburger.addEventListener('click', function () {
      var open = mobMenu.classList.toggle('open');
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    mobMenu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
  }

  /* ── MARQUEE CONTENT ──────────────────────────────── */
  var marquee = document.getElementById('marquee');
  if (marquee) {
    var items = [
      'Mantenimiento de Albercas',
      'Limpieza de Oficinas y Departamentos',
      'Mantenimiento de Jardines',
      'Soluciones que facilitan tu día a día'
    ];
    var html = '';
    for (var r = 0; r < 2; r++) {
      items.forEach(function (t) {
        html += '<span>' + t + ' <i class="fa-solid fa-circle"></i></span>';
      });
    }
    marquee.innerHTML = html;
  }

  /* ── SCROLL REVEAL ────────────────────────────────── */
  var revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('in-view'); });
  }

  /* ── STAT COUNTERS ────────────────────────────────── */
  var statNums = document.querySelectorAll('.stat-num');
  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1700;
    var startTs = null;
    function easeOutExpo(t) { return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); }
    function step(ts) {
      if (!startTs) startTs = ts;
      var progress = Math.min((ts - startTs) / duration, 1);
      var eased = easeOutExpo(progress);
      var value = Math.round(target * eased);
      el.textContent = value.toLocaleString('es-MX') + suffix;
      if (progress < 1) requestAnimationFrame(step);
      else el.textContent = target.toLocaleString('es-MX') + suffix;
    }
    requestAnimationFrame(step);
  }
  if ('IntersectionObserver' in window && statNums.length) {
    var ioStats = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          ioStats.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    statNums.forEach(function (el) { ioStats.observe(el); });
  }

  /* ── PARALLAX (hero bg + section backgrounds) ────── */
  var parallaxTargets = [];
  var heroBg = document.getElementById('hero-bg');
  if (heroBg) parallaxTargets.push({ el: heroBg, speed: 0.35, base: 1.08 });
  document.querySelectorAll('[data-parallax]').forEach(function (el) {
    parallaxTargets.push({ el: el, speed: 0.22, base: 1 });
  });

  var ticking = false;
  function updateParallax() {
    var vh = window.innerHeight;
    parallaxTargets.forEach(function (t) {
      var rect = t.el.parentElement.getBoundingClientRect();
      var progress = (rect.top) / vh; // -N..1
      var offset = progress * 60 * t.speed;
      if (t.base !== 1) {
        t.el.style.transform = 'translateY(' + offset + 'px) scale(' + t.base + ')';
      } else {
        t.el.style.transform = 'translateY(' + offset + 'px)';
      }
    });
    ticking = false;
  }
  function onScrollParallax() {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }
  if (parallaxTargets.length) {
    window.addEventListener('scroll', onScrollParallax, { passive: true });
    window.addEventListener('resize', onScrollParallax);
    updateParallax();
  }

  /* ── HERO CANVAS — rising bubble particles ────────── */
  var canvas = document.getElementById('hero-canvas');
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext('2d');
    var particles = [];
    var W, H, DPR = Math.min(window.devicePixelRatio || 1, 2);
    var colors = ['76,175,80', '33,150,243', '129,199,132', '100,181,246'];

    function resize() {
      W = canvas.parentElement.offsetWidth;
      H = canvas.parentElement.offsetHeight;
      canvas.width = W * DPR;
      canvas.height = H * DPR;
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    }

    function makeParticle() {
      return {
        x: Math.random() * W,
        y: H + Math.random() * 80,
        r: 2 + Math.random() * 5,
        speed: 0.35 + Math.random() * 0.9,
        drift: (Math.random() - 0.5) * 0.6,
        alpha: 0.15 + Math.random() * 0.35,
        color: colors[Math.floor(Math.random() * colors.length)],
        wobble: Math.random() * Math.PI * 2
      };
    }

    function init() {
      resize();
      var count = W < 700 ? 22 : 46;
      particles = [];
      for (var i = 0; i < count; i++) {
        var p = makeParticle();
        p.y = Math.random() * H;
        particles.push(p);
      }
    }

    function tick() {
      ctx.clearRect(0, 0, W, H);
      particles.forEach(function (p) {
        p.y -= p.speed;
        p.wobble += 0.02;
        p.x += Math.sin(p.wobble) * p.drift;
        if (p.y < -20) {
          p.y = H + 20;
          p.x = Math.random() * W;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(' + p.color + ',' + p.alpha + ')';
        ctx.fill();
      });
      requestAnimationFrame(tick);
    }

    init();
    tick();
    window.addEventListener('resize', function () {
      resize();
    });
  }

  /* ── CONTACT FORM → WHATSAPP ──────────────────────── */
  var form = document.getElementById('wa-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('f-name').value.trim();
      var interest = document.getElementById('f-interest').value;
      var msg = document.getElementById('f-msg').value.trim();

      if (!name || !msg) {
        form.reportValidity();
        return;
      }

      var text = 'Hola, soy ' + name + '. Me interesa: ' + interest + '. ' + msg;
      var url = 'https://wa.me/529841659240?text=' + encodeURIComponent(text);
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

})();
