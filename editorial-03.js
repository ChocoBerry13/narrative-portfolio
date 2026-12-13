import { stage03 } from './editorial-03-data.js';
import { bookPages } from './book-data.js';

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function link(text, href, className = 's03-label') {
  const node = make('a', className, text);
  node.href = href;
  return node;
}

function picture(path, alt) {
  const image = make('img');
  image.src = path;
  image.alt = alt;
  return image;
}

function essayButton(index, openEssay, text) {
  const button = make('button', 's03-label');
  button.type = 'button';
  button.dataset.essayChapter = index;
  button.append(picture('assets/editorial-rev21/icon-scroll.svg', ''), make('span', '', text));
  button.addEventListener('click', () => openEssay(index, button));
  return button;
}

function mountSpreads(scene, labels, routes, panels, name) {
  const header = scene.querySelector('.scene-head');
  const band = header.querySelector('.v51-titleband');
  scene.prepend(band);
  header.classList.add('s03-heading');
  header.querySelector('.book-original-label')?.remove();
  const counter = make('span', 's03-page-tag');
  header.append(counter);
  const tabs = make('nav', 's03-tabs');
  tabs.setAttribute('aria-label', name);
  const controls = labels.map((label, i) => {
    const tab = link(label, routes[i], 's03-tab');
    panels[i].id = `editorial-${scene.id}-${i + 1}`;
    tab.setAttribute('aria-controls', panels[i].id);
    tabs.append(tab);
    return tab;
  });
  header.after(tabs, ...panels);
  scene.classList.add('editorial-ready', 's03');
  function show(index) {
    panels.forEach((panel, i) => {
      panel.hidden = i !== index;
      if (i === index) controls[i].setAttribute('aria-current', 'page');
      else controls[i].removeAttribute('aria-current');
    });
    counter.textContent = `${name} ${index + 1} / ${labels.length}`;
  }
  show(0);
  document.addEventListener('portfolio:editorial-spread', event => {
    if (event.detail.chapter === scene.id) show(event.detail.spread);
  });
}

export function mountPhilosophy(scene, openEssay) {
  const indexGrid = make('div', 's03-paper s03-index');
  const details = Array.from({length: 2}, () => make('div', 's03-paper s03-case-grid'));
  const original = scene.querySelector('.thoughts');
  stage03.philosophy.forEach((item, index) => {
    const ordinal = `0${index + 1} · ${item.title}`;
    const jump = `#philosophy-case-${index + 1}`;
    const card = make('article', 's03-index-card');
    const art = link('', jump, 's03-index-art');
    art.setAttribute('aria-label', item.title + ' 사례 펼치기');
    art.append(picture(item.imagePath, item.alt));
    const copy = make('div', 's03-index-copy');
    const actions = make('div', 's03-actions');
    actions.append(link('사례 펼치기', jump), essayButton(index, openEssay, '원문 읽기'));
    copy.append(make('span', 's03-region-title', ordinal), make('h3', '', item.claim),
      make('p', '', item.evidence), actions);
    card.append(art, copy);
    indexGrid.append(card);

    const detail = make('article', 's03-case');
    detail.id = jump.slice(1);
    detail.tabIndex = -1;
    const heading = make('header');
    heading.append(make('span', 's03-region-title', ordinal), make('h3', '', item.claim));
    const evidence = make('div', 's03-case-evidence');
    const figure = make('figure', 's03-case-figure');
    figure.append(picture(item.imagePath, item.alt), make('figcaption', '', item.evidence));
    const originalProcess = original.children[index].querySelector('.process-mark');
    if (originalProcess) {
      originalProcess.className = 's03-mini-process';
      figure.append(originalProcess);
    }
    const prose = make('div', 's03-case-text');
    if (item.quote) prose.append(make('blockquote', '', item.quote));
    prose.append(make('p', 's03-body', item.body));
    if (item.note) prose.append(make('p', 's03-note', item.note));
    evidence.append(figure, prose);
    const flow = make('ol', 's03-flow');
    flow.setAttribute('aria-label', '기획 흐름');
    item.flow.forEach((step, i) => {
      const node = make('li');
      const number = make('span', 's03-flow-number', `0${i + 1}`);
      number.setAttribute('aria-hidden', 'true');
      node.append(number, make('span', '', step));
      flow.append(node);
    });
    const related = make('div', 's03-actions');
    related.append(link('관련 사례 보기', item.link), essayButton(index, openEssay, '자기소개서 원문'));
    detail.append(heading, evidence, flow, related);
    details[Math.floor(index / 2)].append(detail);
  });
  original.remove();
  mountSpreads(scene, ['네 가지 기획 관점', '기획 철학 · 시나리오', '캐릭터 · 실무'],
    ['#philosophy', '#philosophy-detail-1', '#philosophy-detail-2'], [indexGrid, ...details], '기획 노트');
}

export function mountWorks(scene) {
  const originalWorks = [...scene.querySelectorAll('.work-summary')];
  const originalExtras = [...scene.querySelectorAll('.supp')];
  const groups = make('div', 's03-work-groups');
  const main = make('div', 's03-paper');
  const extras = make('div', 's03-paper s03-extra-grid');
  const proof = make('div', 's03-proof');
  proof.setAttribute('aria-live', 'polite');
  const stamp = make('div', 's03-proof-stamp');
  const selectedName = make('strong');
  const proofCopy = make('p');
  const proofLink = link('사례 보기', stage03.works[0].proofLink);
  stamp.append(make('small', '', '핵심 기획 사례'), selectedName);
  // V53 책 연출 시범: PC 차례 펼침면의 우면 삽화. 900px 이하에서는 CSS로 숨김
  const plate = make('figure', 'bp-plate');
  const plateImage = make('img');
  plate.append(plateImage);
  const plateExhibit = link('전시 보기', stage03.works[0].link, 's03-label bp-plate-exhibit');
  proof.append(plate, stamp, proofCopy, proofLink, plateExhibit);
  const coverImages = [];
  main.append(groups, proof);

  const buttons = [];
  for (const [groupIndex, [title, caption]] of [
    ['실제 팀 게임 제작', 'TEAM PROJECT'],
    ['개인 콘텐츠 기획안', 'PERSONAL DESIGN · AI 보조 콘셉트 이미지']
  ].entries()) {
    const group = make('section', `s03-work-group ${groupIndex ? 's03-personal' : 's03-team'}`);
    const heading = make('header');
    heading.append(make('h2', 's03-region-title', title), make('small', '', caption));
    const pair = make('div', 's03-work-pair');
    stage03.works.slice(groupIndex * 2, groupIndex * 2 + 2).forEach((item, localIndex) => {
      const index = groupIndex * 2 + localIndex;
      const card = make('article', 's03-work');
      const cover = originalWorks[index].querySelector('a');
      cover.className = 's03-cover';
      cover.querySelector('img').className = '';
      cover.querySelector('img').alt = item.alt;
      cover.append(make('span', '', '전시 보기'));
      const button = make('button', 's03-work-name', item.title);
      button.type = 'button';
      button.append(make('small', '', '근거 선택'));
      button.addEventListener('click', () => select(index));
      buttons.push(button);
      const meta = make('div', 's03-meta');
      meta.append(...item.meta.map(text => make('span', '', text)));
      // V53 차례 행: 점선 리더 + 쪽번호(전시 장 링크) + 팀/개인 배지. 쪽번호는 bookPages 순서 기준
      const page = bookPages.findIndex(entry => '#' + entry.id === item.link) + 1;
      const leader = make('span', 'bp-leader');
      leader.setAttribute('aria-hidden', 'true');
      const folio = link(String(page).padStart(2, '0'), item.link, 'bp-folio');
      folio.setAttribute('aria-label', item.title + ' 전시 ' + page + '쪽으로 이동');
      const kind = make('span', 'bp-kind', groupIndex ? '개인 기획' : '팀 제작');
      coverImages[index] = cover.querySelector('img');
      card.append(cover, button, leader, folio, kind,
        make('strong', 's03-role', item.role), make('p', '', item.claim), meta);
      pair.append(card);
    });
    group.append(heading, pair);
    groups.append(group);
  }
  function select(index) {
    const work = stage03.works[index];
    selectedName.textContent = work.title;
    proofCopy.textContent = work.proof;
    proofLink.href = work.proofLink;
    plateImage.src = coverImages[index].currentSrc || coverImages[index].src;
    plateImage.alt = coverImages[index].alt;
    plateExhibit.href = work.link;
    plateExhibit.setAttribute('aria-label', work.title + ' 전시 보기');
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      button.parentElement.classList.toggle('is-selected', i === index);
    });
  }
  select(0);

  stage03.extra.forEach((item, index) => {
    const card = make('article', 's03-extra');
    const cover = originalExtras[index].querySelector('button');
    cover.className = 's03-extra-cover';
    cover.querySelector('span').className = '';
    cover.querySelector('span').textContent = '콘셉트 전시';
    cover.setAttribute('aria-label', item.title + ' 콘셉트 전시');
    const docs = originalExtras[index].querySelector('.supp-actions');
    docs.className = 's03-actions';
    for (const doc of docs.children) doc.classList.add('s03-label');
    card.append(make('span', 's03-region-title', `추가 기획 제안 0${index + 1}`),
      make('h2', '', item.title), cover, make('p', '', item.claim),
      make('small', 's03-disclosure', item.disclosure), docs);
    extras.append(card);
  });
  for (const selector of ['.hub-groups', '.archive-label', '.supp-grid', '.hub-note']) {
    scene.querySelector(selector).remove();
  }
  mountSpreads(scene, ['대표작 4편', '추가 기획 제안 2편'], ['#works', '#works-extra'],
    [main, extras], '작품 전시');
}
