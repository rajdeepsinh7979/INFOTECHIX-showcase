/* ==========================================================================
   DIGITAL PROJECT SHOWCASE — behaviour
   01 helpers        02 footer year     03 header scroll state
   04 mobile menu    05 smooth scroll   06 active nav link
   07 scroll reveal  08 lightbox        09 keyboard
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 01 · Helpers ---------- */
  const $  = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- 01b · Theme toggle ---------- */
  const rootEl = document.documentElement;
  const themeToggle = $('#themeToggle');
  function applyTheme(t) {
    if (t === 'light') rootEl.setAttribute('data-theme', 'light');
    else rootEl.removeAttribute('data-theme');
    try { localStorage.setItem('theme', t); } catch (e) {}
    if (themeToggle) {
      themeToggle.setAttribute(
        'aria-label',
        t === 'light' ? 'Switch to dark theme' : 'Switch to light theme'
      );
    }
  }
  if (themeToggle) {
    const isLight = rootEl.getAttribute('data-theme') === 'light';
    themeToggle.setAttribute(
      'aria-label', isLight ? 'Switch to dark theme' : 'Switch to light theme'
    );
    themeToggle.addEventListener('click', function () {
      applyTheme(rootEl.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
    });
  }

  /* ---------- 02 · Footer year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- 03 · Header scroll state ---------- */
  const head = $('#siteHead');
  const onScroll = () => head.classList.toggle('is-scrolled', window.scrollY > 24);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 04 · Mobile menu ---------- */
  const navToggle = $('#navToggle');
  const menu = $('#menu');

  function setMenu(open) {
    navToggle.classList.toggle('is-open', open);
    menu.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  navToggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  $$('.menu__link').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  /* Close the menu if the viewport grows past the mobile breakpoint */
  window.addEventListener('resize', () => {
    if (window.innerWidth > 880 && menu.classList.contains('is-open')) setMenu(false);
  });

  /* ---------- 05 · Smooth scroll (with fixed-header offset) ---------- */
  const OFFSET = 76;
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - OFFSET;
      window.scrollTo({ top: Math.max(0, top), behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });

  /* ---------- 06 · Active nav link (section spy) ---------- */
  const navMap = new Map();
  $$('.nav__link').forEach((link) => {
    const href = link.getAttribute('href');
    if (href && href.startsWith('#')) navMap.set(href.slice(1), link);
  });

  if ('IntersectionObserver' in window) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navMap.forEach((l) => l.classList.remove('is-active'));
          const active = navMap.get(entry.target.id);
          if (active) active.classList.add('is-active');
        });
      },
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 }
    );
    $$('main section[id]').forEach((s) => spy.observe(s));
  }

  /* ---------- 07 · Scroll reveal (subtle rise + fade) ---------- */
  const reveals = $$('.rv');
  if ('IntersectionObserver' in window && !reduceMotion) {
    /* gentle stagger inside multi-item grids */
    $$('.works, .games, .index').forEach((group) => {
      $$('.rv', group).forEach((el, i) => {
        el.style.transitionDelay = Math.min(i, 4) * 70 + 'ms';
      });
    });
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  /* ---------- 08 · Lightbox (game screenshots) ---------- */
  const lightbox = $('#lightbox');
  const lbContent = $('#lightboxContent');
  const lbClose = $('#lightboxClose');

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    window.setTimeout(() => {
      if (!lightbox.classList.contains('is-open')) lbContent.innerHTML = '';
    }, 320);
  }

  $$('[data-lightbox]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const art = btn.querySelector('.shot__art');
      if (!art) return;
      lbContent.innerHTML = '';
      lbContent.appendChild(art.cloneNode(true)); /* clone the flat scene, scaled up */
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      lbClose.focus();
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  /* ---------- 09 · Keyboard ---------- */
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      setMenu(false);
    }
  });
})();