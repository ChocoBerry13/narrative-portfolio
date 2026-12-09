const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const portraitBook = matchMedia('(orientation: portrait), (max-width: 760px)');
const isHome = document.body.classList.contains('portfolio-home');
function inPortraitBook() { return isHome && portraitBook.matches; }
const narrowMenu = matchMedia('(max-width: 900px)');
const nav = document.querySelector('#site-nav');
const menu = document.querySelector('.menu-button');
const screens = [...document.querySelectorAll('.screen')];
const navItems = [...nav.querySelectorAll('a')];

function setMenu(open = false) {
  if (inPortraitBook()) {
    menu.hidden = true;
    nav.hidden = false;
    nav.classList.remove('menu-list');
    menu.setAttribute('aria-expanded', 'false');
    return;
  }
  menu.hidden = !narrowMenu.matches;
  nav.classList.toggle('menu-list', narrowMenu.matches);
  nav.hidden = narrowMenu.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(nav.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !inPortraitBook() && narrowMenu.matches && !nav.hidden) {
    setMenu();
    menu.focus();
  }
});
portraitBook.addEventListener('change', () => setMenu());
narrowMenu.addEventListener('change', () => setMenu());
setMenu();

function remember(key, value) {
  try { sessionStorage.setItem('narrative-v2:' + key, String(value)); } catch {}
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-detail]');
  const section = link?.closest('.screen');
  const chapter = section?.dataset.chapter || section?.id;
  if (chapter) remember('return', chapter);
});

const showcases = [...document.querySelectorAll('[data-showcase]')].map(root => {
  const overview = root.querySelector('[data-overview]');
  const caseView = root.querySelector('[data-case-view]');
  const controls = caseView.querySelector('.case-nav');
  const buttons = [...controls.querySelectorAll('[data-case-step]')];
  const counter = controls.querySelector('[data-case-count]');
  const panels = [...caseView.querySelectorAll('[data-panel]')];
  const cards = [...overview.querySelectorAll('[data-case]')];
  const chapter = root.closest('.screen').id;
  const withPicker = chapter === 'works' || chapter === 'creative';
  let picker;
  if (withPicker) {
    const region = document.createElement('div');
    region.className = 'case-picker';
    picker = document.createElement('select');
    picker.setAttribute('aria-label', '작품 전환');
    for (const card of cards) {
      const index = panels.findIndex(panel => card.hash === '#' + panel.id);
      if (index >= 0) picker.add(new Option(card.querySelector('.showcase-copy strong').textContent, index));
    }
    region.append(picker);
    controls.querySelector('[data-close-case]').textContent = '작품 목록';
    counter.parentElement.remove();
    controls.append(region);
    picker.addEventListener('change', () => select(Number(picker.value)));
  }

  let current = -1;
  let origin;

  function display(index, focus = false) {
    const previous = current;
    current = index;
    overview.hidden = index >= 0 && !inPortraitBook();
    cards.forEach(card => {
      if (!inPortraitBook()) return card.removeAttribute('aria-expanded');
      card.setAttribute('aria-expanded', String(index >= 0 && card.hash === '#' + panels[index].id));
    });
    caseView.hidden = index < 0;
    controls.hidden = index < 0;
    panels.forEach((panel, position) => { panel.hidden = position !== index; });
    if (index < 0) {
      if (focus) (origin || cards[0]).focus({ preventScroll: true });
    } else {
      if (picker) picker.value = String(index);
      else {
        counter.textContent = (index + 1) + ' / ' + panels.length;
        buttons[0].disabled = index === 0;
        buttons[1].disabled = index === panels.length - 1;
      }
      if (focus) {
        panels[index].scrollTop = 0;
        const heading = panels[index].querySelector('h3');
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
      }
    }
    if (previous !== index) {
      panels[previous]?.dispatchEvent(new CustomEvent('casevisibility', { detail: false }));
      panels[index]?.dispatchEvent(new CustomEvent('casevisibility', { detail: true }));
    }
    if (focus) {
      const target = index >= 0 ? caseView : (origin || cards[0] || root);
      root.dispatchEvent(new CustomEvent('showcasechange', { bubbles: true, detail: { chapter, target } }));
    }
  }

  function select(index) {
    if (index < 0 || index >= panels.length) return;
    if (inPortraitBook()) {
      origin = cards.find(card => card.hash === '#' + panels[index].id) || origin;
    }
    const url = '#' + panels[index].id;
    if (location.hash !== url) {
      const method = current < 0 ? 'pushState' : 'replaceState';
      if (current < 0 && location.hash !== '#' + chapter) {
        history.replaceState({ portfolioChapter: chapter }, '', '#' + chapter);
      }
      history[method]({ portfolioChapter: chapter }, '', url);
    }
    display(index, true);
  }

  function close() {
    history.replaceState({ portfolioChapter: chapter }, '', '#' + chapter);
    display(-1, true);
  }

  cards.forEach(card => card.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    const index = panels.findIndex(panel => '#' + panel.id === card.hash);
    if (index < 0) return;
    event.preventDefault();
    origin = card;
    select(index);
  }));
  controls.querySelector('[data-close-case]').addEventListener('click', close);
  if (!picker) buttons.forEach(button => button.addEventListener('click', () => select(current + Number(button.dataset.caseStep))));
  root.addEventListener('keydown', event => {
    if (event.key === 'Escape' && current >= 0 && !event.defaultPrevented) {
      event.preventDefault();
      close();
    }
  });
  display(-1);
  portraitBook.addEventListener('change', () => display(current));
  return { chapter, panels, display, active: () => current };
});

function chapterForHash(id) {
  return showcases.find(scope => scope.panels.some(panel => panel.id === id))?.chapter || id;
}

function showCaseRoute(id) {
  const chapter = chapterForHash(id);
  showcases.forEach(scope => {
    if (scope.chapter !== chapter) return;
    const index = scope.panels.findIndex(panel => panel.id === id);
    if (scope.active() !== index) scope.display(index);
  });
}
showCaseRoute(location.hash.slice(1));
