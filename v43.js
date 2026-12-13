import { legacyChapters, lookupRecord } from './editorial-records.js';
import { bookPages, bookGroups } from './book-data.js';

// Chapter movement and local reading use independent state, even for direct links.
const main = document.querySelector('main');
const ids = bookPages.map(page => page.id);
const chapters = ids.map(id => document.getElementById(id));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const back = document.querySelector('[data-stage-back]');
const next = document.querySelector('[data-stage-next]');
const position = document.querySelector('[data-stage-position]');
const readerActions = new Map();
let active = -1;
const openingPosition = document.querySelector('[data-v44-position]');
let pageAnimation;

function pause(container) {
  container.querySelectorAll('video, audio').forEach(video => video.pause());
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

const mobileSubpages = document.querySelector('.book-mobile-subpages');

function centerInRow(link) {
  if (!link?.offsetWidth) return;
  const row = link.parentElement;
  row.scrollLeft = link.offsetLeft - (row.clientWidth - link.offsetWidth) / 2;
}

function update(index) {
  const page = bookPages[index];
  const [, first, last] = bookGroups[page.group];
  const previousGroup = bookPages[active]?.group;
  active = index;
  document.documentElement.dataset.v44Current = page.id;
  openingPosition.textContent = page.code + ' · ' + page.label;
  position.textContent = String(index + 1).padStart(2, '0') + ' / ' + chapters.length;
  back.querySelector('b').textContent = bookPages[index - 1]?.short ?? '첫 페이지';
  next.querySelector('b').textContent = bookPages[index + 1]?.short ?? '마지막 페이지';
  back.disabled = index === 0;
  next.disabled = index === chapters.length - 1;

  for (const link of document.querySelectorAll('.book-tab')) {
    const selected = Number(link.dataset.bookGroup) === page.group;
    link.classList.toggle('active', selected);
    if (selected) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  for (const row of document.querySelectorAll('.book-subpages')) {
    row.hidden = Number(row.dataset.bookSubgroup) !== page.group;
  }
  if (previousGroup !== page.group) {
    mobileSubpages.hidden = first === last;
    mobileSubpages.replaceChildren(...(first === last ? [] : bookPages.slice(first, last + 1).map(item => {
      const link = document.createElement('a');
      link.href = '#' + item.id;
      link.textContent = item.short;
      return link;
    })));
  }
  for (const link of document.querySelectorAll('.book-subpages a, .book-mobile-subpages a')) {
    if (link.hash === '#' + page.id) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  centerInRow(document.querySelector('.book-mobile .book-tab.active'));
  centerInRow(mobileSubpages.querySelector('[aria-current="page"]'));
}

function featuredRoute(hash) {
  if (hash === 'creative') return 'tarot';
  if (/^professional-pages-page-\d+$/.test(hash)) return 'professional';
  if (/^player-page-\d+$/.test(hash)) return /^player-page-[13]$/.test(hash) ? 'player-social' : 'player';
  const creativePage = /^(tarot|bot|story)-page-\d+$/.exec(hash);
  if (creativePage) return creativePage[1];
  if (hash === 'works-remaining' || hash === 'cats-concept') return 'cats';
  if (hash === 'dawn-characters') return 'dawn';
  const legacy = /^(cats|dawn)-page-(\d+)$/.exec(hash);
  if (!legacy) return hash;
  const [,work,page] = legacy;
  if (work === 'cats') return Number(page) > 1 ? 'cats-play' : 'cats';
  return Number(page) > 1 ? 'dawn-quests' : 'dawn';
}

const editorialSpreads = {
  philosophy: [
    ['philosophy', '기획 관점'],
    ['philosophy-detail-1', '기획 철학 · 시나리오'],
    ['philosophy-detail-2', '캐릭터 · 실무']
  ],
  works: [
    ['works', '대표작'],
    ['works-extra', '추가 기획안']
  ]
};
let activeSpread = 0;

function spreadRoute(hash) {
  for (const [chapter, spreads] of Object.entries(editorialSpreads)) {
    const spread = spreads.findIndex(([id]) => id === hash);
    if (spread >= 0) return {target: document.getElementById(chapter), index: ids.indexOf(chapter), spread};
  }
  const match = /^philosophy-case-([1-4])$/.exec(hash);
  if (!match) return null;
  const caseNumber = Number(match[1]);
  return {
    target: document.getElementById('philosophy'),
    index: ids.indexOf('philosophy'),
    spread: Math.ceil(caseNumber / 2),
    caseTarget: hash
  };
}

function adjacentPage(direction) {
  const spreads = editorialSpreads[ids[active]];
  const inside = spreads?.[activeSpread + direction];
  if (inside) return inside;
  let neighborIndex = active + direction;
  while (legacyChapters.has(bookPages[neighborIndex]?.id)) neighborIndex += direction;
  const neighbor = bookPages[neighborIndex];
  if (!neighbor) return null;
  const priorSpreads = editorialSpreads[neighbor.id];
  if (direction < 0 && priorSpreads) return priorSpreads.at(-1);
  return [neighbor.id, neighbor.short];
}

function updateEditorialNavigation() {
  const previous = adjacentPage(-1);
  const following = adjacentPage(1);
  back.querySelector('b').textContent = previous?.[1] ?? '첫 페이지';
  next.querySelector('b').textContent = following?.[1] ?? '마지막 페이지';
}
function resolve(hash) {
  const legacy = /^(profile|perspectives)-page-(\d+)$/.exec(hash);
  const key = legacy?.[1] === 'profile' ? 'identity' : 'philosophy';
  const collaboration = hash === 'case-perspectives-collaboration';
  if (legacy || collaboration) {
    const index = ids.indexOf(key);
    const openingPage = collaboration ? 4 : Number(legacy[2]);
    if (key === 'philosophy' && openingPage > 0 && openingPage < 5) {
      return spreadRoute(`philosophy-case-${openingPage}`);
    }
    return {target: chapters[index], index, openingPage};
  }
  const editorial = spreadRoute(hash);
  if (editorial) return editorial;
  const targetId = /^who-page-[0-5]$/.test(hash)
    ? (['who-page-4','who-page-5'].includes(hash) ? 'who-design' : 'who')
    : featuredRoute(hash);
  const record = lookupRecord(hash) ?? lookupRecord(targetId);
  if (record) return {target: document.getElementById(record[0]), index: ids.indexOf(record[0]), record: record[1]};
  const target = document.getElementById(targetId || 'map');
  const chapter = target?.closest('main > section');
  return chapter ? {target, index:ids.indexOf(chapter.id)} : null;
}

const siteHead = document.querySelector('.site-head');
const journey = document.querySelector('.journey');
function measureChrome() {
  const style = document.documentElement.style;
  const bottom = journey.getBoundingClientRect().height + 'px';
  style.setProperty('--pp-top', siteHead.getBoundingClientRect().height + 'px');
  style.setProperty('--pp-bottom', bottom);
  style.setProperty('--pp-frame', main.clientHeight + 'px');
  document.body.style.setProperty('--journey-clearance', bottom);
}
const chromeObserver = new ResizeObserver(measureChrome);
chromeObserver.observe(siteHead);
chromeObserver.observe(journey);
chromeObserver.observe(main);

function navigate(hash,{save = false, animate = true, focus = true} = {}) {
  // Resolve shareable reading requests on their canonical chapter.
  const proposal = /^proposal:(jane|field)$/.exec(hash);
  const essay = hash === 'essay';
  if (essay && matchMedia('(min-width:301px) and (max-width:600px)').matches) hash='identity';
  const route = resolve(proposal ? 'works-extra' : essay ? 'identity' : hash);
  if (!route) return false;
  const {target,index,openingPage,spread = 0,caseTarget,record} = route;
  const work = target.closest('.work-slot > .exhibit');
  if (work) selectWork(work);
  const pages = [];
  for (let page = target.closest('[data-reading-page]'); page; page = page.parentElement.closest('[data-reading-page]')) {
    pages.unshift(page);
  }
  pages.forEach(page => readerActions.get(page)?.());
  if (save && location.hash !== '#' + hash) history.pushState(null,'','#'+hash);
  const previous = active;
  const chapter = chapters[index];
  const changed = previous !== index;
  const spreadChanged = activeSpread !== spread;
  activeSpread = spread;
  if (changed) {
    pageAnimation?.cancel();
    if (previous >= 0) {
      const oldChapter = chapters[previous];
      pause(oldChapter);
      document.dispatchEvent(new CustomEvent('portfolio:stage-leave', {detail: oldChapter.id}));
    }
    chapters.forEach((section, i) => {
      section.hidden = i !== index;
      section.inert = i !== index;
      section.classList.toggle('stage-current', i === index);
    });
    update(index);
    measureChrome();
    main.scrollTop = 0;
    chapter.scrollTop = 0;
    window.scrollTo({top: 0, behavior: 'instant'});
    if (animate && previous >= 0 && !reduced.matches) {
      pageAnimation = chapter.animate(
        [{opacity: .62, transform: 'translateX(' + Math.sign(index - previous) * (matchMedia('(max-width:600px)').matches ? 8 : 18) + 'px)'}, {opacity: 1, transform: 'translateX(0)'}],
        {duration: 240, easing: 'cubic-bezier(.2,.75,.2,1)'}
      );
    }
  }
  if (editorialSpreads[chapter.id]) {
    document.dispatchEvent(new CustomEvent('portfolio:editorial-spread', {detail: {chapter: chapter.id, spread}}));
    if (spreadChanged && !changed) {
      main.scrollTop = 0;
      chapter.scrollTop = 0;
    }
  }
  if (record !== undefined) document.dispatchEvent(new CustomEvent('portfolio:record-route', {detail: {chapter: chapter.id, index: record}}));
  updateEditorialNavigation();
  const selectedCase = caseTarget ? document.getElementById(caseTarget) : null;
  if (focus && selectedCase) {
    selectedCase.scrollIntoView({behavior: 'instant', block: 'nearest'});
    selectedCase.focus({preventScroll: true});
  }
  if (pages.length) target.scrollIntoView({behavior: 'instant', block: 'start'});
  if (focus && !selectedCase && (changed || pages.length)) {
    const focusTarget = pages.length ? target.querySelector('h1,h2,h3') : chapter.querySelector('.book-ribbon');
    focusTarget?.focus({preventScroll: true});
  }
  if (openingPage !== undefined) {
    document.dispatchEvent(new CustomEvent('portfolio:opening-route',{detail:{key:ids[index],index:openingPage}}));
  }
  if (changed) document.dispatchEvent(new CustomEvent('portfolio:stage-enter', {detail: chapter.id}));
  const modal = document.querySelector('#proposal-dialog[open],.reader[open]');
  if(modal && modal.dataset.routeKey !== hash) modal.close();
  if (proposal || (essay && !matchMedia('(min-width:301px) and (max-width:600px)').matches)) requestAnimationFrame(()=>{
    if(location.hash !== '#'+hash) return;
    const dialog = document.querySelector(proposal?'#proposal-dialog':'.reader');
    if (!dialog || dialog.open) return;
    chapter.querySelector(proposal ? '.s03-extra-cover[data-proposal="'+proposal[1]+'"]':'.rev21-scroll-cta')?.click();
    if(!dialog.open)return;
    dialog.dataset.routeKey=hash;
    // A queued close event may belong to a previous book using the same dialog.
    const closed=new MutationObserver(()=>{
      if(dialog.open)return;
      closed.disconnect();
      delete dialog.dataset.routeKey;
      if(location.hash==='#'+hash)history.replaceState(history.state,'',proposal?'#works-extra':'#identity');
    });
    closed.observe(dialog,{attributes:true,attributeFilter:['open']});
  });
  return true;
}

function stepPage(direction) {
  const page = adjacentPage(direction);
  if (page) navigate(page[0], {save: true});
}
back.addEventListener('click', () => stepPage(-1));
next.addEventListener('click', () => stepPage(1));
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  if (link.hash === '#main') {
    event.preventDefault();
    chapters[active]?.querySelector('.book-ribbon')?.focus({preventScroll: true});
    return;
  }
  if (navigate(link.hash.slice(1), {save: true})) event.preventDefault();
});
function restoreRoute() {
  navigate(location.hash.slice(1) || 'map') || navigate('map');
}
window.addEventListener('popstate', restoreRoute);
window.addEventListener('hashchange', restoreRoute);

const interactive = 'input,textarea,select,button,a,video,audio,summary,[role="button"],[contenteditable],[data-reader]';
window.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
      event.target.closest(interactive) || document.querySelector('dialog[open]')) return;
  const direction = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
  if (!direction || !adjacentPage(direction)) return;
  event.preventDefault();
  stepPage(direction);
});

let swipeStart;
main.addEventListener('touchstart', event => {
  swipeStart = null;
  if (document.querySelector('dialog[open]') || event.touches.length !== 1 || event.target.closest(interactive + ',.cards,.atlas,.editorial-atlas,.exhibit-switch')) return;
  const {clientX, clientY} = event.touches[0];
  swipeStart = {clientX, clientY, time: performance.now()};
}, {passive: true});
main.addEventListener('touchcancel', () => { swipeStart = null; }, {passive: true});
main.addEventListener('touchend', event => {
  const start = swipeStart;
  swipeStart = null;
  if (!start) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - start.clientX;
  const dy = touch.clientY - start.clientY;
  if (Math.abs(dx) > 75 && Math.abs(dx) > 2 * Math.abs(dy) && performance.now() - start.time < 700) {
    stepPage(dx < 0 ? 1 : -1);
  }
}, {passive: true});

const choiceReader = document.querySelector('#book-image-reader');
const choiceOpen = document.querySelector('.book-image-open');
const choiceClose = document.querySelector('#book-image-close');
choiceOpen.addEventListener('click', () => {
  choiceReader.showModal();
  choiceClose.focus();
});
choiceClose.addEventListener('click', () => choiceReader.close());
choiceReader.addEventListener('close', () => choiceOpen.focus({preventScroll: true}));
document.addEventListener('portfolio:stage-leave', () => {
  if (choiceReader.open) choiceReader.close();
});

document.documentElement.classList.add('stage-enabled');
window.addEventListener('DOMContentLoaded', () => requestAnimationFrame(() => {
  const hash = location.hash.slice(1);
  if (!hash || !navigate(hash, {animate: false, focus: false})) {
    history.replaceState(null, '', '#map');
    navigate('map', {animate: false, focus: false});
  }
}));
