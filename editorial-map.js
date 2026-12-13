const map = document.getElementById('map');
const atlas = map.querySelector('.atlas');
const routes = [
  {name: '처음 방문이라면', steps: '자기소개 → 기획 관점 → 대표작', target: '#identity', tip: '어떤 기획자인지부터 작품까지 차례로 탐사합니다.'},
  {name: '작품 중심으로', steps: '대표작 → 창작 경험 → 모아보기', target: '#works', tip: '게임 제작과 개인 기획안을 먼저 펼쳐 봅니다.'},
  {name: '실무와 협업 중심으로', steps: '실무 경험 → 게임 경험', target: '#professional', tip: '기획 실무와 함께 만드는 플레이 경험을 살펴봅니다.'}
];

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

async function atlasGraphic(layout) {
  const file = new URL(`./assets/editorial-00-02/atlas-rev2-${layout}.svg`, import.meta.url);
  const response = await fetch(file);
  if (!response.ok) throw new Error(`Atlas ${layout}: ${response.status}`);
  const graphic = new DOMParser().parseFromString(await response.text(), 'image/svg+xml').documentElement;
  if (graphic.localName !== 'svg') throw new Error(`Invalid atlas ${layout}`);
  graphic.classList.add('editorial-atlas-vector', `editorial-atlas-${layout}`);
  graphic.setAttribute('aria-hidden', 'true');
  return graphic;
}

async function mountMap() {
  // Keep the operating map available if the new artwork does not load.
  const graphics = await Promise.all(['desktop', 'mobile'].map(atlasGraphic));
  const spread = element('div', 'editorial-atlas-spread');
  const art = element('div', 'editorial-atlas');
  const guide = element('aside', 'editorial-guide');
  guide.setAttribute('aria-label', '여정의 안내서');
  const heading = element('h2', '', '여정의 안내서');
  const originalHint = map.querySelector('.refine-map-preview') ?? map.querySelector('.map-sub span');
  const intro = element('p', 'editorial-guide-intro', originalHint.textContent);
  const panel = element('div', 'editorial-map-preview');
  const destinationTitle = element('strong');
  const destinationCopy = element('p');
  panel.setAttribute('aria-live', 'polite');
  panel.append(element('small', '', '선택한 목적지'), destinationTitle, destinationCopy);
  const alternatives = element('div', 'editorial-routes');
  const actions = element('div', 'editorial-guide-actions');
  const start = map.querySelector('.start');
  const quick = atlas.querySelector('.refine-quick');
  start.className = 'editorial-art editorial-start';
  start.textContent = '탐사 시작';
  actions.append(start);
  if (quick) actions.append(quick);
  guide.append(element('small', 'editorial-guide-kicker', "EXPLORER’S GUIDE"), heading, intro, panel, alternatives, actions);
  spread.append(art, guide);
  art.append(...graphics);

  const regions = [...atlas.querySelectorAll(':scope > .region')].map((region, index) => {
    const originalLabel = region.querySelector(':scope > .ribbon');
    const label = element('button', 'editorial-map-label', originalLabel.textContent.trim());
    label.type = 'button';
    const wrapper = element('div', 'editorial-atlas-region');
    wrapper.dataset.region = index;
    const items = element('div', 'editorial-stickers');
    const links = [...region.querySelectorAll('.region-icon, .landmark')];
    links.forEach((link, item) => {
      link.className = 'editorial-sticker';
      if (link.hash === '#dawn') {
        const caption = link.querySelector('span');
        if (caption) caption.textContent = 'FF14 : 황금의 유산';
        link.setAttribute('aria-label', 'FF14 : 황금의 유산 · 개인 기획안');
      }
      link.querySelector('img').src = `assets/editorial-00-02/region-${index}-${item}.webp`;
      link.querySelector('img').removeAttribute('style');
      const copy = link.getAttribute('aria-label');
      link.querySelector('.map-tip')?.remove();
      items.append(link);
      link.addEventListener('focus', () => render(index, {name: link.textContent.trim(), tip: copy}));
      link.addEventListener('blur', () => render());
      link.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') render(index, {name: link.textContent.trim(), tip: copy});
      });
      link.addEventListener('pointerleave', event => {
        if (event.pointerType === 'mouse') render();
      });
    });
    // Mobile island outline is derived from the existing mobile atlas, not a new illustration.
    const sourcePath=graphics[1].querySelector(`[data-land="${index}"] .land-hit`);
    if(sourcePath){
      const ns='http://www.w3.org/2000/svg',d=sourcePath.getAttribute('d'),coordinates=d.match(/-?\d+(?:\.\d+)?/g).map(Number);
      const xs=coordinates.filter((_,i)=>i%2===0),ys=coordinates.filter((_,i)=>i%2===1);
      const loX=Math.min(...xs)-15,loY=Math.min(...ys)-15,hiX=Math.max(...xs)+15,hiY=Math.max(...ys)+15;
      const island=document.createElementNS(ns,'svg');island.setAttribute('class','video-island');island.setAttribute('viewBox',`${loX} ${loY} ${hiX-loX} ${hiY-loY}`);island.setAttribute('preserveAspectRatio','none');island.setAttribute('aria-hidden','true');
      for(const [className,fill,stroke,width] of [['video-island-coast','none','#91a38d','7'],['video-island-face','#f2ead1','#a68a61','1.5']]){
        const path=document.createElementNS(ns,'path');path.setAttribute('d',d);path.setAttribute('class',className);path.setAttribute('fill',fill);path.setAttribute('stroke',stroke);path.setAttribute('stroke-width',width);path.setAttribute('vector-effect','non-scaling-stroke');island.append(path);
      }
      wrapper.append(island);
    }
    wrapper.append(label, items);
    art.append(wrapper);
    const choice = {name: label.textContent, target: originalLabel.getAttribute('href'), tip: links.map(link => link.textContent.trim()).join(' · ')};
    const nearAction=element('a','video-region-go','선택한 장으로 이동 →');nearAction.href=choice.target;nearAction.setAttribute('aria-label',choice.name+' 이동');wrapper.append(nearAction);
    label.addEventListener('click', () => selectRegion(index));
    label.addEventListener('focus', () => render(index));
    label.addEventListener('blur', () => render());
    label.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') render(index);
    });
    label.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') render();
    });
    return {choice, label};
  });

  let selectedRegion = null;
  let selectedRoute = 0;
  const routeButtons = routes.map((route, index) => {
    const button = element('button', 'editorial-route');
    button.type = 'button';
    const icon = element('img');
    icon.src = 'assets/editorial-00-02/route-compass.svg';
    icon.alt = '';
    const words = element('span', 'editorial-route-words');
    words.append(element('b', '', route.name), element('small', '', route.steps));
    const status = element('small', 'editorial-route-status');
    button.append(icon, words, status);
    button.addEventListener('click', () => {
      selectedRoute = index;
      selectedRegion = null;
      render();
    });
    alternatives.append(button);
    return {button, status};
  });

  function selectRegion(index) {
    selectedRegion = index;
    render();
  }
  function render(previewRegion = null, preview = null) {
    const current = selectedRegion === null ? routes[selectedRoute] : regions[selectedRegion].choice;
    const shown = preview ?? regions[previewRegion]?.choice ?? current;
    destinationTitle.textContent = shown.name;
    destinationCopy.textContent = shown.tip;
    start.href = current.target;
    start.setAttribute('aria-label', `탐사 시작 · ${current.name}`);
    for (const graphic of graphics) {
      graphic.querySelectorAll('[data-land]').forEach(land => {
        const index = Number(land.dataset.land);
        land.classList.toggle('is-hover', index === previewRegion);
        land.classList.toggle('is-selected', index === selectedRegion);
      });
      graphic.querySelectorAll('[data-route-line]').forEach(path => {
        path.classList.toggle('route-active', selectedRegion === null && Number(path.dataset.routeLine) === selectedRoute);
      });
    }
    regions.forEach(({label}, index) => label.setAttribute('aria-pressed', String(index === selectedRegion)));
    routeButtons.forEach(({button, status}, index) => {
      const selected = selectedRegion === null && selectedRoute === index;
      button.setAttribute('aria-pressed', String(selected));
      status.textContent = index === 0 ? (selected ? '추천 · 선택' : '추천') : (selected ? '선택' : '');
    });
  }

  for (const graphic of graphics) {
    graphic.querySelectorAll('[data-land] .land-hit').forEach(hit => {
      const index = Number(hit.closest('[data-land]').dataset.land);
      hit.addEventListener('click', () => selectRegion(index));
      hit.addEventListener('pointerenter', event => {
        if (event.pointerType === 'mouse') render(index);
      });
      hit.addEventListener('pointerleave', event => {
        if (event.pointerType === 'mouse') render();
      });
    });
  }
  render();
  (map.querySelector('.atlas-stage') ?? atlas).replaceWith(spread);
  map.querySelector('.map-footer')?.remove();
  originalHint.remove();
  map.classList.add('editorial-ready');
}

mountMap().catch(error => console.error('월드맵 그림을 불러오지 못했습니다.', error));
