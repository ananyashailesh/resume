// Canvas particle-flow background with parallax and link effects
(function initBackground() {
  const canvas = document.getElementById('bgCanvas');
  const ctx = canvas.getContext('2d');
  let width = 0, height = 0, dpr = Math.max(1, window.devicePixelRatio || 1);

  const state = {
    particles: [],
    parallax: { x: 0, y: 0 },
  };

  function resize() {
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener('resize', resize, { passive: true });
  resize();

  const PARTICLE_COUNT = Math.min(220, Math.floor(width * height / 9000));
  const COLORS = ['#7aa2ff', '#88ffea', '#9f7aff'];

  function createParticle() {
    const speed = 0.2 + Math.random() * 0.8;
    return {
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * speed,
      vy: (Math.random() - 0.5) * speed,
      r: 1 + Math.random() * 2,
      hue: COLORS[(Math.random() * COLORS.length) | 0],
    };
  }

  while (state.particles.length < PARTICLE_COUNT) state.particles.push(createParticle());

  let last = performance.now();
  function step(t) {
    const dt = Math.min(32, t - last); last = t;
    ctx.clearRect(0, 0, width, height);

    // faint radial glow
    const g = ctx.createRadialGradient(width*0.7, height*0.1, 20, width*0.7, height*0.1, Math.max(width, height));
    g.addColorStop(0, 'rgba(122,162,255,0.08)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0,0,width,height);

    // update & draw particles
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      p.x += p.vx * dt * 0.06 + state.parallax.x * 0.02;
      p.y += p.vy * dt * 0.06 + state.parallax.y * 0.02;
      if (p.x < -50) p.x = width + 50; else if (p.x > width + 50) p.x = -50;
      if (p.y < -50) p.y = height + 50; else if (p.y > height + 50) p.y = -50;
    }

    // draw links
    for (let i = 0; i < state.particles.length; i++) {
      for (let j = i + 1; j < state.particles.length; j++) {
        const a = state.particles[i], b = state.particles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist2 = dx*dx + dy*dy;
        const max = 120; // px
        if (dist2 < max*max) {
          const t = 1 - Math.sqrt(dist2) / max;
          ctx.strokeStyle = `rgba(136,255,234,${t * 0.25})`;
          ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      }
    }

    // draw particles on top
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      ctx.fillStyle = p.hue;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }

    requestAnimationFrame(step);
  }
  requestAnimationFrame(step);

  // mouse parallax
  window.addEventListener('pointermove', (e) => {
    const nx = (e.clientX / width) * 2 - 1;
    const ny = (e.clientY / height) * 2 - 1;
    state.parallax.x = nx * 10;
    state.parallax.y = ny * 10;
  }, { passive: true });
})();

// Intersection animations
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.12 });

document.querySelectorAll('[data-animate]').forEach((el) => observer.observe(el));

// Trigger stagger animations when parent becomes visible
const staggerParents = document.querySelectorAll('.stagger');
const staggerObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('play');
  });
}, { threshold: 0.2 });
staggerParents.forEach((el) => staggerObserver.observe(el));

// Simple mobile nav
const nav = document.querySelector('.nav');
const navToggle = document.querySelector('.nav-toggle');
if (nav && navToggle) navToggle.addEventListener('click', () => nav.classList.toggle('open'));

// Theme toggle
const toggle = document.getElementById('themeToggle');
const root = document.documentElement;
const saved = localStorage.getItem('theme');
if (saved === 'light') root.classList.add('light');
if (toggle) {
  toggle.addEventListener('click', () => {
    root.classList.toggle('light');
    localStorage.setItem('theme', root.classList.contains('light') ? 'light' : 'dark');
  });
}

// Scroll progress bar and back-to-top
const bar = document.getElementById('scrollbar');
const toTop = document.getElementById('toTop');
function onScroll() {
  const scrolled = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = Math.max(0, Math.min(1, scrolled / max));
  if (bar) bar.style.width = (pct * 100).toFixed(2) + '%';
  if (toTop) toTop.classList.toggle('visible', scrolled > 500);
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();
if (toTop) toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Smooth scrolling for in-page nav links
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id && id.length > 1) {
      e.preventDefault();
      const el = document.querySelector(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// Scrollspy to highlight current section
const sections = Array.from(document.querySelectorAll('main section[id]'));
const navLinks = Array.from(document.querySelectorAll('.nav a[href^="#"]'));
function updateActive() {
  const y = window.scrollY + window.innerHeight * 0.33;
  let current = sections[0]?.id;
  for (const s of sections) {
    if (s.offsetTop <= y) current = s.id;
  }
  navLinks.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === `#${current}`));
}
window.addEventListener('scroll', updateActive, { passive: true });
window.addEventListener('resize', updateActive);
updateActive();

// Typewriter effect in hero
const typeEl = document.getElementById('typewriter');
if (typeEl) {
  const phrases = ['AI apps', 'Flutter apps', 'full‑stack systems', 'robotics projects'];
  let pi = 0, ci = 0, deleting = false;
  function tick() {
    const phrase = phrases[pi % phrases.length];
    ci += deleting ? -1 : 1;
    typeEl.textContent = phrase.slice(0, ci);
    if (!deleting && ci === phrase.length) { deleting = true; setTimeout(tick, 1100); return; }
    if (deleting && ci === 0) { deleting = false; pi++; }
    setTimeout(tick, deleting ? 55 : 85);
  }
  tick();
}

// 3D tilt effect on project cards
const tiltCards = Array.from(document.querySelectorAll('.tilt'));
tiltCards.forEach((card) => {
  const strength = 12;
  function setTransform(x, y) {
    card.style.transform = `rotateX(${y}deg) rotateY(${x}deg) translateY(-4px)`;
  }
  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;  // 0..1
    const ry = (e.clientY - rect.top) / rect.height; // 0..1
    const x = (rx - 0.5) * strength;
    const y = -(ry - 0.5) * strength;
    setTransform(x.toFixed(2), y.toFixed(2));
  });
  card.addEventListener('pointerleave', () => { card.style.transform = ''; });
});

// Button ripple position
document.querySelectorAll('.btn').forEach((btn) => {
  btn.addEventListener('pointerdown', (e) => {
    const rect = btn.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width) * 100;
    const ry = ((e.clientY - rect.top) / rect.height) * 100;
    btn.style.setProperty('--rx', rx + '%');
    btn.style.setProperty('--ry', ry + '%');
  });
});

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();


