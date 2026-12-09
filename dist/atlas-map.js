const worldMap = document.querySelector('.worldmap-cover');
const mapScene = worldMap.querySelector('.worldmap-scene');
const mapRegions = worldMap.querySelector('.worldmap-regions');
const mapHeading = worldMap.querySelector('h1');
const mapMotion = matchMedia('(prefers-reduced-motion: reduce)');
let mapAnimation;
let zoomLayer;
let mapScroll = 0;

const revisedStickers = new Set(['hotel', 'dawn', 'creative', 'bot']);

function mapImage(name, className = '') {
  const image = document.createElement('img');
  const revision = revisedStickers.has(name) ? '?v=sticker-update' : '';
  image.src = 'assets/icons/' + name + '.png' + revision;
  image.alt = '';
  image.width = image.height = 512;
  image.draggable = false;
  image.className = className;
  return image;
}

const workRoutes = {
  hotel: 'project-panel-0', cats: 'project-panel-1', dawn: 'project-panel-2',
  tarot: 'creative-panel-0', bot: 'creative-panel-1', creative: 'creative-panel-2'
};
let mapSelection = '';

async function loadWorldMap() {
  try {
    const [response, iconResponse] = await Promise.all([
      fetch('data/map-data.json'), fetch('data/map-icon-bounds.json?v=sticker-update')
    ]);
    if (!response.ok) throw new Error('Map data unavailable');
    const regions = await response.json();
    const bounds = iconResponse.ok ? await iconResponse.json() : {};
    const routes = { perspective: 'philosophy', work: 'professional', games: 'player' };
    const fragment = document.createDocumentFragment();
    regions.forEach((region, index) => {
      const section = document.createElement('div');
      section.className = 'worldmap-region' + (region.icons.length > 1 ? ' is-multi' : '');
      const route = routes[region.id] ?? region.id;
      for (const coordinate of ['x', 'y', 'w', 'h', 'mx', 'my', 'mw', 'mh']) {
        section.style.setProperty('--' + coordinate, region[coordinate] + '%');
      }
      const title = document.createElement('a');
      title.href = '#' + route;
      title.className = 'worldmap-region-title';
      title.setAttribute('aria-describedby', 'map-hint-' + route);
      const number = document.createElement('span');
      number.className = 'worldmap-region-number';
      number.textContent = String(index + 1).padStart(2, '0');
      number.setAttribute('aria-hidden', 'true');
      title.append(number, region.name);
      for (const side of ['left','right']) {
        const wing = document.createElement('span');
        wing.className = 'atlas-wing ' + side;
        wing.setAttribute('aria-hidden','true');
        title.append(wing);
      }
      const icons = document.createElement('span');
      icons.className = 'worldmap-icons';
      region.icons.forEach(([name, label], i) => {
        const target = workRoutes[name];
        const sticker = document.createElement(target ? 'a' : 'span');
        sticker.className = 'worldmap-sticker';
        if (target) sticker.href = '#' + target;
        const art = document.createElement('span');
        art.className = 'worldmap-art';
        const image = mapImage(name);
        const [scale, x, y] = bounds[name] ?? [1, 0, 0];
        image.style.setProperty('--ink-scale', scale);
        image.style.setProperty('--ink-x', x + '%');
        image.style.setProperty('--ink-y', y + '%');
        image.style.setProperty('--delay', i * 75 + 'ms');
        art.append(image);
        sticker.append(art);
        if (target) {
          const text = document.createElement('span');
          text.className = 'worldmap-icon-label';
          text.textContent = label;
          sticker.append(text);
        }
        icons.append(sticker);
      });
      const hint = document.createElement('span');
      hint.className = 'worldmap-hint';
      hint.id = 'map-hint-' + route;
      hint.textContent = region.hint;
      section.append(title, icons, hint);
      fragment.append(section);
    });
    mapRegions.replaceChildren(fragment);
  } catch (error) {
    console.error(error);
    for (const link of document.querySelectorAll('#site-nav a')) {
      const fallback = link.cloneNode(true);
      fallback.className = 'worldmap-fallback-link';
      mapRegions.append(fallback);
    }
  }
}

function cancelWorldMapMotion() {
  if (!mapAnimation) return false;
  mapAnimation.onfinish = null;
  mapAnimation.cancel();
  clearWorldMapZoom();
  return true;
}

function clearWorldMapZoom() {
  mapAnimation = undefined;
  zoomLayer.remove();
  zoomLayer = undefined;
  mapScene.classList.remove('is-zooming');
}

function zoomWorldMap(id, complete) {
  cancelWorldMapMotion();
  const region = mapRegions.querySelector('a[href="#' + id + '"]');
  if (mapMotion.matches || !region) {
    complete();
    return;
  }
  const target = region.classList.contains('worldmap-region-title') ? region.parentElement : region;
  const bounds = target.getBoundingClientRect();
  const sceneBounds = mapScene.getBoundingClientRect();
  const centerX = bounds.left - sceneBounds.left + bounds.width / 2;
  const centerY = bounds.top - sceneBounds.top + bounds.height / 2;
  zoomLayer = mapScene.cloneNode(true);
  zoomLayer.classList.add('worldmap-zoom-layer');
  zoomLayer.setAttribute('aria-hidden', 'true');
  zoomLayer.inert = true;
  zoomLayer.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
  zoomLayer.style.transformOrigin = centerX + 'px ' + centerY + 'px';
  mapScene.after(zoomLayer);
  mapScene.classList.add('is-zooming');
  const viewport = mapScene.parentElement.getBoundingClientRect();
  const shiftX = (viewport.width / 2 - centerX) * .56;
  const visibleMiddle = (Math.max(viewport.top, 0) + Math.min(viewport.bottom, innerHeight)) / 2;
  const shiftY = (visibleMiddle - viewport.top - centerY) * .46;
  mapAnimation = zoomLayer.animate([
    { transform: 'none', opacity: 1, offset: 0 },
    { opacity: 1, offset: .62 },
    { transform: 'translate(' + shiftX + 'px,' + shiftY + 'px) scale(2.65)', opacity: 0, offset: 1 }
  ], { duration: 520, easing: 'cubic-bezier(.22,.70,.25,1)' });
  mapAnimation.onfinish = () => {
    clearWorldMapZoom();
    complete();
  };
}

function rememberWorldMapScroll(id) {
  mapSelection = id;
  mapScroll = window.scrollY;
}

function restoreWorldMapPosition(id, focus) {
  window.scrollTo({ top: mapScroll, behavior: 'instant' });
  if (!focus) return;
  const target = chapterForHash(mapSelection) === id ? mapSelection : id;
  const region = mapRegions.querySelector('a[href="#' + target + '"]');
  if (region) {
    const bounds = region.getBoundingClientRect();
    const headerHeight = document.querySelector('.site-header').offsetHeight;
    if (bounds.top < headerHeight || bounds.bottom > innerHeight) {
      region.scrollIntoView({ block: 'center', behavior: 'instant' });
    }
  }
  (region ?? mapHeading).focus({ preventScroll: true });
  if (!mapMotion.matches) mapScene.animate([{ opacity: .42 }, { opacity: 1 }], { duration: 210 });
}

loadWorldMap();
