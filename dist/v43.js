// Chapter movement and local reading use independent state, even for direct links.
const main = document.querySelector('main');
const chapters = [...main.children];
const ids = chapters.map(chapter => chapter.id);
const links = [...document.querySelectorAll('.chapter-links a')];
const labels = ['월드맵', ...links.map(link => link.textContent.trim())];
const fixed = matchMedia('(min-width: 901px) and (min-height: 660px) and (orientation: landscape) and (prefers-reduced-motion: no-preference)');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const back = document.querySelector('[data-stage-back]');
const next = document.querySelector('[data-stage-next]');
const position = document.querySelector('[data-stage-position]');
const readerActions = new Map();
let active = 0;
let running = [];
let transition = 0;
let nativeTarget = null;
let nativeTimer;
let wheelTime = -Infinity;
let wheelDelta = 0;
let wheelHandled = false;

function pause(container) {
  container.querySelectorAll('video').forEach(video => video.pause());
}

for (const reader of document.querySelectorAll('[data-reader]')) {
  const tabs = [...reader.querySelector(':scope > .reading-options').children];
  const slot = reader.querySelector(':scope > .reading-slot');
  const panels = [...slot.children];
  const nav = reader.querySelector(':scope > .reading-nav');
  slot.tabIndex = 0;
  const previous = nav.querySelector('[data-read-back]');
  const following = nav.querySelector('[data-read-next]');
  const position = nav.querySelector('[data-read-position]');
  const preview = reader.hasAttribute('data-reader-preview');
  const offsets = [];
  let current = -1;
  let pinned = 0;
  let touch;

  function show(index, pin = false) {
    if (pin) pinned = index;
    if (index !== current) {
      if (current !== -1) {
        const scroller = slot.closest('.reading-slot:not(.reading-slot .reading-slot)');
        if (scroller === slot) offsets[current] = slot.scrollTop;
        pause(panels[current]);
      }
      current = index;
      panels.forEach((panel, i) => panel.hidden = i !== index);
      slot.scrollTop = offsets[index] ?? 0;
    }
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', String(i === current)));
    previous.textContent = index ? '‹ ' + tabs[index - 1].textContent : '‹ 이전';
    following.textContent = index < tabs.length - 1 ? tabs[index + 1].textContent + ' ›' : '다음 ›';
    previous.setAttribute('aria-disabled', String(index === 0));
    following.setAttribute('aria-disabled', String(index === tabs.length - 1));
    position.textContent = (index + 1) + ' / ' + tabs.length + ' · ' + tabs[index].textContent;
  }

  function step(direction) {
    const target = current + direction;
    if (target >= 0 && target < tabs.length) show(target, true);
  }

  tabs.forEach((tab, index) => {
    readerActions.set(panels[index], () => show(index, true));
    tab.addEventListener('click', () => show(index === pinned && preview ? 0 : index, true));
    tab.addEventListener('pointerenter', event => {
      if (preview && fine.matches && event.pointerType === 'mouse') show(index);
    });
  });
  reader.addEventListener('pointerleave', event => {
    if (preview && event.pointerType === 'mouse' && !slot.contains(document.activeElement)) show(pinned);
  });
  reader.addEventListener('keydown', event => {
    if (event.target.closest('[data-reader]') !== reader) return;
    if (event.key === 'Escape' && preview) {
      if (slot.contains(document.activeElement)) tabs[current].focus({preventScroll:true});
      show(0, true);
      event.stopPropagation();
    }
    if (['ArrowLeft', 'ArrowRight'].includes(event.key) && tabs.includes(event.target)) {
      event.preventDefault();
      step(event.key === 'ArrowLeft' ? -1 : 1);
      tabs[current].focus({preventScroll:true});
    }
  });
  slot.addEventListener('touchstart', event => {
    if (event.target.closest('[data-reader]') !== reader) return;
    if (event.touches.length !== 1 || event.target.closest('video, a, button, input, textarea, select')) return;
    const {clientX,clientY} = event.touches[0];
    touch = [clientX,clientY];
  }, {passive:true});
  slot.addEventListener('touchcancel', () => touch = null, {passive:true});
  slot.addEventListener('touchend', event => {
    if (!touch) return;
    const {clientX,clientY} = event.changedTouches[0];
    const dx = clientX - touch[0];
    if (Math.abs(dx) > 65 && Math.abs(dx) > 1.5 * Math.abs(clientY - touch[1])) step(dx < 0 ? 1 : -1);
    touch = null;
  }, {passive:true});
  previous.addEventListener('click', () => step(-1));
  following.addEventListener('click', () => step(1));
  nav.hidden = false;
  show(0, true);
}

for (const diagram of document.querySelectorAll('[data-hotspots]')) {
  const targets = [...diagram.querySelectorAll('[data-point]')];
  const descriptions = [...diagram.querySelectorAll('[data-point-text]')];
  targets.forEach(button => button.addEventListener('click', () => {
    targets.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    descriptions.forEach(item => item.hidden = item.dataset.pointText !== button.dataset.point);
  }));
}

const imageDialog = document.querySelector('.stage-image-dialog');
for (const button of document.querySelectorAll('.case-material button[data-zoom]')) {
  button.addEventListener('click', () => {
    const image = button.closest('figure')?.querySelector('img');
    if (!image) return;
    const preview = imageDialog.querySelector('img');
    preview.src = image.currentSrc || image.src;
    preview.alt = image.alt;
    imageDialog.showModal();
  });
}
imageDialog.addEventListener('close', () => imageDialog.querySelector('img').removeAttribute('src'));

for (const filter of document.querySelectorAll('[data-game-filter]')) {
  const rows = [...filter.closest('.case-material').querySelectorAll('tbody tr')];
  filter.addEventListener('input', () => {
    const terms = filter.value.trim().toLocaleLowerCase().split(/\s+/);
    rows.forEach(row => {
      const copy = row.textContent.toLocaleLowerCase();
      row.hidden = !terms.every(term => copy.includes(term));
    });
  });
}

function selectWork(work) {
  const set = work.closest('[data-workset]');
  for (const item of set.querySelectorAll('.work-slot > .exhibit')) {
    item.hidden = item !== work;
    if (item.hidden) pause(item);
  }
  for (const link of set.querySelectorAll('.gallery a')) {
    if (link.hash === '#' + work.id) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}

document.querySelectorAll('[data-workset]').forEach(set => selectWork(set.querySelector('.exhibit')));

function update(index) {
  active = index;
  position.textContent = index ? String(index).padStart(2,'0') + ' / 07 · ' + labels[index] : labels[index];
  back.textContent = index ? '‹ ' + labels[index - 1] : '‹ 이전';
  next.textContent = index + 1 < chapters.length ? labels[index + 1] + ' ›' : '다음 ›';
  back.setAttribute('aria-disabled', String(index === 0));
  next.setAttribute('aria-disabled', String(index === chapters.length - 1));
  links.forEach(link => {
    if (link.hash === '#' + ids[index]) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

function cleanStage() {
  running.forEach(animation => animation.cancel());
  running = [];
  for (const [index, chapter] of chapters.entries()) {
    chapter.classList.remove('stage-outgoing', 'stage-current');
    chapter.classList.toggle('stage-current', index === active);
    chapter.inert = fixed.matches && index !== active;
  }
}

function move(index, {animate = true, focus = false, scroll = true} = {}) {
  const from = active;
  update(index);
  const generation = ++transition;
  cleanStage();
  const chapter = chapters[index];
  if (from !== index) pause(chapters[from]);
  if (fixed.matches && from !== index && animate) {
    const direction = Math.sign(index - from);
    const outgoing = chapters[from];
    outgoing.classList.add('stage-outgoing');
    const options = {duration:420, easing:'cubic-bezier(.28,.7,.25,1)',fill:'both'};
    running = [
      outgoing.animate([{transform:'translateY(0)',opacity:1},{transform:'translateY(' + (-direction * 100) + '%)',opacity:.78}], options),
      chapter.animate([{transform:'translateY(' + (direction * 100) + '%)',opacity:.84},{transform:'translateY(0)',opacity:1}], options)
    ];
    Promise.all(running.map(animation => animation.finished)).then(() => {
      if (generation === transition) cleanStage();
    }).catch(() => {});
  } else if (!fixed.matches && scroll) {
    nativeTarget = index;
    clearTimeout(nativeTimer);
    chapter.scrollIntoView({behavior: animate && !reduced.matches ? 'smooth' : 'instant',block:'start'});
    nativeTimer = setTimeout(() => nativeTarget = null, 650);
  }
  const heading = chapter.querySelector('h1,h2');
  if (focus) heading?.focus({preventScroll:true});
}

function resolve(hash) {
  const target = document.getElementById(hash || 'map');
  const chapter = target?.closest('main > section');
  return chapter ? {target, index:ids.indexOf(chapter.id)} : null;
}

function navigate(hash, {historyMode = 'none', animate = true, focus = true} = {}) {
  const route = resolve(hash);
  if (!route) return false;
  const {target,index} = route;
  const work = target.closest('.work-slot > .exhibit');
  if (work) selectWork(work);
  const pages = [];
  for (let page = target.closest('[data-reading-page]'); page; page = page.parentElement.closest('[data-reading-page]')) {
    pages.unshift(page);
  }
  pages.forEach(page => readerActions.get(page)?.());
  const changeChapter = index !== active;
  if (historyMode !== 'none') {
    const url = '#' + hash;
    if (location.hash !== url) history[changeChapter ? 'pushState' : 'replaceState'](null, '', url);
  }
  move(index, {animate,focus:focus && changeChapter,scroll:changeChapter || historyMode === 'none'});
  if (pages.length && target !== pages.at(-1) && fixed.matches) {
    const slot = target.closest('.reading-slot:not(.reading-slot .reading-slot)');
    if (slot) slot.scrollTop += target.getBoundingClientRect().top - slot.getBoundingClientRect().top;
  }
  return true;
}

function stepChapter(direction) {
  if (active + direction >= 0 && active + direction < chapters.length) {
    navigate(ids[active + direction], {historyMode:'user'});
  }
}

back.addEventListener('click', () => stepChapter(-1));
next.addEventListener('click', () => stepChapter(1));
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (navigate(link.hash.slice(1), {historyMode:'user'})) event.preventDefault();
});
window.addEventListener('popstate', () => navigate(location.hash.slice(1)));
window.addEventListener('keydown', event => {
  if (!fixed.matches || imageDialog.open || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      event.target.closest('button, a, input, select, textarea, video, .reading-slot, [contenteditable]') ||
      !['PageUp','PageDown','ArrowUp','ArrowDown'].includes(event.key)) return;
  event.preventDefault();
  if (!running.length) stepChapter(['ArrowUp','PageUp'].includes(event.key) ? -1 : 1);
});
window.addEventListener('wheel', event => {
  if (!fixed.matches || imageDialog.open || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  if (event.timeStamp - wheelTime > 180) { wheelDelta = 0; wheelHandled = false; }
  wheelTime = event.timeStamp;
  if (event.target.closest('.reading-slot, #archive .chapter-content, video, input, select, textarea') || document.getSelection()?.toString()) {
    wheelHandled = true;
    return;
  }
  event.preventDefault();
  if (wheelHandled || running.length) { wheelHandled = true; return; }
  wheelDelta += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
  if (Math.abs(wheelDelta) < 36) return;
  wheelHandled = true;
  stepChapter(Math.sign(wheelDelta));
}, {passive:false});

window.addEventListener('scroll', () => {
  if (fixed.matches || nativeTarget !== null) return;
  const band = document.querySelector('.site-head').offsetHeight + innerHeight * .2;
  const visible = chapters.findLastIndex(chapter => chapter.getBoundingClientRect().top <= band);
  if (visible >= 0 && visible !== active) update(visible);
}, {passive:true});

function layout() {
  document.documentElement.classList.toggle('fixed-stage', fixed.matches);
  move(active,{animate:false,scroll:!fixed.matches});
}
document.documentElement.classList.add('stage-enabled');
fixed.addEventListener('change', layout);
layout();
navigate(location.hash.slice(1), {animate:false,focus:false});
