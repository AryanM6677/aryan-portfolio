const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const motionEnabled = !reducedMotion;

if (motionEnabled) {
  document.body.classList.add('motion-enabled');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    document.body.classList.add('page-ready');
  }));
}

const items = document.querySelectorAll('.reveal');
if (!motionEnabled || !('IntersectionObserver' in window)) {
  items.forEach((item) => item.classList.add('visible'));
} else {
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('visible');
    observer.unobserve(entry.target);
  }), { threshold: .08, rootMargin: '0px 0px -6% 0px' });
  items.forEach((item) => observer.observe(item));
}

// Never leave content hidden if a browser throttles observer callbacks.
setTimeout(() => items.forEach((item) => {
  if (item.getBoundingClientRect().top < innerHeight * 1.15) item.classList.add('visible');
}), 1200);

const sections = [...document.querySelectorAll('main section[id]')];
const links = [...document.querySelectorAll('.dock a')];
const updateDock = () => {
  const point = scrollY + innerHeight * .42;
  let current = sections[0]?.id;
  sections.forEach((section) => { if (section.offsetTop <= point) current = section.id; });
  links.forEach((link) => {
    const active = link.hash === `#${current}`;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current');
  });
  const max = document.documentElement.scrollHeight - innerHeight;
  const progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  document.documentElement.style.setProperty('--scroll-progress', progress);
};
addEventListener('scroll', updateDock, { passive: true });
addEventListener('resize', updateDock, { passive: true });
updateDock();
document.getElementById('year').textContent = new Date().getFullYear();
