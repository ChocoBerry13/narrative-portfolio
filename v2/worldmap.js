const worldMap = document.querySelector('.worldmap-cover');
const mapScene = worldMap.querySelector('.worldmap-scene');
const mapRegions = worldMap.querySelector('.worldmap-regions');
const mapHeading = worldMap.querySelector('h1');
const mapMotion = matchMedia('(prefers-reduced-motion: reduce)');
let mapAnimation;
let zoomLayer;
let mapScroll = 0;

function mapImage(name, className = '') {
  const image = document.createElement('img');
  image.src = 'assets/icons/' + name + '.png';
  image.alt = '';
  image.width = image.height = 512;
  image.draggable = false;
  image.className = className;
  return image;
}

async function loadWorldMap() {
  try {
    const response = await fetch('data/map-data.json');
    if (!response.ok) throw new Error('Map data unavailable');
    const regions = await response.json();
    const routes = { perspective: 'philosophy', work: 'professional', games: 'player' };
    const fragment = document.createDocumentFragment();
    regions.forEach((region, index) => {
      const link = document.createElement('a');
      link.className = 'worldmap-region' + (region.icons.length > 1 ? ' is-multi' : '');
      link.href = '#' + (routes[region.id] ?? region.id);
      for (const coordinate of ['x', 'y', 'w', 'h', 'mx', 'my', 'mw', 'mh']) {
        link.style.setProperty('--' + coordinate, region[coordinate] + '%');
      }
      const title = document.createElement('span');
      title.className = 'worldmap-region-title';
      const number = document.createElement('span');
      number.className = 'worldmap-region-number';
      number.textContent = String(index + 1);
      number.setAttribute('aria-hidden', 'true');
      title.append(number, region.name);
      const icons = document.createElement('span');
      icons.className = 'worldmap-icons';
      region.icons.forEach(([name, label], i) => {
        const sticker = document.createElement('span');
        sticker.className = 'worldmap-sticker';
        const image = mapImage(name);
        image.style.setProperty('--delay', i * 75 + 'ms');
        sticker.append(image);
        if (region.icons.length > 1) {
          const text = document.createElement('span');
          text.className = 'worldmap-icon-label';
          text.textContent = label;
          sticker.append(text);
        }
        icons.append(sticker);
      });
      const hint = document.createElement('span');
      hint.className = 'worldmap-hint';
      hint.textContent = region.hint;
      if (region.id === 'works') link.append(mapImage('castle', 'worldmap-castle'));
      link.append(title, icons, hint);
      fragment.append(link);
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
  const centerX = region.offsetLeft + region.offsetWidth / 2;
  const centerY = region.offsetTop + region.offsetHeight / 2;
  zoomLayer = mapScene.cloneNode(true);
  zoomLayer.classList.add('worldmap-zoom-layer');
  zoomLayer.setAttribute('aria-hidden', 'true');
  zoomLayer.inert = true;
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

function rememberWorldMapScroll() {
  mapScroll = window.scrollY;
}

function restoreWorldMapPosition(id, focus) {
  window.scrollTo({ top: mapScroll, behavior: 'instant' });
  if (!focus) return;
  const region = mapRegions.querySelector('a[href="#' + id + '"]');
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
