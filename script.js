/* ============================
   Hiral Chauhan Portfolio JS
   ============================ */

// -------- Loader --------
window.addEventListener('load', () => {
  setTimeout(() => document.getElementById('loader').classList.add('hide'), 600);
});

// -------- Year --------
document.getElementById('year').textContent = new Date().getFullYear();

// -------- Theme Toggle --------
const themeToggle = document.getElementById('themeToggle');
const savedTheme = localStorage.getItem('theme');
if (savedTheme === 'dark') document.body.classList.add('dark');
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
  playClick();
});

// -------- Mobile Nav --------
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
hamburger.addEventListener('click', () => navLinks.classList.toggle('open'));
navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  navLinks.classList.remove('open'); playClick();
}));

// -------- Sticky nav shadow + active section --------
const header = document.getElementById('header');
const sections = document.querySelectorAll('section[id]');
const linkMap = {};
navLinks.querySelectorAll('a').forEach(a => linkMap[a.getAttribute('href').slice(1)] = a);

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 20);
  document.getElementById('toTop').classList.toggle('show', window.scrollY > 400);

  let current = 'home';
  sections.forEach(sec => {
    const top = sec.offsetTop - 120;
    if (window.scrollY >= top) current = sec.id;
  });
  Object.values(linkMap).forEach(a => a.classList.remove('active'));
  if (linkMap[current]) linkMap[current].classList.add('active');
});

// -------- Back to top --------
document.getElementById('toTop').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// -------- Typing effect --------
const words = ['Data Analyst', 'Power BI Developer', 'AI & Machine Learning Enthusiast'];
const typedEl = document.getElementById('typed');
let wi = 0, ci = 0, deleting = false;
function type() {
  const w = words[wi];
  typedEl.textContent = w.substring(0, ci);
  if (!deleting && ci < w.length) { ci++; setTimeout(type, 90); }
  else if (deleting && ci > 0) { ci--; setTimeout(type, 40); }
  else {
    deleting = !deleting;
    if (!deleting) wi = (wi + 1) % words.length;
    setTimeout(type, deleting ? 1500 : 300);
  }
}
type();

// -------- Reveal on scroll --------
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      if (e.target.classList.contains('skill-cat')) {
        e.target.querySelectorAll('.skill').forEach(s => s.classList.add('visible'));
      }
      if (e.target.classList.contains('stat')) {
        animateCounter(e.target.querySelector('.count'));
      }
    }
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal, .reveal-left, .reveal-right, .stat').forEach(el => io.observe(el));

// -------- Counter --------
function animateCounter(el){
  if (!el || el.dataset.done) return;
  el.dataset.done = "1";
  const target = parseFloat(el.dataset.target);
  const isDecimal = el.dataset.decimal === "true";
  let cur = 0;
  const step = target / 60;
  const t = setInterval(() => {
    cur += step;
    if (cur >= target) { cur = target; clearInterval(t); }
    el.textContent = isDecimal ? cur.toFixed(2) : Math.floor(cur);
  }, 25);
}

// -------- Ripple + click sound --------
document.querySelectorAll('.btn, .click-sound').forEach(btn => {
  btn.addEventListener('click', e => {
    playClick();
    const rect = btn.getBoundingClientRect();
    const r = document.createElement('span');
    r.className = 'ripple';
    const size = Math.max(rect.width, rect.height);
    r.style.width = r.style.height = size + 'px';
    r.style.left = (e.clientX - rect.left - size/2) + 'px';
    r.style.top  = (e.clientY - rect.top  - size/2) + 'px';
    btn.appendChild(r);
    setTimeout(() => r.remove(), 600);
  });
});

// -------- Premium click "ding" --------
let audioCtx;
function playClick(){
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(880, audioCtx.currentTime);
    o.frequency.exponentialRampToValueAtTime(1320, audioCtx.currentTime + 0.08);
    g.gain.setValueAtTime(0.001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.15, audioCtx.currentTime + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 0.25);
    o.connect(g).connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + 0.26);
  } catch(_) {}
}

// -------- Cursor Glow --------
const cg = document.getElementById('cursorGlow');
window.addEventListener('mousemove', e => {
  cg.style.transform = `translate(${e.clientX}px, ${e.clientY}px) translate(-50%,-50%)`;
});

// -------- Card Tilt --------
document.querySelectorAll('.tilt').forEach(card => {
  card.addEventListener('mousemove', e => {
    const r = card.getBoundingClientRect();
    const x = e.clientX - r.left - r.width/2;
    const y = e.clientY - r.top - r.height/2;
    card.style.transform = `perspective(900px) rotateX(${-y/25}deg) rotateY(${x/25}deg) translateY(-4px)`;
  });
  card.addEventListener('mouseleave', () => card.style.transform = '');
});

// -------- Lightbox --------
(() => {
  const thumbs = Array.from(document.querySelectorAll('.project-thumb img'));
  if (!thumbs.length) return;
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbCap = document.getElementById('lbCaption');
  const btnClose = document.getElementById('lbClose');
  const btnPrev = document.getElementById('lbPrev');
  const btnNext = document.getElementById('lbNext');
  let gallery = [];
  let baseAlt = '';
  let idx = 0;

  // Zoom / pan state
  let scale = 1, tx = 0, ty = 0;
  const MIN_SCALE = 1, MAX_SCALE = 4;
  const applyTransform = () => {
    lbImg.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  };
  const resetZoom = () => { scale = 1; tx = 0; ty = 0; applyTransform(); };

  const render = () => {
    lbImg.src = gallery[idx];
    lbImg.alt = baseAlt;
    lbCap.textContent = gallery.length > 1
      ? `${baseAlt} — ${idx + 1} / ${gallery.length}`
      : baseAlt;
    resetZoom();
  };
  const openFrom = (thumb) => {
    const list = (thumb.dataset.images || thumb.src).split(',').map(s => s.trim()).filter(Boolean);
    gallery = list;
    baseAlt = thumb.alt || '';
    idx = 0;
    render();
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lb-lock');
    btnPrev.style.display = btnNext.style.display = gallery.length > 1 ? '' : 'none';
  };
  const step = (d) => { idx = (idx + d + gallery.length) % gallery.length; render(); };
  const hide = () => {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lb-lock');
    resetZoom();
  };

  thumbs.forEach((im) => {
    im.style.cursor = 'zoom-in';
    im.addEventListener('click', (e) => { e.stopPropagation(); openFrom(im); playClick(); });
  });
  btnClose.addEventListener('click', hide);
  btnPrev.addEventListener('click', (e) => { e.stopPropagation(); step(-1); });
  btnNext.addEventListener('click', (e) => { e.stopPropagation(); step(1); });
  lb.addEventListener('click', (e) => { if (e.target === lb) hide(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') hide();
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  });

  // -------- Touch: swipe + pinch-to-zoom + pan --------
  let touchStartX = 0, touchStartY = 0, touchMoved = false;
  let pinchStartDist = 0, pinchStartScale = 1;
  let panStartX = 0, panStartY = 0, panStartTx = 0, panStartTy = 0;
  let mode = null; // 'swipe' | 'pan' | 'pinch'
  let lastTap = 0;
  const SWIPE_THRESHOLD = 40;

  const dist = (a, b) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  const clamp = (v, mn, mx) => Math.min(mx, Math.max(mn, v));
  const clampPan = () => {
    const rect = lbImg.getBoundingClientRect();
    const maxX = Math.max(0, (rect.width - lb.clientWidth) / 2 + 40);
    const maxY = Math.max(0, (rect.height - lb.clientHeight) / 2 + 40);
    tx = clamp(tx, -maxX, maxX);
    ty = clamp(ty, -maxY, maxY);
  };

  lb.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      mode = 'pinch';
      pinchStartDist = dist(e.touches[0], e.touches[1]);
      pinchStartScale = scale;
    } else if (e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchMoved = false;
      if (scale > 1) {
        mode = 'pan';
        panStartX = touchStartX; panStartY = touchStartY;
        panStartTx = tx; panStartTy = ty;
      } else {
        mode = 'swipe';
      }
    }
  }, { passive: true });

  lb.addEventListener('touchmove', (e) => {
    if (mode === 'pinch' && e.touches.length === 2) {
      const d = dist(e.touches[0], e.touches[1]);
      scale = clamp(pinchStartScale * (d / pinchStartDist), MIN_SCALE, MAX_SCALE);
      if (scale <= 1) { tx = 0; ty = 0; }
      applyTransform();
      e.preventDefault();
    } else if (mode === 'pan' && e.touches.length === 1) {
      tx = panStartTx + (e.touches[0].clientX - panStartX);
      ty = panStartTy + (e.touches[0].clientY - panStartY);
      clampPan();
      applyTransform();
      e.preventDefault();
    } else {
      touchMoved = true;
    }
  }, { passive: false });

  lb.addEventListener('touchend', (e) => {
    if (mode === 'pinch') {
      if (scale <= 1.01) resetZoom();
      mode = e.touches.length === 1 ? 'pan' : null;
      return;
    }
    if (mode === 'swipe' && e.changedTouches.length === 1) {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const now = Date.now();
      // Double-tap to toggle zoom
      if (!touchMoved && now - lastTap < 300) {
        scale = scale > 1 ? 1 : 2;
        tx = 0; ty = 0;
        applyTransform();
        lastTap = 0;
      } else {
        lastTap = now;
        if (touchMoved && Math.abs(dx) > SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) {
          step(dx < 0 ? 1 : -1);
        }
      }
    }
    mode = null;
  });

  // Desktop wheel zoom
  lb.addEventListener('wheel', (e) => {
    if (!lb.classList.contains('open')) return;
    e.preventDefault();
    scale = clamp(scale * (e.deltaY < 0 ? 1.1 : 0.9), MIN_SCALE, MAX_SCALE);
    if (scale <= 1) { tx = 0; ty = 0; }
    applyTransform();
  }, { passive: false });
})();
