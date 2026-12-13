import { stage03, philosophyEssayHeads } from './editorial-03-data.js';
import { bookPages } from './book-data.js';
import { works as recordWorks } from './editorial-records-data.js';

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
  // V5.3 기획 관점 개편(사용자 요청 2026-12-13): 네 카드 → 고른 카드가 오른쪽 위 목차로 접히고
  // 해당 이야기가 한 페이지 전체로 펼쳐짐. 오른쪽 아래 접힌 모서리를 누르면 다시 접혀 네 카드로 복귀.
  // 기존 경로(#philosophy, #philosophy-detail-1·2, #philosophy-case-1~4)는 그대로 유지.
  const stage = make('div', 's03-paper bp-phil');
  const cards = make('div', 'bp-phil-cards');
  const strip = make('nav', 'bp-phil-strip');
  strip.setAttribute('aria-label', '네 가지 기획 관점');
  const original = scene.querySelector('.thoughts');
  const cases = [];
  stage03.philosophy.forEach((item, index) => {
    const head = philosophyEssayHeads[index];
    const no = `0${index + 1}`;
    const jump = `#philosophy-case-${index + 1}`;
    const card = link('', jump, 'bp-phil-card');
    card.setAttribute('aria-label', `${no} ${item.title} 펼치기`);
    const ribbon = make('span', 'bp-phil-ribbon');
    ribbon.append(make('b', '', no), make('span', '', item.title));
    const art = make('span', 'bp-phil-art');
    art.append(picture(item.imagePath, item.alt));
    card.append(ribbon, make('strong', 'bp-phil-headline', head.headline), make('span', 'bp-phil-lead', head.lead),
      art, make('span', 'bp-phil-open', '펼쳐 읽기'));
    cards.append(card);

    const tab = link('', jump, 'bp-phil-tab');
    tab.append(make('b', '', no), make('span', '', item.title));
    strip.append(tab);

    const detail = make('article', 'bp-phil-case');
    detail.id = jump.slice(1);
    detail.tabIndex = -1;
    detail.hidden = true;
    const side = make('div', 'bp-phil-side');
    const bigRibbon = make('span', 'bp-phil-ribbon');
    bigRibbon.append(make('b', '', no), make('span', '', item.title));
    const figure = make('figure', 'bp-phil-figure');
    figure.append(picture(item.imagePath, item.alt), make('figcaption', '', item.evidence));
    const label = make('div', 'bp-phil-label');
    label.append(bigRibbon);
    if (head.topic !== item.title) label.append(make('p', 'bp-phil-topic', head.topic));
    side.append(label, make('h3', 'bp-phil-headline', head.headline),
      make('p', 'bp-phil-box', head.lead), figure);
    const prose = make('div', 'bp-phil-prose');
    head.paragraphs.forEach((text, i) => {
      prose.append(make('p', '', text));
      if (i === 0) prose.append(make('blockquote', 'bp-phil-pull', head.pull));
    });
    const flow = make('ol', 's03-flow bp-phil-flow');
    flow.setAttribute('aria-label', '기획 흐름');
    item.flow.forEach((step, i) => {
      const node = make('li');
      const number = make('span', 's03-flow-number', `0${i + 1}`);
      number.setAttribute('aria-hidden', 'true');
      node.append(number, make('span', '', step));
      flow.append(node);
    });
    const related = make('div', 's03-actions bp-phil-actions');
    // 행선지 명시 (사용자 요청 2026-12-14): '관련 사례 보기' 대신 어디로 가는지 적는다. 링크 주소는 그대로.
    const goTo = [['관련 경험', '06 게임 경험 · MMORPG'], ['관련 대표작', 'Who Am I'], ['관련 대표작', 'FF14 : 황금의 유산'], ['관련 경험', '05 실무 경험 · 엔가든']][index];
    const go = link('', item.link);
    go.classList.add('bp-phil-go');
    go.append(make('small', '', goTo[0]), make('b', '', goTo[1]), make('i', '', '→'));
    go.setAttribute('aria-label', goTo[0] + ' ' + goTo[1] + '(으)로 이동');
    related.append(go, essayButton(index, openEssay, '자기소개서 원문'));
    prose.append(flow, related);
    const curl = link('', '#philosophy', 'bp-phil-curl');
    curl.append(make('span', '', '목록으로'));
    curl.setAttribute('aria-label', '접어서 네 가지 기획 관점으로 돌아가기');
    detail.append(side, prose, curl);
    stage.append(detail);
    cases.push(detail);
  });
  stage.prepend(strip, cards);
  original.remove();

  const header = scene.querySelector('.scene-head');
  scene.prepend(header.querySelector('.v51-titleband'));
  header.classList.add('s03-heading');
  header.querySelector('.book-original-label')?.remove();
  stage.id = 'editorial-philosophy-1';
  header.after(stage);
  scene.classList.add('editorial-ready', 's03');

  let current = 0;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  function caseFromHash() {
    const hash = location.hash.slice(1);
    const m = /^philosophy-case-([1-4])$/.exec(hash);
    if (m) return Number(m[1]);
    if (hash === 'philosophy-detail-1') return 1;
    if (hash === 'philosophy-detail-2') return 3;
    return 0;
  }
  function show(open) {
    const was = current;
    current = open;
    stage.dataset.open = String(open);
    cases.forEach((c, i) => { c.hidden = i + 1 !== open; });
    [...strip.children].forEach((t, i) => {
      if (i + 1 === open) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current');
    });
    cards.hidden = open !== 0;
    strip.hidden = open === 0;
    if (reduce.matches || was === open) return;
    if (open && !was) strip.animate([{opacity: 0}, {opacity: 1}], {duration: 360, easing: 'ease-out'});
    if (open) type(cases[open - 1]);
    else cards.animate([{opacity: 0, filter: 'blur(3px)'}, {opacity: 1, filter: 'blur(0)'}], {duration: 420, easing: 'ease-out'});
  }
  // 펼침: 제목이 타자로 쳐지듯 한 글자씩 나타나고, 나머지는 잉크가 번지듯 차례로 떠오름
  let typing = 0;
  function type(c) {
    clearInterval(typing);
    const h = c.querySelector('.bp-phil-side > .bp-phil-headline');
    const rest = [...c.querySelectorAll('.bp-phil-label, .bp-phil-box, .bp-phil-figure, .bp-phil-prose > *, .bp-phil-curl')];
    rest.forEach((n, i) => n.animate([{opacity: 0, transform: 'translateY(6px)', filter: 'blur(2px)'}, {opacity: 1, transform: 'none', filter: 'blur(0)'}],
      {duration: 480, delay: 120 + i * 70, easing: 'ease-out', fill: 'backwards'}));
    if (!h) return;
    const full = h.dataset.full || (h.dataset.full = h.textContent);
    h.setAttribute('aria-label', full);
    h.classList.add('bp-typing');
    let n = 0;
    h.textContent = '';
    typing = setInterval(() => {
      n += 1;
      h.textContent = full.slice(0, n);
      if (n >= full.length) { clearInterval(typing); setTimeout(() => h.classList.remove('bp-typing'), 900); }
    }, Math.max(18, Math.min(42, 900 / full.length)));
  }
  let folding = false;
  // 닫힘: 접지 않고 잉크가 옅어지듯 자연스럽게 사라짐
  function foldBack() {
    if (folding || !current) return;
    const c = cases[current - 1];
    if (reduce.matches) { location.hash = '#philosophy'; return; }
    folding = true;
    clearInterval(typing);
    const anim = c.animate([
      {opacity: 1, filter: 'blur(0)', transform: 'none'},
      {opacity: 0, filter: 'blur(4px)', transform: 'translateY(-8px)'}
    ], {duration: 360, easing: 'ease-in'});
    let done = false;
    const finish = () => { if (done) return; done = true; folding = false; location.hash = '#philosophy'; };
    anim.onfinish = finish;
    setTimeout(finish, 450);
  }
  stage.addEventListener('click', event => {
    if (event.target.closest('.bp-phil-curl')) { event.preventDefault(); foldBack(); }
  });
  let wheel = 0, wheelTimer = 0;
  stage.addEventListener('wheel', event => {
    if (!current || !event.target.closest('.bp-phil-case')) return;
    const box = scene.closest('#main') || document.scrollingElement;
    const atEnd = Math.ceil(box.scrollTop + box.clientHeight) >= box.scrollHeight - 2
      && Math.ceil(scene.scrollTop + scene.clientHeight) >= scene.scrollHeight - 2;
    if (event.deltaY <= 0 || !atEnd) { wheel = 0; return; }
    wheel += event.deltaY;
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { wheel = 0; }, 500);
    if (wheel > 260) { wheel = 0; foldBack(); }
  }, {passive: true});
  addEventListener('keydown', event => {
    if (event.key === 'Escape' && current && !document.querySelector('dialog[open]')) foldBack();
  });
  show(caseFromHash());
  document.addEventListener('portfolio:editorial-spread', event => {
    if (event.detail.chapter === scene.id) show(caseFromHash());
  });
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
  // 버튼 통합(2026-12-14): '근거 선택 · 사례 보기 · 전시 보기'를 행 선택 + '작품 보기' 하나로
  const proofLink = link('작품 보기', stage03.works[0].link);
  stamp.append(make('small', '', '핵심 기획 사례'), selectedName);
  // V53 책 연출 시범: PC 차례 펼침면의 우면 삽화. 900px 이하에서는 CSS로 숨김
  const plate = make('figure', 'bp-plate');
  const plateImage = make('img');
  plate.append(plateImage);
  const plateExhibit = link('전시 보기', stage03.works[0].link, 's03-label bp-plate-exhibit');
  // 강점 요약 (사용자 요청 2026-12-14): 각 전시의 기록 탭 제목을 그대로 가져와 한눈에 보이게
  const strengths = make('div', 'bp-strengths');
  proof.append(plate, stamp, proofCopy, proofLink, strengths);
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
      cover.setAttribute('aria-label', item.title + ' 작품 보기');
      const button = make('button', 's03-work-name', item.title);
      button.type = 'button';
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
    proofLink.href = work.link;
    const rec = recordWorks.find(entry => '#' + entry.key === work.link);
    strengths.replaceChildren();
    if (rec) {
      strengths.append(make('strong', 'bp-strengths-head', rec.memo));
      const list = make('ol', 'bp-strengths-list');
      rec.tabs.forEach(tab => {
        const item = make('li');
        const a = link('', '#' + tab.slug, 'bp-strength-link');
        a.append(make('b', '', tab.label), make('span', '', tab.claim));
        item.append(a);
        list.append(item);
      });
      strengths.append(list);
    }
    proofLink.setAttribute('aria-label', work.title + ' 작품 보기');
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
  // V5.3 (사용자 요청 2026-12-14): 추가 기획 제안은 탭이 아니라 대표작 아래 '펼치기' 영역으로.
  // 추가 기획안의 '원안' PDF 버튼은 숨김(파일은 보존). #works-extra 경로는 펼친 상태로 이동.
  extras.querySelectorAll('[data-pdf$="-original"]').forEach(chip => chip.remove());
  const header = scene.querySelector('.scene-head');
  scene.prepend(header.querySelector('.v51-titleband'));
  header.classList.add('s03-heading');
  header.querySelector('.book-original-label')?.remove();
  main.id = 'editorial-works-1';
  extras.id = 'editorial-works-2';
  const fold = make('details', 'bp-extra-fold');
  const summary = make('summary', 'bp-extra-summary');
  summary.append(make('span', 'bp-extra-kicker', 'CONCEPT PROPOSALS'), make('strong', '', '추가 기획 제안 2편'),
    make('span', 'bp-extra-hint', '사이퍼즈 신규 캐릭터 · FF14 신규 필드'), make('span', 'bp-extra-toggle'));
  fold.append(summary, extras);
  header.after(main, fold);
  scene.classList.add('editorial-ready', 's03');
  const reveal = () => setTimeout(() => fold.scrollIntoView({behavior: 'smooth', block: 'start'}), 80);
  fold.addEventListener('toggle', () => { if (fold.open) reveal(); });
  document.addEventListener('portfolio:editorial-spread', event => {
    if (event.detail.chapter !== scene.id) return;
    if (event.detail.spread === 1) { fold.open = true; reveal(); }
  });
  if (location.hash === '#works-extra') fold.open = true;
}
