const navigation = [...document.querySelectorAll('.chapter-links a')];
const chapters = [document.getElementById('map'), ...document.querySelectorAll('.chapter')];
const siteHead = document.querySelector('.site-head');
const animateChapter = matchMedia('(min-width: 901px) and (orientation: landscape) and (prefers-reduced-motion: no-preference)');
let active = null;
let playing = [];
let frame = 0;

function stopAnimations() {
  playing.forEach(animation => animation.cancel());
  playing = [];
}

function enterChapter(chapter, direction) {
  stopAnimations();
  if (!animateChapter.matches || !chapter.classList.contains('chapter')) return;
  const parts = [
    [chapter.querySelector('.chapter-opening'), 0, 26],
    [chapter.querySelector('.chapter-mark'), 35, 21],
    [chapter.querySelector('.chapter-content'), 55, 36]
  ];
  playing = parts.map(([element, delay, distance]) => element.animate([
    { transform: `translateY(${direction * distance}px)`, opacity: .6 },
    { transform: 'translateY(0)', opacity: 1 }
  ], { duration: 355, delay, easing: 'cubic-bezier(.22,.72,.28,1)', fill: 'backwards' }));
}

function updateLocation() {
  frame = 0;
  const marker = Math.min(siteHead.offsetHeight + 104, innerHeight * .34);
  const next = chapters.findLastIndex(section => section.getBoundingClientRect().top <= marker);
  if (next === active || next < 0) return;
  if (active !== null) enterChapter(chapters[next], Math.sign(next - active));
  active = next;
  for (const link of navigation) {
    if (link.hash === '#' + chapters[active].id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}

function requestLocationUpdate() {
  if (!frame) frame = requestAnimationFrame(updateLocation);
}

addEventListener('scroll', requestLocationUpdate, { passive: true });
addEventListener('resize', requestLocationUpdate);
addEventListener('hashchange', requestLocationUpdate);
animateChapter.addEventListener('change', stopAnimations);
updateLocation();

for (const button of document.querySelectorAll('[data-close-essay]')) {
  button.hidden = false;
  button.addEventListener('click', () => {
    const essay = button.closest('details');
    essay.open = false;
    essay.querySelector('summary').focus();
  });
}
