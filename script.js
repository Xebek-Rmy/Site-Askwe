/**
 * ASKWE — script.js
 * Navigation · Scroll reveal · Particles · Counter · Tilt · Form
 * 2025 · askwe.fr
 */

'use strict';

const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ── NAV ────────────────────────────────────────────────────────── */
(function initNav() {
  const nav    = $('#nav');
  const burger = $('#burger');
  const menu   = $('#mobileMenu');
  if (!nav || !burger || !menu) return;

  const updateNav = () => nav.classList.toggle('scrolled', window.scrollY > 40);
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  burger.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    burger.classList.toggle('open', isOpen);
    burger.setAttribute('aria-expanded', String(isOpen));
    menu.setAttribute('aria-hidden', String(!isOpen));
  });

  $$('a', menu).forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
    });
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) {
      menu.classList.remove('open');
      burger.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
      menu.setAttribute('aria-hidden', 'true');
      burger.focus();
    }
  });
})();

/* ── SMOOTH SCROLL ──────────────────────────────────────────────── */
(function initSmoothScroll() {
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', e => {
      const id = anchor.getAttribute('href');
      if (id === '#') return;
      const target = $(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();

/* ── ACTIVE NAV LINK ────────────────────────────────────────────── */
(function initActiveLink() {
  const sections = $$('section[id], header[id]');
  const links    = $$('.nav-link[href^="#"]');

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY + 120;
    sections.forEach(section => {
      const top    = section.offsetTop;
      const height = section.offsetHeight;
      const id     = section.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        links.forEach(l => l.classList.remove('active'));
        const active = links.find(l => l.getAttribute('href') === `#${id}`);
        if (active) active.classList.add('active');
      }
    });
  }, { passive: true });
})();

/* ── INTERSECTION OBSERVER: REVEAL ─────────────────────────────── */
(function initReveal() {
  const elements = $$('.reveal');
  if (!elements.length) return;

  // Stagger siblings inside grid/flex containers
  const staggerParents = [
    '.problems-grid',
    '.features-bento',
    '.security-grid',
    '.gains-cards',
    '.steps-track',
    '.compare-grid',
    '.mobile-features',
  ];
  staggerParents.forEach(sel => {
    const parent = $(sel);
    if (!parent) return;
    $$('.reveal', parent).forEach((el, i) => {
      el.dataset.delay = (i * 0.08).toFixed(2);
    });
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseFloat(entry.target.dataset.delay || 0);
        setTimeout(() => entry.target.classList.add('visible'), delay * 1000);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

  elements.forEach(el => observer.observe(el));
})();

/* ── PHONE PROFILE ROWS ANIMATE ────────────────────────────────── */
(function initPhoneRows() {
  const rows = $$('.profile-row');
  if (!rows.length) return;

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        rows.forEach(r => r.classList.add('visible'));
        observer.disconnect();
      }
    });
  }, { threshold: 0.2 });

  const phone = $('.phone-frame');
  if (phone) observer.observe(phone);
})();

/* ── PARTICLE CANVAS ────────────────────────────────────────────── */
(function initParticles() {
  const canvas = $('#particleCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let W, H, particles, animId;

  const COUNT   = 45;
  const COL_A   = [79, 110, 247];   // brand indigo
  const COL_B   = [245, 158, 11];   // accent amber

  const resize = () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  };

  class Particle {
    constructor() { this.reset(true); }
    reset(initial = false) {
      this.x  = Math.random() * W;
      this.y  = initial ? Math.random() * H : H + 10;
      this.r  = 0.8 + Math.random() * 1.8;
      this.vx = (Math.random() - 0.5) * 0.2;
      this.vy = -(0.12 + Math.random() * 0.28);
      this.alpha = 0;
      this.alphaTarget = 0.12 + Math.random() * 0.35;
      this.color = Math.random() > 0.65 ? COL_B : COL_A;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.alpha = Math.min(this.alpha + 0.005, this.alphaTarget);
      if (this.y < -10) this.reset();
    }
    draw() {
      const [r, g, b] = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${this.alpha})`;
      ctx.fill();
    }
  }

  const init = () => {
    resize();
    particles = Array.from({ length: COUNT }, () => new Particle());
  };

  const tick = () => {
    ctx.clearRect(0, 0, W, H);
    particles.forEach(p => { p.update(); p.draw(); });
    animId = requestAnimationFrame(tick);
  };

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    init();
    tick();
    window.addEventListener('resize', () => {
      cancelAnimationFrame(animId);
      init();
      tick();
    }, { passive: true });
  } else {
    canvas.style.display = 'none';
  }
})();

/* ── COUNTER ANIMATION (PROBLEM RINGS) ─────────────────────────── */
(function initCounters() {
  const targets = $$('.problem-pct');
  const rings   = $$('.ring-fill');
  if (!targets.length) return;

  const easeOut = t => 1 - Math.pow(1 - t, 3);

  const animateValue = (el, end, duration) => {
    let start = null;
    const step = ts => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      el.textContent = Math.round(easeOut(progress) * end) + '%';
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el  = entry.target;
        const idx = targets.indexOf(el);
        animateValue(el, 70, 900);
        // Animate ring
        if (rings[idx]) rings[idx].style.strokeDasharray = `${70 * 2.136} 213.6`;
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  targets.forEach(el => observer.observe(el));
})();

/* ── CARD SUBTLE TILT ───────────────────────────────────────────── */
(function initTilt() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(hover: none)').matches) return;

  $$('.feat-card, .sec-card, .step, .gain-card, .problem-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `translateY(-3px) rotateX(${-y * 3}deg) rotateY(${x * 3}deg)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform 0.4s ease';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'transform 0.08s ease';
    });
  });
})();

/* ── GAIN CARDS SLIDE-IN ────────────────────────────────────────── */
(function initGainCards() {
  const cards = $$('.gain-card');
  if (!cards.length) return;

  cards.forEach((card, i) => {
    card.style.opacity = '0';
    card.style.transform = 'translateX(16px)';
    card.style.transition = `opacity 0.5s ease ${i * 0.09}s, transform 0.5s ease ${i * 0.09}s`;
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        cards.forEach(card => {
          card.style.opacity = '1';
          card.style.transform = 'translateX(0)';
        });
        observer.disconnect();
      }
    });
  }, { threshold: 0.25 });

  const container = $('.gains-cards');
  if (container) observer.observe(container);
})();

/* ── CONTACT FORM ───────────────────────────────────────────────── */
(function initContactForm() {
  const form    = $('#contactForm');
  const success = $('#formSuccess');
  const btn     = $('#submitBtn');
  if (!form || !success || !btn) return;

  const fields = {
    prenom:     $('#f-prenom'),
    nom:        $('#f-nom'),
    email:      $('#f-email'),
    entreprise: $('#f-entreprise'),
  };

  const validate = () => {
    let ok = true;
    Object.entries(fields).forEach(([key, el]) => {
      if (!el) return;
      const empty = !el.value.trim();
      const badEmail = key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el.value);
      const invalid = empty || badEmail;
      el.style.borderColor = invalid ? 'var(--red-muted)' : '';
      if (invalid) ok = false;
    });
    return ok;
  };

  Object.values(fields).forEach(el => {
    if (!el) return;
    el.addEventListener('input', () => { el.style.borderColor = ''; });
  });

  btn.addEventListener('click', () => {
    if (!validate()) return;
    btn.disabled = true;
    btn.querySelector('span').textContent = 'Envoi en cours…';
    setTimeout(() => {
      form.hidden = true;
      success.hidden = false;
      success.style.display = 'flex';
    }, 1200);
  });
})();