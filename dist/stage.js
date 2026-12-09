const chapters = [...document.querySelectorAll('main > .screen')];
const headerBar = document.querySelector('.site-header');
const chapterLinks = [...document.querySelectorAll('#site-nav a')];
const pinnedMedia = matchMedia('(orientation: landscape) and (min-width: 901px) and (min-height: 660px) and (prefers-reduced-motion: no-preference)');
const stage = document.createElement('div');
const runway = document.createElement('div');
const dock = document.createElement('nav');
const previousChapter = document.createElement('a');
const nextChapter = document.createElement('a');
const chapterPosition = document.createElement('span');
const chapterIds = chapters.map(chapter => chapter.id);
const labels = chapterLinks.map(link => link.textContent.trim());
const markers = chapterIds.map(() => document.createElement('span'));
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
let pinnedLayout = false;
let currentChapter = -1;
let timeline = [];
let pending = false;
const initialChapter = chapterIds.indexOf(chapterForHash(location.hash.slice(1)));
let coverActive = initialChapter < 0;
let stageConfigured = false;
let lastMapRegion = '';
let activeRouteChapter = chapterIds[initialChapter];
let manualNavigation = false;

worldMap.hidden = !coverActive;
document.documentElement.classList.toggle('worldmap-open', coverActive);
let userScrolling = false;
let nativeNavigationUntil = 0;
let wheelAnimation;
let queuedDirection = 0;
let wheelTime = -Infinity;
let wheelDirection = 0;
let wheelDistance = 0;
let wheelHandled = false;
const twoDigits = value => String(value).padStart(2, '0');

stage.className = 'chapter-stage';
stage.tabIndex = -1;
runway.className = 'chapter-runway';
dock.className = 'chapter-dock';
dock.setAttribute('aria-label', '대주제 이동');
dock.append(previousChapter, chapterPosition, nextChapter);
chapterPosition.setAttribute('aria-live', 'polite');

function updateNavigation(index) {
  const activeHash = location.hash.slice(1);
  if (index === currentChapter) return;
  currentChapter = index;
  if (userScrolling) activeRouteChapter = chapterIds[index];
  for (const [i, link] of chapterLinks.entries()) {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
  if (inPortraitBook()) {
    const link = chapterLinks[index];
    const navBounds = nav.getBoundingClientRect();
    const linkBounds = link.getBoundingClientRect();
    if (linkBounds.left < navBounds.left || linkBounds.right > navBounds.right) {
      nav.scrollLeft += linkBounds.left - navBounds.left - (nav.clientWidth - linkBounds.width) / 2;
    }
  }
  stage.dataset.chapter = chapterIds[index];
  chapterPosition.textContent = twoDigits(index + 1) + ' / ' + twoDigits(chapters.length);
  for (const [control, i, name] of [[previousChapter, index - 1, '이전'], [nextChapter, index + 1, '다음']]) {
    if (!labels[i]) {
      control.removeAttribute('href');
      control.setAttribute('aria-disabled', 'true');
      control.textContent = name;
    } else {
      control.href = '#' + chapterIds[i];
      control.removeAttribute('aria-disabled');
      control.textContent = name + ' · ' + labels[i];
    }
  }
  if (pinnedLayout && userScrolling && chapterForHash(activeHash) !== chapterIds[index]) {
    history.replaceState({ ...history.state, portfolioChapter: chapterIds[index] }, '', '#' + chapterIds[index]);
  }
}

function measureTimeline() {
  if (!pinnedLayout || coverActive) return;
  const available = stage.clientHeight;
  const travel = Math.min(132, Math.max(96, Math.round(available * .145)));
  let start = 0;
  timeline = chapters.map((chapter, index) => {
    const overflow = Math.max(0, chapter.offsetHeight - available);
    const point = { start, overflow, travel };
    markers[index].style.top = start + 'px';
    if (index < chapters.length - 1) start += overflow + travel;
    else start += overflow;
    return point;
  });
  const height = start + available + 'px';
  if (runway.style.height !== height) runway.style.height = height;
  queueFrame();
}

function animateChapter(chapter, direction, direct = false) {
  const content = chapter.querySelector('.wrap');
  content.getAnimations().forEach(animation => animation.cancel());
  return content.animate([
    { opacity: direct ? .65 : .35, transform: direct ? 'none' : 'translateY(' + (direction * 72) + 'px)' },
    { opacity: 1, transform: 'none' }
  ], { duration: direct ? 230 : 440, easing: 'cubic-bezier(.2,.65,.25,1)' });
}

function renderFrame(allowMotion = false, requestedChapter = -1) {
  pending = false;
  if (coverActive) return;
  if (!pinnedLayout) {
    const readingLine = Math.max(headerBar.offsetHeight + 32, innerHeight * .3);
    const index = scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2
      ? chapters.length - 1
      : Math.max(0, chapters.findLastIndex(chapter => chapter.getBoundingClientRect().top <= readingLine));
    updateNavigation(index);
    return;
  }
  if (!timeline.length) return;
  const position = Math.max(0, headerBar.offsetHeight - runway.getBoundingClientRect().top);
  const nativeNavigation = performance.now() < nativeNavigationUntil;
  const active = requestedChapter >= 0 ? requestedChapter :
    nativeNavigation || currentChapter < 0 ? Math.max(0, timeline.findLastIndex(point => point.start <= position + .5)) : currentChapter;
  const point = timeline[active];
  const offset = Math.max(0, position - point.start);
  if (requestedChapter < 0 && !nativeNavigation && (position < point.start - 1 || offset > point.overflow + 1)) {
    scrollToPosition(point.start + Math.min(point.overflow, offset));
  }
  const pan = Math.min(point.overflow, offset);
  const approach = active + 1 === chapters.length ? 0 :
    Math.min(1, Math.max(0, (offset - point.overflow) / point.travel));
  const previous = currentChapter;

  if (active !== previous && chapters[previous]?.contains(document.activeElement)) {
    stage.focus({ preventScroll: true });
  }
  chapters.forEach((chapter, index) => {
    const visible = index === active;
    chapter.classList.toggle('stage-visible', visible);
    chapter.inert = !visible;
    if (visible) chapter.style.transform = 'translateY(' + (-pan - approach * 14) + 'px)';
  });

  if (allowMotion && previous >= 0 && active !== previous) {
    animateChapter(chapters[active], Math.sign(active - previous));
  }

  updateNavigation(active);
}

function queueFrame() {
  if (!pending) {
    pending = true;
    requestAnimationFrame(() => renderFrame(true));
  }
}

function scrollToPosition(position) {
  const top = runway.getBoundingClientRect().top + scrollY - headerBar.offsetHeight + position;
  scrollTo({ top, behavior: 'instant' });
}

function stepChapter(direction) {
  const index = currentChapter + direction;
  if (!timeline[index]) return;
  const scrollPosition = timeline[index].start;
  scrollToPosition(scrollPosition);
  showCaseRoute(chapterIds[index]);
  renderFrame(false, index);
  wheelAnimation = animateChapter(chapters[index], direction);
  wheelAnimation.onfinish = () => {
    wheelAnimation = undefined;
    const next = queuedDirection;
    queuedDirection = 0;
    if (next) stepChapter(next);
  };
}

function handleStageWheel(event) {
  if (coverActive || !pinnedLayout || currentChapter < 0 || !event.cancelable || event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage.clientHeight : 1;
  const delta = event.deltaY * scale;
  const direction = Math.sign(delta);
  if (!direction) return;
  const now = performance.now();
  if (now - wheelTime > 125 || direction !== wheelDirection) {
    wheelDistance = 0;
    wheelHandled = false;
  }
  wheelTime = now;
  nativeNavigationUntil = 0;
  wheelDirection = direction;
  manualNavigation = true;
  userScrolling = true;

  const caseView = stage.querySelector('.stage-visible [data-case-view]:not([hidden])');
  if (caseView) {
    const panel = caseView.querySelector('.detail-panel:not([hidden])');
    const scroller = event.target.closest('.v24-diagram-scroll') || panel;
    if (!scroller?.contains(event.target)) {
      event.preventDefault();
      if (panel) panel.scrollTop += delta;
    }
    return;
  }
  event.preventDefault();
  if (wheelHandled) return;

  const point = timeline[currentChapter];
  const position = Math.max(0, headerBar.offsetHeight - runway.getBoundingClientRect().top);
  const offset = Math.max(0, position - point.start);
  if (!wheelAnimation && point.overflow > 1
      && (direction < 0 ? offset > 1 : offset < point.overflow - 1)) {
    const next = Math.max(0, Math.min(point.overflow, offset + delta));
    scrollToPosition(point.start + next);
    wheelHandled = next <= 1 || next >= point.overflow - 1;
    return;
  }
  wheelDistance += Math.abs(delta);
  if (wheelDistance < 22) {
    if (!wheelAnimation && !queuedDirection) {
      const content = chapters[currentChapter].querySelector('.wrap');
      if (!content.getAnimations().length) content.animate([
        { transform: 'translateY(' + (-direction * wheelDistance * .55) + 'px)' },
        { transform: 'none' }
      ], { duration: 180, easing: 'ease-out' });
    }
    return;
  }
  wheelHandled = true;
  if (!wheelAnimation) stepChapter(direction);
}

function moveTo(index, animate = false, route = '', focus = animate) {
  const chapter = chapters[index];
  if (!chapter) return;
  const direction = Math.sign(index - currentChapter) || 1;
  wheelAnimation?.cancel();
  wheelAnimation = undefined;
  queuedDirection = 0;
  wheelTime = -Infinity;
  nativeNavigationUntil = 0;
  if (pinnedLayout) {
    scrollToPosition(timeline[index].start);
  } else {
    const scene = inPortraitBook() && route && document.getElementById(route);
    (scene || chapter).scrollIntoView({
      block: 'start', behavior: animate && inPortraitBook() && !reducedMotion.matches ? 'smooth' : 'instant'
    });
  }
  renderFrame(false, index);

  if (focus) {
    const scene = route && document.getElementById(route);
    const heading = scene?.querySelector('h3') || chapter.querySelector('h1, h2') || chapter;
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }
  if (animate && pinnedLayout && !reducedMotion.matches) animateChapter(chapter, direction, true);
}

const observer = new ResizeObserver(measureTimeline);
function configureStage() {
  const initially = !stageConfigured;
  stageConfigured = true;
  if (!initially && pinnedLayout === pinnedMedia.matches) {
    measureTimeline();
    return;
  }
  const requested = chapterIds.indexOf(chapterForHash(location.hash.slice(1)));
  const retain = initially && requested >= 0 ? requested : Math.max(0, currentChapter);
  pinnedLayout = pinnedMedia.matches;
  history.scrollRestoration = pinnedLayout ? 'manual' : 'auto';
  currentChapter = -1;
  document.documentElement.classList.toggle('pinned-portfolio', pinnedLayout);
  const main = document.querySelector('main');
  if (pinnedLayout) {
    chapters.forEach((chapter, index) => {
      chapter.dataset.chapter = chapter.id;
      chapter.removeAttribute('id');
      markers[index].id = chapterIds[index];
      markers[index].className = 'chapter-marker';
      markers[index].setAttribute('aria-hidden', 'true');
      runway.append(markers[index]);
      stage.append(chapter);
      observer.observe(chapter);
    });
    stage.append(dock);
    runway.append(stage);
    main.append(runway);
    measureTimeline();
  } else {
    observer.disconnect();
    chapters.forEach((chapter, index) => {
      chapter.id = chapterIds[index];
      chapter.inert = false;
      chapter.classList.remove('stage-visible');
      chapter.style.removeProperty('transform');
      chapter.querySelector('.wrap').getAnimations().forEach(animation => animation.cancel());
      main.append(chapter);
    });
    runway.remove();
  }
  if (!coverActive) moveTo(retain, false, requested === retain ? location.hash.slice(1) : '');
}

function changeCover(visible) {
  if (visible === coverActive) return;
  coverActive = visible;
  worldMap.hidden = !visible;
  document.documentElement.classList.toggle('worldmap-open', visible);
  currentChapter = -1;
  if (!visible) measureTimeline();
}

function returnToMap({ push = false, focus = true } = {}) {
  const moving = cancelWorldMapMotion();
  if (coverActive && !moving) return;
  if (!coverActive) lastMapRegion = activeRouteChapter ?? chapterIds[currentChapter];
  wheelAnimation?.cancel();
  wheelAnimation = undefined;
  manualNavigation = true;
  userScrolling = false;
  if (push && !coverActive && location.hash !== '#map') history.pushState({}, '', '#map');
  changeCover(true);
  restoreWorldMapPosition(lastMapRegion, focus);
}

function openChapter(id, index, animate) {
  const wasMap = coverActive;
  cancelWorldMapMotion();
  changeCover(false);
  activeRouteChapter = chapterIds[index];
  showCaseRoute(id);
  moveTo(index, animate && !wasMap, id, animate || wasMap);
}

document.addEventListener('click', event => {
  const link = event.target.closest('a');
  const hash = link?.getAttribute('href');
  if (!hash?.startsWith('#') || event.defaultPrevented || event.button !== 0 ||
      event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  if (hash === '#map') {
    event.preventDefault();
    setMenu();
    returnToMap({ push: true });
    return;
  }
  const id = hash.slice(1);
  const fromMap = coverActive && mapRegions.contains(link);
  const chapterId = fromMap ? chapterForHash(id) : id;
  const index = chapterIds.indexOf(chapterId);
  if (index < 0) return;
  event.preventDefault();
  setMenu();
  manualNavigation = true;
  userScrolling = false;
  const enter = () => {
    if (location.hash !== hash) history.pushState({ portfolioChapter: chapterId }, '', hash);
    openChapter(id, index, true);
  };
  if (coverActive) {
    rememberWorldMapScroll(id);
    lastMapRegion = chapterId;
    zoomWorldMap(id, enter);
  } else enter();
});

mapRegions.addEventListener('keydown', event => {
  if (event.key !== ' ' || !event.target.matches('a')) return;
  event.preventDefault();
  if (!event.repeat) event.target.click();
});

window.addEventListener('scroll', queueFrame, { passive: true });
window.addEventListener('resize', configureStage);
pinnedMedia.addEventListener('change', configureStage);
let lastHistoryRoute = null;
function restoreChapter(id) {
  lastHistoryRoute = id;
  manualNavigation = true;
  userScrolling = false;
  const index = chapterIds.indexOf(chapterForHash(id));
  if (index < 0) returnToMap();
  else openChapter(id, index, false);
}
window.addEventListener('popstate', () => restoreChapter(location.hash.slice(1)));
window.addEventListener('hashchange', event => {
  const id = new URL(event.newURL).hash.slice(1);
  if (id !== lastHistoryRoute) restoreChapter(id);
  lastHistoryRoute = null;
});
window.addEventListener('wheel', handleStageWheel, { passive: false });
function markNativeNavigation() {
  if (coverActive) return;
  nativeNavigationUntil = performance.now() + 1100;
  manualNavigation = true;
  userScrolling = true;
}
window.addEventListener('touchmove', markNativeNavigation, { passive: true });
window.addEventListener('pointerdown', event => {
  if (event.clientX >= document.documentElement.clientWidth) markNativeNavigation();
}, { passive: true });
window.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !event.defaultPrevented && (coverActive || !event.target.closest('select, input, textarea'))) {
    if (!coverActive || mapAnimation) {
      event.preventDefault();
      returnToMap({ push: true });
    }
    return;
  }
  if (coverActive) return;
  const activeCase = pinnedLayout && stage.querySelector('.stage-visible [data-case-view]:not([hidden])');
  if (activeCase && ['PageDown', 'PageUp', 'Home', 'End'].includes(event.key)
      && !event.defaultPrevented && !event.target.closest('input, textarea, select, [contenteditable]')) {
    const panel = event.target.closest('.v24-diagram-scroll') || activeCase.querySelector('.detail-panel:not([hidden])');
    if (panel) {
      event.preventDefault();
      if (event.key === 'Home') panel.scrollTop = 0;
      else if (event.key === 'End') panel.scrollTop = panel.scrollHeight;
      else panel.scrollTop += panel.clientHeight * (event.key === 'PageDown' ? .85 : -.85);
    }
    return;
  }
  if (['PageDown', 'PageUp', 'Home', 'End', 'ArrowDown', 'ArrowUp', ' '].includes(event.key)
      && !event.defaultPrevented) {
    manualNavigation = true;
    userScrolling = true;
    if (pinnedLayout && ['PageDown', 'PageUp'].includes(event.key)
        && !event.target.closest('input, textarea, select, [contenteditable], .detail-panel')) {
      event.preventDefault();
      const direction = event.key === 'PageDown' ? 1 : -1;
      nativeNavigationUntil = 0;
      if (wheelAnimation) queuedDirection = direction;
      else stepChapter(direction);
    } else if (!event.target.closest('input, textarea, select, [contenteditable], .detail-panel')) markNativeNavigation();
  }
});
document.addEventListener('showcasechange', event => {
  if (coverActive) return;
  const { chapter, target } = event.detail;
  activeRouteChapter = chapter;
  const index = chapterIds.indexOf(chapter);
  if (index < 0) return;
  manualNavigation = true;
  userScrolling = false;
  measureTimeline();
  if (pinnedLayout) {
    scrollToPosition(timeline[index].start);
    renderFrame(false, index);
  } else {
    (inPortraitBook() ? target : chapters[index]).scrollIntoView({
      block: 'start', behavior: 'instant'
    });
  }
});
chapters.slice(0, -1).forEach((chapter, index) => {
  const next = document.createElement('a');
  next.className = 'portrait-next';
  next.href = '#' + chapterIds[index + 1];
  next.textContent = '다음 · ' + labels[index + 1];
  chapter.querySelector('.wrap').append(next);
});

if ('IntersectionObserver' in window) {
  const turned = new WeakSet();
  const portraitObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      portraitObserver.unobserve(target);
      turned.add(target);
      if (!reducedMotion.matches) target.classList.add('portrait-reveal');
    }
  }, { threshold: 0.08 });
  function observePortrait() {
    portraitObserver.disconnect();
    if (!inPortraitBook()) return;
    document.querySelectorAll('.showcase-card, .career-feature, .v24-raid-overview, .identity-profile, .bento-card')
      .forEach(element => { if (!turned.has(element)) portraitObserver.observe(element); });
  }
  portraitBook.addEventListener('change', observePortrait);
  observePortrait();
}
configureStage();
if (initialChapter >= 0) {
  window.addEventListener('load', () => requestAnimationFrame(() => {
    if (!manualNavigation) moveTo(initialChapter, false, location.hash.slice(1));
  }), { once: true });
}
