const finePointer = matchMedia('(hover: hover) and (pointer: fine)');

for (const chooser of document.querySelectorAll('[data-choices]')) {
  const controls = [...chooser.querySelectorAll('[data-choice]')];
  const panels = controls.map(button => document.getElementById(button.getAttribute('aria-controls')));
  const fallback = chooser.querySelector('[data-default]');
  const preview = chooser.dataset.preview === 'true';
  let pinned = preview ? -1 : 0;
  let current = -2;

  function show(index) {
    if (index !== current) {
      panels.forEach((panel, position) => {
        panel.hidden = position !== index;
        panel.classList.toggle('appearing', position === index);
      });
      if (fallback) fallback.hidden = index !== -1;
      current = index;
    }
    controls.forEach((button, position) => {
      button.setAttribute('aria-pressed', String(position === pinned));
      button.setAttribute('aria-expanded', String(position === current));
    });
  }

  controls.forEach((button, position) => {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && finePointer.matches && (preview || chooser.classList.contains('dawn-stage'))) {
        show(position);
      }
    });
    button.addEventListener('focus', () => {
      if (preview && button.matches(':focus-visible')) show(position);
    });
    button.addEventListener('click', () => {
      pinned = preview && pinned === position ? -1 : position;
      show(pinned);
    });
  });

  chooser.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !chooser.querySelector('.answers :focus-visible')) show(pinned);
  });
  chooser.addEventListener('focusout', event => {
    if (!chooser.contains(event.relatedTarget) && !chooser.matches(':hover')) show(pinned);
  });
  chooser.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !preview) return;
    const restore = controls[current];
    if (chooser.querySelector('.answers')?.contains(document.activeElement)) restore?.focus({preventScroll:true});
    pinned = -1;
    show(pinned);
  });
  show(pinned);
}

const anchors = [...document.querySelectorAll('.chapter-links a')];
const landmarks = [document.getElementById('map'), ...document.querySelectorAll('.chapter')];
let scrolling = false;
function markChapter() {
  const marker = document.querySelector('.site-head').getBoundingClientRect().bottom + 90;
  const current = landmarks.findLast(section => section.getBoundingClientRect().top <= marker);
  for (const anchor of anchors) {
    if (anchor.hash === '#' + current?.id) anchor.setAttribute('aria-current','location');
    else anchor.removeAttribute('aria-current');
  }
  scrolling = false;
}
addEventListener('scroll', () => {
  if (!scrolling) requestAnimationFrame(markChapter);
  scrolling = true;
}, {passive: true});
markChapter();

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('reveal-in');
        reveal.unobserve(entry.target);
      }
    }
  }, {threshold: .12});
  document.querySelectorAll('.chapter-header,.exhibit-header,.timeline,.region').forEach(el => reveal.observe(el));
}
