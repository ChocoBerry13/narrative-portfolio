const contentRoot = document.querySelector('main');
const contentStatus = document.querySelector('#content-status');
const accordionLabels = [
  null,
  null,
  ['Who Am I', '정보 공개 · 감정선 · 조사 반응 · 엔딩 분기'],
  ['야옹이는 못말려!', '비대칭 추격 · 전리품 · 3개 게임 모드'],
  ['왜 게임 기획자인가', '지원 동기 · 네 가지 기획 관점'],
  ['기획 철학', '플레이어 경험에 대한 관점'],
  ['시나리오 설계', '정보와 감정의 설계'],
  ['캐릭터 창작', '세계관 기반 인물 설계'],
  ['실무 경험', '실무 수행 및 협업 프로세스'],
  ['(주)엔가든 실무 프로젝트 상세', '수행 프로젝트 7종 · 실무 수행 방식'],
  ['게임 플레이 경험 및 내러티브 분석', 'TRPG · 48인 레이드 운영 · 게임 플레이 기록'],
];

function resetSourceStyles(section) {
  section.querySelectorAll('h1').forEach(heading => {
    const replacement = document.createElement('h3');
    replacement.className = heading.className;
    replacement.append(...heading.childNodes);
    heading.replaceWith(replacement);
  });
  section.querySelectorAll('[style]').forEach(node => {
    const background = node.style.backgroundImage;
    node.removeAttribute('style');
    if (background) node.style.backgroundImage = background;
  });
  section.querySelectorAll('img').forEach(image => { image.loading = 'lazy'; });
}

function makeAccordion(section, index) {
  const [title, keywords] = accordionLabels[index];
  const details = document.createElement('details');
  details.className = 'content-disclosure';
  const summary = document.createElement('summary');
  const heading = document.createElement('strong');
  const keywordsLabel = document.createElement('span');
  heading.textContent = title;
  keywordsLabel.textContent = keywords;
  summary.append(heading, keywordsLabel);
  section.classList.add('content-body');
  details.append(summary, section);
  return details;
}

function revealDestination(scroll = true) {
  const id = location.hash.slice(1);
  const target = document.getElementById(id);
  if (!target || !contentRoot.contains(target)) return;
  for (let parent = target.parentElement; parent && parent !== document.querySelector('main'); parent = parent.parentElement) {
    if (parent instanceof HTMLDetailsElement) parent.open = true;
  }
  if (scroll) target.scrollIntoView({ block: 'start', behavior: 'instant' });
}

async function loadPortfolio() {

  const embeddedSource = document.getElementById('portfolio-source');
  let source = embeddedSource?.content;
  if (!source) {
    const response = await fetch('./v1/index.html');
    if (!response.ok) throw new Error('V1 source unavailable');
    source = new DOMParser().parseFromString(await response.text(), 'text/html');
  }
  resetSourceStyles(source.querySelector('main'));
  document.querySelectorAll('[data-image]').forEach(slot => {
    const image = source.querySelectorAll(slot.dataset.image)[Number(slot.dataset.imageIndex || 0)];
    if (!image) return;
    const copy = image.cloneNode();
    copy.removeAttribute('id');
    copy.loading = slot.classList.contains('quick-portrait') ? 'eager' : 'lazy';
    if (slot.dataset.imageAlt) copy.alt = slot.dataset.imageAlt;
    slot.append(copy);
  });

  document.querySelectorAll('[data-diagram]').forEach(slot => {
    const original = source.querySelectorAll(slot.dataset.diagram)[Number(slot.dataset.diagramIndex)];
    if (!original) return;
    const copy = original.cloneNode(true);
    copy.setAttribute('role', 'img');
    copy.setAttribute('aria-label', slot.nextElementSibling.textContent);
    slot.append(copy);
  });
  fillQuickProfile(source);
  fillCompetencies(source);
  const originalBlocks = Array.from(document.querySelectorAll('[data-v1-block]'), slot => [
    slot, source.querySelector(slot.dataset.v1Block),
  ]);
  for (const [slot, block] of originalBlocks) {
    if (block) slot.append(block);
  }
  contentRoot.querySelector('.who-resource a[href="#p3"]')?.remove();
  for (const id of ['p2-who', 'p2-cats', 'p2-ff14']) source.getElementById(id)?.remove();
  const sections = [...source.querySelectorAll('main > section.page')];
  const destinations = ['about','archive','who','cats','about','about','about','about','experience','experience','play'];
  sections.forEach((section, index) => {
    if (!accordionLabels[index] || section.id === 'p3' || section.id === 'p4') return;
    const accordion = makeAccordion(section, index);
    document.querySelector('[data-details="'+destinations[index]+'"]').append(accordion);
  });
  formatArchive();
  formatResourceLinks();
  initGameLog();
  initGallery();
  revealDestination();
}

window.addEventListener('hashchange', () => revealDestination());
contentRoot.addEventListener('click', event => {
  const anchor = event.target.closest('a[href^="#p"]');
  if (anchor?.hash === location.hash) {
    event.preventDefault();
    revealDestination();
  }
});

function fillQuickProfile(source) {
  const profile = source.getElementById('p1');
  if (!profile) return;
  const entries = (listId, pairs) => {
    const list = document.getElementById(listId);
    for (const [label, text] of pairs) {
      if (!label || !text) continue;
      const term = document.createElement('dt');
      const description = document.createElement('dd');
      term.textContent = label;
      description.textContent = text;
      list.append(term, description);
    }
  };
  const groups = [...profile.querySelectorAll('.bottom11 .bottom-grid')].map(grid =>
    [...grid.querySelectorAll('.pr-item')].map(item => [
      item.querySelector('strong')?.textContent.trim(),
      item.querySelector('p')?.textContent.trim(),
    ]),
  );
  const aiTools = [...profile.querySelectorAll('.ai-tool strong')].map(item => item.textContent.trim());
  const aiUses = [...profile.querySelectorAll('.ai-skills span')].map(item => item.textContent.trim());
  entries('profile-tools', [...(groups[0] || []), ['AI 활용', [aiTools.join(' · '), aiUses.join(' · ')].filter(Boolean).join(' / ')]]);
  entries('profile-education', groups[1] || []);
  const contact = profile.querySelector('.pr-contact')?.textContent || '';
  entries('profile-personal', [
    ['생년월일', contact.match(/\d{4}\.\d{2}\.\d{2}/)?.[0]],
    ['전화', contact.match(/010-\d{4}-\d{4}/)?.[0]],
  ]);
}

function fillCompetencies(source) {
  const targets = new Map([
    ['Who Am I', '#who'],
    ['황금의 유산', '#ff14'],
    ['자모타로', '#p2-tarot'],
    ['콘셉트 봇', '#p2-bot'],
    ['야옹이는 못말려!', '#cats'],
  ]);
  const grid = document.getElementById('competency-grid');
  for (const item of source.querySelectorAll('#p2 .compet28-grid > div')) {
    const card = document.createElement('article');
    const heading = document.createElement('h3');
    heading.textContent = item.querySelector('b').textContent;
    const examples = document.createElement('ul');
    for (const label of item.querySelector('small').textContent.split('·').map(text => text.trim())) {
      const entry = document.createElement('li');
      const target = targets.get(label);
      if (target) {
        const link = document.createElement('a');
        link.href = target;
        link.textContent = label;
        entry.append(link);
      } else {
        entry.textContent = label;
      }
      examples.append(entry);
    }
    card.append(heading, examples);
    grid.append(card);
  }
}

function formatArchive() {
  const grid = document.querySelector('#archive [data-v1-block] .archive-grid');
  if (!grid) return;
  grid.classList.add('archive-display');
  for (const article of grid.querySelectorAll(':scope > article')) {
    const [image, copy, links] = article.children;
    if (!image || !copy || !links) continue;
    image.classList.add('archive-image');
    const overview = document.createElement('div');
    overview.className = 'archive-overview';
    overview.append(copy.querySelector('small'), copy.querySelector('h3'));
    const description = copy.querySelector(':scope > p:not(.skills)');
    if (description) overview.append(description);

    copy.classList.add('archive-content');
    const contentLabel = document.createElement('h4');
    contentLabel.textContent = '내용';
    const topic = copy.querySelector('.archive-label');
    topic?.remove();
    copy.prepend(contentLabel);
    article.insertBefore(overview, copy);

    const linkLabel = document.createElement('h4');
    linkLabel.className = 'archive-link-heading';
    linkLabel.textContent = '포트폴리오 연결';
    const resources = document.createElement('div');
    resources.className = 'archive-resources';
    links.replaceWith(resources);
    resources.append(linkLabel, links);
  }
}

function formatResourceLinks() {
  const selectors = [
    '.links a[href^="https:"]',
    '.content-body a[href*="drive.google.com"]',
    '.content-body a[href*="docs.google.com"]',
    '#contact a[href^="https:"]',
  ];
  for (const link of document.querySelectorAll(selectors.join(','))) {
    const originalType = link.querySelector('.doclabel28');
    const typeText = originalType?.textContent.trim();
    const title = link.textContent.trim().slice(typeText?.length || 0).trim().replace(/\s*↗$/, '');
    const domain = new URL(link.href).hostname;
    const documentHost = domain === 'drive.google.com' || domain === 'docs.google.com';
    const file = documentHost || /\.(pdf|xlsx|docx|pptx)(?:[?#]|$)/i.test(link.href);
    link.classList.add('resource-link', file ? 'resource-file' : 'resource-site');
    const icon = document.createElement('span');
    icon.className = 'resource-icon';
    icon.setAttribute('aria-hidden', 'true');
    const body = document.createElement('span');
    body.className = 'resource-text';
    const kind = document.createElement('small');
    kind.textContent = typeText || (file ? '문서' : '운영 웹사이트');
    const name = document.createElement('span');
    name.textContent = title;
    body.append(kind, name);
    const arrow = document.createElement('span');
    arrow.className = 'resource-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↗';
    link.replaceChildren(icon, body, arrow);
  }
}

function initGameLog() {
  const rows = [["파이널 판타지 XIV", "MMORPG", "802일 16시간 22분", "19264.367"], ["실크송", "메트로배니아", "104시간", "104"], ["하데스 1", "로그라이트", "48시간", "48"], ["하데스 2", "로그라이트", "36시간", "36"], ["할로우 나이트", "메트로배니아", "32시간", "32"], ["슬레이 더 프린세스", "비주얼노벨", "32시간", "32"], ["리틀 나이트메어", "퍼즐", "14시간", "14"], ["스트레이", "어드벤처", "14시간", "14"], ["Just Shapes and Beats", "리듬", "7시간", "7"], ["ABZU", "어드벤처", "7시간", "7"], ["나이트 인 더 우즈", "어드벤처", "6시간", "6"], ["레이어즈 오브 피어", "어드벤처", "6시간", "6"], ["에디스 핀치의 유산", "어드벤처", "5시간", "5"], ["앨리스 매드니스 리턴즈", "어드벤처", "5시간", "5"], ["REIGNS", "전략", "5시간", "5"], ["성세천하", "인터랙티브 무비", "4시간", "4"], ["FEZ", "퍼즐", "3시간", "3"], ["레인월드", "생존", "3시간", "3"], ["림보", "퍼즐", "3시간", "3"], ["컬트 오브 램", "로그라이트", "2시간", "2"], ["휴먼 폴 플랫", "퍼즐", "2시간", "2"], ["그리스", "퍼즐", "2시간", "2"], ["BIRD GUT", "퍼즐", "2시간", "2"], ["월드 오브 워크래프트", "MMORPG", "유년기 · 확인 불가", ""], ["라그나로크", "MMORPG", "유년기 · 확인 불가", ""], ["스타크래프트", "전략", "유년기 · 확인 불가", ""], ["리니지", "MMORPG", "유년기 · 확인 불가", ""], ["아이온", "MMORPG", "유년기 · 확인 불가", ""], ["AFK 새로운 여정", "RPG", "일 30분 · 6개월", ""], ["고양이와 스프", "시뮬레이션", "기록 상충 · 확인 필요", ""], ["뱅드림! 걸즈 밴드 파티", "리듬", "일 2시간 · 6개월", ""], ["사이터스", "리듬", "일 40분 · 2개월", ""], ["앵그리버드", "퍼즐", "일 15분 · 3개월", ""], ["컷 앤 로프", "퍼즐", "일 30분", ""], ["줌비니", "퍼즐", "유년기 · 확인 불가", ""], ["발더스 게이트", "RPG", "회당 2시간 · 3개월", ""], ["돈스타브 투게더", "생존", "회당 2시간 · 2개월", ""], ["림버스 컴퍼니", "RPG", "일 3시간 · 6개월", ""], ["스타듀밸리", "시뮬레이션", "회당 2시간 · 3개월", ""], ["워커", "피트니스", "상시 · 1년", ""]];
  const filter = contentRoot.querySelector('#genre21');
  const list = contentRoot.querySelector('#games21');
  for (const genre of ['전체', ...new Set(rows.map(row => row[1]))]) {
    filter.add(new Option(genre, genre));
  }
  function renderGames() {
    const filtered = rows.filter(row => filter.value === '전체' || row[1] === filter.value);
    list.replaceChildren(...filtered.map(row => {
      const entry = document.createElement('div');
      entry.className = 'game21';
      for (const value of row.slice(0, 3)) {
        const field = document.createElement('span');
        field.textContent = value;
        entry.append(field);
      }
      return entry;
    }));
    list.scrollTop = 0;
  }
  filter.addEventListener('change', renderGames);
  renderGames();
}

function initGallery() {
  const dialog = document.createElement('dialog');
  dialog.className = 'gallery-dialog';
  dialog.setAttribute('aria-label', '작업 이미지 확대');
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = '닫기';
  close.addEventListener('click', () => dialog.close());
  const preview = document.createElement('img');
  dialog.append(close, preview);
  contentRoot.append(dialog);
  const whoCover = contentRoot.querySelector('.who-gallery .detail-gallery > img');
  if (whoCover) {
    const figure = document.createElement('figure');
    const caption = document.createElement('figcaption');
    caption.textContent = '게임 실행 화면';
    whoCover.alt = caption.textContent;
    whoCover.replaceWith(figure);
    figure.append(whoCover, caption);
  }
  contentRoot.querySelectorAll('.case-study .detail-gallery img').forEach(image => {
    const imageButton = document.createElement('button');
    imageButton.type = 'button';
    imageButton.className = 'gallery-button';
    imageButton.setAttribute('aria-label', (image.alt || '작업 이미지') + ' 확대');
    imageButton.addEventListener('click', () => {
      preview.src = image.currentSrc || image.src;
      preview.alt = image.alt;
      dialog.showModal();
    });
    image.replaceWith(imageButton);
    imageButton.append(image);
  });
}

loadPortfolio().catch(() => {
  contentStatus.textContent = '기존 자료를 불러오지 못했습니다. 페이지를 새로고침해 주세요.';
});
