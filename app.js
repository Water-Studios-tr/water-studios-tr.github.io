/* Water Studios — site scripts */

/**
 * İletişim e-postanı buraya yaz (ör: 'iletisim@ornek.com').
 * Boş bırakılırsa "E-posta Gönder" butonu gizli kalır.
 */
const CONTACT_EMAIL = '';

document.addEventListener('DOMContentLoaded', () => {
  // Year
  document.getElementById('year').textContent = new Date().getFullYear();

  // Contact email
  const mail = document.getElementById('contact-email');
  if (CONTACT_EMAIL && mail) {
    mail.href = 'mailto:' + CONTACT_EMAIL;
    mail.hidden = false;
  }

  // Mobile nav
  const toggle = document.getElementById('nav-toggle');
  const links = document.getElementById('nav-links');
  toggle.addEventListener('click', () => {
    const open = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  links.querySelectorAll('a').forEach((a) =>
    a.addEventListener('click', () => {
      links.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
    })
  );

  // Reveal on scroll
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('in');
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));

  // Lightbox
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  document.querySelectorAll('.shot').forEach((btn) =>
    btn.addEventListener('click', () => {
      lbImg.src = btn.dataset.full;
      lbImg.alt = btn.querySelector('img').alt;
      lb.hidden = false;
    })
  );
  const closeLb = () => { lb.hidden = true; lbImg.src = ''; };
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !lb.hidden) closeLb(); });

  // Rising bubbles background
  const c = document.getElementById('bubbles');
  const ctx = c.getContext('2d');
  let w, h;
  const bubbles = [];
  const resize = () => { w = c.width = innerWidth; h = c.height = innerHeight; };
  resize();
  addEventListener('resize', resize);
  for (let i = 0; i < 38; i++) {
    bubbles.push({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 3 + 0.8,
      s: Math.random() * 0.35 + 0.1,
      d: Math.random() * Math.PI * 2,
      a: Math.random() * 0.35 + 0.1,
    });
  }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  (function frame() {
    ctx.clearRect(0, 0, w, h);
    for (const b of bubbles) {
      b.y -= b.s;
      b.d += 0.01;
      const x = b.x + Math.sin(b.d) * 8;
      if (b.y < -10) { b.y = h + 10; b.x = Math.random() * w; }
      ctx.beginPath();
      ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(103,232,249,${b.a})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    requestAnimationFrame(frame);
  })();
});
