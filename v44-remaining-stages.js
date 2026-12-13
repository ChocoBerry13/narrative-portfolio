const {remainingStages: data} = JSON.parse(document.getElementById('v44-data').textContent);
const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reader = find('#portfolio-reader');
const readerContent = find('#reader-content');
let returnFocus;

function add(parent, tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  parent.append(node);
  return node;
}

const projects = all('#professional [data-project]');
let pinnedProject = 6;
function showProject(index) {
  const [name, role] = data.projects[index];
  find('#project-name').textContent = name;
  find('#project-role').textContent = role;
  projects.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
}
projects.forEach((button, index) => {
  button.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') showProject(index);
  });
  button.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') showProject(pinnedProject);
  });
  button.addEventListener('focus', () => showProject(index));
  button.addEventListener('blur', () => showProject(pinnedProject));
  button.addEventListener('click', () => {
    pinnedProject = index;
    showProject(index);
  });
});
showProject(pinnedProject);

function selectInGroup(selector, change = () => {}) {
  const buttons = all(selector);
  buttons.forEach(button => button.addEventListener('click', () => {
    buttons.forEach(other => {
      other.classList.toggle('active', other === button);
      other.setAttribute('aria-pressed', String(other === button));
    });
    change(button);
  }));
}
const games = all('#player [data-game]');
games.forEach((button, index) => button.addEventListener('click', () => {
  const cases = ['#dawn','#who-design','#dungeon','#who-design'];
  returnFocus = button;
  find('#reader-title').textContent = button.querySelector('b').textContent;
  readerContent.replaceChildren();
  add(readerContent, 'p', button.querySelector('.game-examples').textContent);
  add(readerContent, 'p', '관점이 연결되는 전시입니다. 직접적인 영향 관계를 주장하지 않습니다.');
  const link = add(readerContent, 'a', '관련 기획 사례 →');
  link.href = cases[index];
  link.className = 'refine-secondary';
  link.addEventListener('click', () => {
    returnFocus = null;
    reader.close();
  });
  games.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
  reader.showModal();
  find('#close-reader').focus({preventScroll:true});
}));
selectInGroup('#player [data-mmo]');
selectInGroup('#player-social [data-party]', button => {
  find('#raid-note').textContent = button.dataset.party + ' 파티 · 8명. 공대장이 여섯 파티의 전체 일정과 직업·포지션, 공략을 조율한 운영 구조.';
});
const roles = [
  '플레이어: 인물의 행동·대사·선택으로 다른 참여자와 장면을 만듭니다.',
  'GM: 참여자의 관심과 선택에 맞춰 상황과 시나리오를 즉흥 조정합니다.'
];
const roleNote = find('#role-note');
const originalRoleNote = roleNote.textContent;
const socialChoices = all('#player-social [data-role], #player-social [data-session]');
socialChoices.forEach(button => {
  button.setAttribute('aria-pressed', 'false');
  button.addEventListener('click', () => {
    const pinned = button.getAttribute('aria-pressed') !== 'true';
    socialChoices.forEach(other => {
      other.classList.toggle('active', pinned && other === button);
      other.setAttribute('aria-pressed', String(pinned && other === button));
    });
    if (!pinned) roleNote.textContent = originalRoleNote;
    else if (button.hasAttribute('data-role')) roleNote.textContent = roles[Number(button.dataset.role)];
    else {
      const [name, type, date] = data.sessions[Number(button.dataset.session)];
      roleNote.textContent = name + ' · ' + type + ' · 마지막 플레이 ' + date;
    }
  });
});

function showGameLog() {
  const filters = add(readerContent, 'div');
  filters.className = 'filters';
  const query = add(filters, 'input');
  query.placeholder = '게임명·기록 검색';
  query.setAttribute('aria-label', query.placeholder);
  const genre = add(filters, 'select');
  genre.setAttribute('aria-label', '장르 선택');
  ['전체', ...new Set(data.game_records.map(record => record[1]))].forEach(label => add(genre, 'option', label));
  const count = add(readerContent, 'p');
  count.setAttribute('aria-live','polite');
  const scroller = add(readerContent, 'div');
  scroller.className = 'game-log-scroll';
  scroller.tabIndex = 0;
  scroller.setAttribute('aria-label', '게임 플레이 기록 표');
  scroller.setAttribute('aria-label', '게임 플레이 기록 목록');
  const body = add(scroller, 'div');
  body.className = 'game-log-cards';
  function render() {
    const queryText = query.value.trim().toLowerCase();
    body.replaceChildren();
    const rows = data.game_records.filter(record =>
      (genre.value === '전체' || record[1] === genre.value) && record.join(' ').toLowerCase().includes(queryText)
    );
    count.textContent = rows.length + ' / 40건 · V1 기록 기준';
    rows.forEach(record => {
      const card = add(body, 'article');
      card.className = 'game-log-card';
      const label = add(card, 'small', record[1]); label.className = 'log-genre';
      add(card, 'h3', record[0]);
      const note = add(card, 'p', record[2]); note.className = 'log-record';
    });
    if (!rows.length) add(body, 'p', '조건에 맞는 기록이 없습니다.');
  }
  query.addEventListener('input', render);
  genre.addEventListener('change', render);
  render();
}

const readers = {
  professional: {title:'실무 경험 기록', records:[['professional','엔가든 실무와 개발 협업']]},
  trpg: {title:'TRPG · 레이드 운영 기록', records:[['trpg','TRPG 세션 기록'],['game-experience','게임 경험과 레이드 운영']]},
  log: {title:'게임 플레이 기록 40종'}
};
function openReader(type, trigger) {
  returnFocus = trigger;
  readerContent.replaceChildren();
  const section = readers[type];
  find('#reader-title').textContent = section.title;
  if (type === 'log') showGameLog();
  else section.records.forEach(([key,title]) => {
    add(readerContent, 'h3', title);
    add(readerContent, 'pre', data.source_text[key]);
  });
  reader.showModal();
  readerContent.scrollTop = 0;
  find('#close-reader').focus({preventScroll:true});
}
all('.late-stage [data-read]').forEach(button => {
  button.addEventListener('click', () => openReader(button.dataset.read, button));
});
find('#close-reader').addEventListener('click', () => reader.close());
reader.addEventListener('close', () => {
  games.forEach(button => button.setAttribute('aria-pressed', 'false'));
  returnFocus?.focus({preventScroll:true});
});
reader.addEventListener('click', event => {
  if (event.target !== reader) return;
  const rect = reader.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) reader.close();
});
