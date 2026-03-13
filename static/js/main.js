// ─── CUSTOM CURSOR (crosshair + brackets) ────────────────
const dot = document.querySelector('.cursor-dot');
const cross = document.querySelector('.cursor-cross');
const bracket = document.querySelector('.cursor-bracket');

// Only init cursor on non-touch devices
if (window.matchMedia('(hover: hover)').matches) {
  let mx = 0, my = 0;
  let cx = 0, cy = 0; // cross lags slightly
  let bx = 0, by = 0; // bracket lags more

  document.addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
    // Dot snaps immediately
    dot.style.transform = `translate(${mx - 2.5}px, ${my - 2.5}px)`;
  });

  function tickCursor() {
    // Cross — slight lag
    cx += (mx - cx) * 0.18;
    cy += (my - cy) * 0.18;
    cross.style.transform = `translate(${cx - 10}px, ${cy - 10}px)`;

    // Bracket — more lag
    bx += (mx - bx) * 0.1;
    by += (my - by) * 0.1;
    bracket.style.transform = `translate(${bx - 14}px, ${by - 14}px)`;

    requestAnimationFrame(tickCursor);
  }
  tickCursor();

  // Hover states
  const interactables = 'a, button, .work-item, .tab-btn';
  document.querySelectorAll(interactables).forEach(el => {
    el.addEventListener('mouseenter', () => {
      cross.classList.add('hovering');
      bracket.classList.add('hovering');
    });
    el.addEventListener('mouseleave', () => {
      cross.classList.remove('hovering');
      bracket.classList.remove('hovering');
    });
  });
}

// ─── THREE.JS HERO BACKGROUND ────────────────────────────
(function initThree() {
  const canvas = document.getElementById('hero-canvas');
  if (!canvas) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.z = 5;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Floating shapes
  const group = new THREE.Group();
  scene.add(group);

  const mat1 = new THREE.MeshBasicMaterial({ color: 0xc8ff00, wireframe: true, opacity: 0.12, transparent: true });
  const mat2 = new THREE.MeshBasicMaterial({ color: 0x7b61ff, wireframe: true, opacity: 0.08, transparent: true });
  const mat3 = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, opacity: 0.05, transparent: true });

  const shapes = [
    { geo: new THREE.IcosahedronGeometry(1.2, 1), mat: mat1, pos: [-2.5, 1, -1], rot: [0.3, 0.5, 0.1] },
    { geo: new THREE.OctahedronGeometry(0.8, 0), mat: mat2, pos: [2.8, -0.8, -0.5], rot: [0.1, 0.3, 0.4] },
    { geo: new THREE.TetrahedronGeometry(0.6, 0), mat: mat3, pos: [-1.5, -1.5, 0.5], rot: [0.4, 0.1, 0.2] },
    { geo: new THREE.IcosahedronGeometry(0.5, 0), mat: mat2, pos: [1.5, 1.5, -0.3], rot: [0.2, 0.4, 0.1] },
    { geo: new THREE.OctahedronGeometry(0.4, 0), mat: mat1, pos: [0, -2, 1], rot: [0.5, 0.2, 0.3] },
  ];

  const meshes = shapes.map(s => {
    const mesh = new THREE.Mesh(s.geo, s.mat);
    mesh.position.set(...s.pos);
    mesh.userData.rotSpeed = s.rot;
    group.add(mesh);
    return mesh;
  });

  // Particle field
  const partCount = 200;
  const positions = new Float32Array(partCount * 3);
  for (let i = 0; i < partCount * 3; i++) {
    positions[i] = (Math.random() - 0.5) * 14;
  }
  const partGeo = new THREE.BufferGeometry();
  partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const partMat = new THREE.PointsMaterial({ color: 0xc8ff00, size: 0.015, transparent: true, opacity: 0.4 });
  scene.add(new THREE.Points(partGeo, partMat));

  let mouseNX = 0, mouseNY = 0;
  document.addEventListener('mousemove', (e) => {
    mouseNX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseNY = -(e.clientY / window.innerHeight - 0.5) * 2;
  });

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.005;
    group.rotation.y += (mouseNX * 0.3 - group.rotation.y) * 0.03;
    group.rotation.x += (mouseNY * 0.2 - group.rotation.x) * 0.03;
    meshes.forEach((mesh, i) => {
      mesh.rotation.x += mesh.userData.rotSpeed[0] * 0.005;
      mesh.rotation.y += mesh.userData.rotSpeed[1] * 0.005;
      mesh.position.y += Math.sin(t + i) * 0.002;
    });
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
})();

// ─── SCROLL REVEAL ───────────────────────────────────────
const reveals = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      io.unobserve(e.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
reveals.forEach(el => io.observe(el));

// ─── PORTFOLIO TABS ──────────────────────────────────────
const tabs = document.querySelectorAll('.tab-btn');
const items = document.querySelectorAll('.work-item');

tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const cat = tab.dataset.cat;
    items.forEach(item => {
      const show = cat === 'all' || item.dataset.cat === cat;
      item.style.display = show ? '' : 'none';
      item.style.opacity = '0';
      item.style.transform = 'scale(0.95)';
      if (show) {
        requestAnimationFrame(() => {
          item.style.transition = 'opacity 0.4s, transform 0.4s';
          item.style.opacity = '1';
          item.style.transform = 'scale(1)';
        });
      }
    });
  });
});

// ─── MODAL ───────────────────────────────────────────────
const modal = document.querySelector('.modal-overlay');
const modalClose = document.querySelector('.modal-close');
const modalTitle = document.querySelector('.modal-title');

document.querySelectorAll('.work-item').forEach(item => {
  item.addEventListener('click', () => {
    const title = item.querySelector('.work-title')?.textContent || 'Project';
    if (modalTitle) modalTitle.textContent = title;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  });
});

function closeModal() {
  modal.classList.remove('open');
  document.body.style.overflow = '';
}

modalClose?.addEventListener('click', closeModal);
modal?.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });

// ─── COUNTER ANIMATION ───────────────────────────────────
const counters = document.querySelectorAll('.stat-num');
const counterIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '';
    const start = performance.now();
    const duration = 1600;
    function update(now) {
      const p = Math.min((now - start) / duration, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(ease * target) + suffix;
      if (p < 1) requestAnimationFrame(update);
    }
    requestAnimationFrame(update);
    counterIO.unobserve(el);
  });
}, { threshold: 0.5 });
counters.forEach(c => counterIO.observe(c));

// ─── SMOOTH NAV HIGHLIGHT ────────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => {
    if (window.scrollY >= s.offsetTop - 200) current = s.id;
  });
  navLinks.forEach(a => {
    a.style.color = a.getAttribute('href') === `#${current}` ? 'var(--text)' : '';
  });
}, { passive: true });

// ─── HAMBURGER MENU ──────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const mobileNav = document.getElementById('mobile-nav');
const mobileLinks = document.querySelectorAll('.mobile-link, .mobile-cta');

function toggleMenu(open) {
  hamburger.classList.toggle('open', open);
  mobileNav.classList.toggle('open', open);
  document.body.style.overflow = open ? 'hidden' : '';
}

hamburger?.addEventListener('click', () => {
  toggleMenu(!mobileNav.classList.contains('open'));
});

mobileLinks.forEach(link => {
  link.addEventListener('click', () => toggleMenu(false));
});
