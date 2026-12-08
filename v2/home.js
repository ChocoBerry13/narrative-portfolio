const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const narrowMenu = matchMedia('(max-width: 900px)');
const fineHover = matchMedia('(hover: hover) and (pointer: fine)');
const nav = document.querySelector('#site-nav');
const menu = document.querySelector('.menu-button');
const screens = [...document.querySelectorAll('.screen')];
const navItems = [...nav.querySelectorAll('a')];

function setMenu(open = false) {
  menu.hidden = !narrowMenu.matches;
  nav.classList.toggle('menu-list', narrowMenu.matches);
  nav.hidden = narrowMenu.matches && !open;
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(nav.hidden));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && narrowMenu.matches && !nav.hidden) {
    setMenu();
    menu.focus();
  }
});
narrowMenu.addEventListener('change', () => setMenu());
setMenu();

function remember(key, value) {
  try { sessionStorage.setItem('narrative-v2:' + key, String(value)); } catch {}
}
function recover(key) {
  try { return sessionStorage.getItem('narrative-v2:' + key); } catch { return null; }
}

function initSelector(root) {
  const key = root.dataset.selector;
  const own = selector => [...root.querySelectorAll(selector)].filter(el => el.closest('[data-selector]') === root);
  const list = own('[data-options]')[0];
  const options = own('[data-option]');
  const panels = own('[data-panel]');
  const [previous, next] = own('[data-step]');
  const stepper = own('.stepper')[0];
  const count = stepper.querySelector('span');
  const savedChoice = recover(key);
  const hashChoice = panels.findIndex(panel => '#' + panel.id === location.hash);
  let pinned = hashChoice >= 0 ? hashChoice : Number(savedChoice ?? root.dataset.default ?? 0);
  pinned = Math.max(0, Math.min(options.length - 1, pinned));
  let visible = -1;

  function show(index, animate = true) {
    if (visible === index) return;
    panels[visible]?.getAnimations().forEach(effect => effect.cancel());
    visible = index;
    root.classList.toggle('has-preview', visible !== pinned);
    options.forEach((option, position) => {
      option.setAttribute('aria-selected', String(position === pinned));
      option.tabIndex = position === pinned ? 0 : -1;
      option.classList.toggle('is-preview', position === index && index !== pinned);
      const active = position === index;
      panels[position].classList.toggle('is-active', active);
      panels[position].inert = !active;
      panels[position].setAttribute('aria-hidden', String(!active));
    });
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === options.length - 1));
    count.textContent = [index + 1, options.length].map(value => String(value).padStart(2, '0')).join(' / ');
    if (animate && !reduced.matches) {
      panels[index].getAnimations().forEach(effect => effect.cancel());
      panels[index].animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:230,easing:'ease-out'});
    }
  }

  function select(index, focus = false) {
    if (index < 0 || index >= options.length) return;
    pinned = index;
    remember(key, index);
    visible = -1;
    show(index);
    if (focus) options[index].focus({ preventScroll: true });
  }

  list.setAttribute('role','tablist');
  list.setAttribute('aria-label', list.getAttribute('aria-label') || root.closest('section')?.querySelector('h2')?.textContent || '소주제');
  stepper.hidden = false;
  root.classList.add('has-selector');
  options.forEach((option,index) => {
    option.setAttribute('role','tab');
    option.setAttribute('aria-controls',panels[index].id);
    panels[index].setAttribute('role','tabpanel');
    panels[index].setAttribute('aria-labelledby',option.id);
    option.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse' && fineHover.matches && !panels[visible]?.contains(document.activeElement)) show(index);
    });
    option.addEventListener('click', event => {
      event.preventDefault();
      select(index);
    });
    option.addEventListener('focus', () => {
      if (option.matches(':focus-visible') && visible !== index) select(index);
    });
    option.addEventListener('keydown', event => {
      const directions = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 };
      let target = index;
      if (Object.hasOwn(directions,event.key)) target = Math.max(0,Math.min(options.length-1,index+directions[event.key]));
      else if (event.key === 'Home') target = 0;
      else if (event.key === 'End') target = options.length - 1;
      else if (event.key !== ' ' && event.key !== 'Enter') return;
      event.preventDefault();
      select(target,true);
    });
  });
  root.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !panels[visible]?.contains(document.activeElement)) show(pinned);
  });
  root.addEventListener('focusout', event => {
    if (event.relatedTarget && !root.contains(event.relatedTarget) && !root.matches(':hover')) show(pinned);
  });
  previous.addEventListener('click', () => select(visible-1));
  next.addEventListener('click', () => select(visible+1));
  show(pinned,false);
}
document.querySelectorAll('[data-selector]').forEach(initSelector);

document.addEventListener('click', event => {
  const link = event.target.closest('a[data-detail]');
  const section = link?.closest('.screen');
  const chapter = section?.dataset.chapter || section?.id;
  if (chapter) remember('return', chapter);
});
