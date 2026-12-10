const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#main-nav');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navigation.classList.toggle('is-open', open);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 690px)').addEventListener('change', () => setMenu(false));
document.querySelector('#year').textContent = new Date().getFullYear();

const motion = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
for (const button of document.querySelectorAll('.magnetic')) {
  button.addEventListener('pointermove', event => {
    if (motion.matches || !fine.matches || event.pointerType !== 'mouse') return;
    const box = button.getBoundingClientRect();
    const x = (event.clientX - box.left - box.width / 2) * .10;
    const y = (event.clientY - box.top - box.height / 2) * .13;
    button.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  });
  button.addEventListener('pointerleave', () => { button.style.transform = ''; });
  motion.addEventListener('change', () => { button.style.transform = ''; });
}

const reveals = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.dataset.entered = '';
    reveals.unobserve(entry.target);
  }
}, { threshold: .12 });
document.querySelectorAll('.about-content, .section-heading, .project-art, .certifications, .contact-inner')
  .forEach(element => reveals.observe(element));

let sceneModule;
const lazyScenes = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    lazyScenes.unobserve(entry.target);
    if (navigator.connection?.saveData) continue;
    sceneModule ??= import('./scene.bundle.js');
    sceneModule.then(({ mountScene }) => {
      mountScene(entry.target, entry.target.id === 'hero-stage');
    }).catch(() => {
      // The CSS artwork remains visible when the scene cannot load.
    });
  }
}, { rootMargin: '160px' });
document.querySelectorAll('.scene-stage').forEach(stage => lazyScenes.observe(stage));
