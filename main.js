// ============================================
// GiA CLUB - main.js
// ============================================

// --- Navbar scroll ---
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// --- Hamburger / Mobile Menu ---
const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobileMenu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  mobileMenu.classList.toggle('open');
  document.body.style.overflow = mobileMenu.classList.contains('open') ? 'hidden' : '';
});

document.querySelectorAll('.mobile-link, .btn-mobile').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    mobileMenu.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// --- Smooth scroll for anchor links ---
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    e.preventDefault();
    const target = document.querySelector(anchor.getAttribute('href'));
    if (target) {
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// --- Scroll reveal ---
const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

document.querySelectorAll('.evento-card, .reserva-card, .galeria-item, .section-header').forEach(el => {
  el.classList.add('reveal');
  revealObserver.observe(el);
});

// Add staggered delay to grid items
document.querySelectorAll('.eventos-grid .evento-card').forEach((card, i) => {
  card.classList.add(`reveal-delay-${Math.min(i, 3)}`);
});

document.querySelectorAll('.reservas-cards .reserva-card').forEach((card, i) => {
  card.classList.add(`reveal-delay-${i}`);
});

// --- Disco Lights Canvas ---
function initDiscoCanvas() {
  const canvas = document.getElementById('discoCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const colors = [
    [255, 0, 255],   // magenta
    [0, 255, 255],   // cyan
    [255, 0, 136],   // rosa fuerte
    [140, 0, 255],   // morado
    [0, 140, 255],   // azul
    [0, 255, 140],   // verde menta
    [255, 220, 0],   // amarillo
    [255, 80, 0],    // naranja
    [201, 168, 76],  // dorado GiA
    [255, 255, 255], // blanco
    [255, 120, 200], // rosa pastel
    [80, 255, 255],  // aqua
  ];

  // --- Puntos: posición en porcentaje (0-1) para que escalen con el canvas ---
  const dots = [];
  for (let i = 0; i < 220; i++) {
    const c = colors[Math.floor(Math.random() * colors.length)];
    dots.push({
      px: Math.random(),          // posición X como fracción del ancho (0-1)
      py: Math.random(),          // posición Y como fracción del alto  (0-1)
      r: Math.random() * 2 + 0.5,
      cr: c[0], cg: c[1], cb: c[2],
      alpha: Math.random(),
      alphaDir: Math.random() > 0.5 ? 1 : -1,
      alphaSpeed: Math.random() * 0.025 + 0.005,
      pvx: (Math.random() - 0.5) * 0.00035, // velocidad como fracción por frame
      pvy: (Math.random() - 0.5) * 0.00035,
      glowSize: Math.random() * 14 + 6,
    });
  }

  // --- Spotlights: origen también en porcentaje ---
  const spotColors = [
    [255, 0, 200],
    [0, 180, 255],
    [255, 140, 0],
    [0, 255, 160],
    [180, 0, 255],
  ];
  const spots = spotColors.map(c => ({
    opx: 0.1 + Math.random() * 0.8,          // origen X como fracción (0-1)
    opy: Math.random() > 0.5 ? 0 : 1,        // origen Y: 0=arriba, 1=abajo
    angle: Math.random() * Math.PI * 2,
    angleSpeed: (Math.random() * 0.004 + 0.001) * (Math.random() > 0.5 ? 1 : -1),
    lengthFrac: Math.random() * 0.5 + 0.5,   // longitud como fracción del menor lado
    spread: Math.random() * 60 + 30,
    cr: c[0], cg: c[1], cb: c[2],
    alpha: Math.random() * 0.06 + 0.02,
  }));

  // --- Flashes aleatorios ---
  let flash = null;
  function triggerFlash() {
    const c = colors[Math.floor(Math.random() * colors.length)];
    flash = { cr: c[0], cg: c[1], cb: c[2], alpha: 0.12, decay: 0.008 };
    setTimeout(triggerFlash, Math.random() * 4000 + 2000);
  }
  triggerFlash();

  function draw() {
    const W = canvas.width;
    const H = canvas.height;

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, W, H);

    // Spotlights — convertir fracciones a píxeles en el momento de dibujar
    spots.forEach(s => {
      s.angle += s.angleSpeed;
      const ox = s.opx * W;
      const oy = s.opy * H;
      const len = Math.min(W, H) * s.lengthFrac;
      const ex = ox + Math.cos(s.angle) * len;
      const ey = oy + Math.sin(s.angle) * len;

      const grad = ctx.createLinearGradient(ox, oy, ex, ey);
      grad.addColorStop(0,   `rgba(${s.cr},${s.cg},${s.cb},${s.alpha})`);
      grad.addColorStop(0.7, `rgba(${s.cr},${s.cg},${s.cb},${s.alpha * 0.3})`);
      grad.addColorStop(1,   `rgba(${s.cr},${s.cg},${s.cb},0)`);

      const perp = s.angle + Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ex + Math.cos(perp) * s.spread, ey + Math.sin(perp) * s.spread);
      ctx.lineTo(ex - Math.cos(perp) * s.spread, ey - Math.sin(perp) * s.spread);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    });

    // Flash global
    if (flash) {
      ctx.fillStyle = `rgba(${flash.cr},${flash.cg},${flash.cb},${flash.alpha})`;
      ctx.fillRect(0, 0, W, H);
      flash.alpha -= flash.decay;
      if (flash.alpha <= 0) flash = null;
    }

    // Puntos — mover en espacio normalizado, convertir a píxeles al dibujar
    dots.forEach(d => {
      d.alpha += d.alphaDir * d.alphaSpeed;
      if (d.alpha >= 1) { d.alpha = 1; d.alphaDir = -1; }
      if (d.alpha <= 0) { d.alpha = 0; d.alphaDir =  1; }

      d.px += d.pvx;
      d.py += d.pvy;
      if (d.px < -0.02) d.px = 1.02;
      if (d.px >  1.02) d.px = -0.02;
      if (d.py < -0.02) d.py = 1.02;
      if (d.py >  1.02) d.py = -0.02;

      const a = d.alpha;
      if (a < 0.02) return;

      // Convertir a píxeles solo aquí
      const x = d.px * W;
      const y = d.py * H;

      const glow = ctx.createRadialGradient(x, y, 0, x, y, d.glowSize);
      glow.addColorStop(0,   `rgba(${d.cr},${d.cg},${d.cb},${a * 0.7})`);
      glow.addColorStop(0.4, `rgba(${d.cr},${d.cg},${d.cb},${a * 0.2})`);
      glow.addColorStop(1,   `rgba(${d.cr},${d.cg},${d.cb},0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(x - d.glowSize, y - d.glowSize, d.glowSize * 2, d.glowSize * 2);

      ctx.beginPath();
      ctx.arc(x, y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,255,255,${a * 0.95})`;
      ctx.fill();
    });

    requestAnimationFrame(draw);
  }

  draw();
}

initDiscoCanvas();

// --- Active nav link highlight on scroll ---
const sections = document.querySelectorAll('section[id]');
const navLinksAll = document.querySelectorAll('.nav-links a');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(section => {
    const sectionTop = section.offsetTop - 120;
    if (window.scrollY >= sectionTop) {
      current = section.getAttribute('id');
    }
  });

  navLinksAll.forEach(link => {
    link.style.color = '';
    if (link.getAttribute('href') === `#${current}`) {
      link.style.color = 'var(--gold)';
    }
  });
});
