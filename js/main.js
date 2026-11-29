(function () {
  'use strict';

  /* Enlaces de compra en Gumroad.
     Cuando existan los packs 2 y 3, pega aquí sus URLs
     (por ejemplo: https://leccionesdevida.gumroad.com/l/XXXX).
     Mientras estén vacíos, esos botones no hacen nada. */
  var PRODUCTOS = {
    magia: 'https://leccionesdevida.gumroad.com/l/uhfouv',
    imprimir: 'https://leccionesdevida.gumroad.com/l/udxdum',
    coleccion: 'https://leccionesdevida.gumroad.com/l/wkguzu'
  };

  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.getElementById('year').textContent = new Date().getFullYear();

  // Cabecera sólida al bajar
  var header = document.querySelector('.site-header');
  function onScroll() { header.classList.toggle('solid', window.scrollY > 40); scrub(); }

  // Revelado al hacer scroll
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('.reveal, .split').forEach(function (el) { io.observe(el); });
  // Lo que ya está visible al cargar (hero) entra enseguida
  window.addEventListener('load', function () {
    document.querySelectorAll('.hero .reveal').forEach(function (el) { el.classList.add('in'); });
  });
  setTimeout(function () { document.querySelectorAll('.hero .reveal').forEach(function (el) { el.classList.add('in'); }); }, 60);

  // Frase que se ilumina palabra a palabra con el scroll (si está en la página)
  var st = document.getElementById('statement');
  var words = [];
  if (st) {
    (function () {
      var txt = st.textContent.trim().split(/\s+/);
      st.setAttribute('aria-label', st.textContent.trim());
      st.textContent = '';
      txt.forEach(function (w, i) {
        var s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.setAttribute('aria-hidden', 'true');
        st.appendChild(s); if (i < txt.length - 1) st.appendChild(document.createTextNode(' '));
        words.push(s);
      });
    })();
  }
  function scrub() {
    if (!st) return;
    if (reduce) { words.forEach(function (w) { w.classList.add('on'); }); return; }
    var r = st.getBoundingClientRect(), vh = window.innerHeight;
    var p = (vh * 0.85 - r.top) / (r.height + vh * 0.35);
    p = Math.max(0, Math.min(1, p));
    var n = Math.round(p * words.length);
    words.forEach(function (w, i) { w.classList.toggle('on', i < n); });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', scrub);
  onScroll();

  // Vídeo del hero
  var media = document.getElementById('heroMedia');
  var hv = document.getElementById('heroVideo');
  var toggle = document.getElementById('videoToggle');
  var wide = window.matchMedia('(min-width: 900px)');
  function loadHero() {
    var src = wide.matches ? hv.dataset.srcDesktop : hv.dataset.srcMobile;
    var poster = wide.matches ? hv.dataset.posterDesktop : hv.dataset.posterMobile;
    if (poster) hv.setAttribute('poster', poster);
    if (hv.getAttribute('src') !== src) { hv.setAttribute('src', src); }
    if (!reduce) { var p = hv.play(); if (p && p.catch) p.catch(function () {}); }
  }
  if (reduce) {
    toggle.hidden = true;           // sin vídeo: se queda la imagen fija
  } else {
    hv.addEventListener('playing', function () { media.classList.add('ready'); });
    loadHero();
    wide.addEventListener('change', loadHero);
    toggle.addEventListener('click', function () {
      var paused = toggle.getAttribute('aria-pressed') === 'true';
      if (paused) { hv.play(); toggle.setAttribute('aria-pressed', 'false'); toggle.setAttribute('aria-label', 'Pausar la animación de fondo'); toggle.lastElementChild.textContent = 'Pausar animación'; }
      else { hv.pause(); toggle.setAttribute('aria-pressed', 'true'); toggle.setAttribute('aria-label', 'Reanudar la animación de fondo'); toggle.lastElementChild.textContent = 'Reanudar animación'; }
    });
  }

  // Animaciones de muestra: se cargan y se reproducen solo cuando se ven
  var vids = document.querySelectorAll('.phone video');
  if (!reduce) {
    var vio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.isIntersecting) {
          if (!v.getAttribute('src')) v.setAttribute('src', v.dataset.src);
          var p = v.play(); if (p && p.catch) p.catch(function () {});
        } else { v.pause(); }
      });
    }, { threshold: 0.35 });
    vids.forEach(function (v) { vio.observe(v); });
  }

  // Galería: flechas
  var row = document.getElementById('galRow');
  document.querySelectorAll('.gal-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var dir = b.classList.contains('next') ? 1 : -1;
      row.scrollBy({ left: dir * 620, behavior: reduce ? 'auto' : 'smooth' });
    });
  });

  // Aplica las URLs de PRODUCTOS a los botones [data-producto]
  document.querySelectorAll('[data-producto]').forEach(function (a) {
    var url = PRODUCTOS[a.getAttribute('data-producto')];
    if (url) {
      a.setAttribute('href', url);
      a.removeAttribute('data-pendiente');
      a.removeAttribute('title');
    } else {
      a.setAttribute('href', '#');
      a.setAttribute('data-pendiente', '');
      a.setAttribute('title', 'Enlace pendiente: este pack aún no está creado en Gumroad');
      a.addEventListener('click', function (e) { e.preventDefault(); });
    }
  });
})();
