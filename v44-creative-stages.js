const {creativeStages: data} = JSON.parse(document.getElementById('v44-data').textContent);
const find = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function artwork(path) {
  const file = path.split('/').pop();
  const folder = file.startsWith('tarot-relationship-') ? 'creative-exhibit' : 'v4';
  return 'assets/' + folder + '/' + file;
}

function markSelected(buttons, active) {
  buttons.forEach((button, index) => {
    button.classList.toggle('active', index === active);
    button.setAttribute('aria-pressed', String(index === active));
  });
}

function bindChoices(buttons, render, initial = 0, fallback = () => initial) {
  let pinned = null;
  function show(index) {
    markSelected(buttons, index);
    render(index);
  }
  buttons.forEach((button, index) => {
    button.type = 'button';
    button.addEventListener('click', () => {
      pinned = index;
      show(index);
    });
    button.addEventListener('focus', () => show(index));
    button.addEventListener('blur', () => show(pinned ?? fallback()));
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') show(index);
    });
    button.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') show(pinned ?? fallback());
    });
  });
  show(initial);
}

const questions = find('#questions');
const questionButtons = data.tarot.questions.map(question => {
  const button = element('button', '', question.label);
  questions.append(button);
  return button;
});
const relationCards = [
  {title:'펜타클 10', position:'A · 바라는 것', keyword:'안정 · 지속 · 공동체',
    result:'함께 이룬 성과와 안정된 기반을 오래 유지하고 싶어 한다.', image:'tarot-relationship-1.png'},
  {title:'펜타클 4', position:'A · 관계의 문제', keyword:'보유 · 상실 불안 · 통제',
    result:'기반을 지키려는 태도가 변화 거부로 비칠 때 갈등이 생긴다.', image:'tarot-relationship-2.png'},
  {title:'세계 XXI', position:'B · 바라는 것', keyword:'완결 · 성취 · 새 단계',
    result:'현재 성과를 바탕으로 더 넓은 시장과 가능성을 탐색하려 한다.', image:'tarot-relationship-3.png'},
  {title:'여황제 III', position:'B · 관계의 문제', keyword:'돌봄 · 성장 · 헌신',
    result:'성장에 대한 기대가 상대에게 강요나 부담으로 전해질 수 있다.', image:'tarot-relationship-4.png'}
];
const switchSpread = find('#spread-switch');
let relationSpread = false;
let currentQuestion = 0;
const questionCards = [0, -1, -1, 1, 2, -1, -1];
let showQuestionCard;
function renderCard(cards, index) {
  const result = find('#card-result');
  const card = cards[index];
  if (!card) {
    result.replaceChildren(element('p', '', '현재 가상 리딩 예시에는 이 시점의 카드가 별도로 제시되지 않습니다.'));
    return;
  }
  const context = relationSpread
    ? '공통 사건: 안정된 동업 관계에서 사업을 유지할지 확장할지 결정하는 순간.'
    : '공통 설정: SF 스팀펑크 세계관 속 기술자 집단의 수장.';
  result.replaceChildren(element('div', 'keyword', card.position + ' · ' + card.keyword),
    element('h3', '', card.title), element('p', '', card.result), element('p', 'fine', context));
}
function renderSpread() {
  const row = find('#cards');
  const cards = relationSpread ? relationCards : data.tarot.cards;
  const buttons = cards.map((card, index) => {
    const button = element('button', 'tarot-card');
    button.style.setProperty('--i', index);
    const image = element('img');
    image.src = artwork(card.image);
    image.alt = card.title;
    button.append(image, element('b', '', card.position), element('small', '', card.title));
    return button;
  });
  row.replaceChildren(...buttons);
  find('#spread-title').textContent = relationSpread ? '같은 관계, 두 가지 시선' : '한 사람의 이야기를 만들기';
  switchSpread.textContent = relationSpread ? '한 사람의 이야기 읽기 ↔' : '두 인물의 관계 읽기 ↔';
  switchSpread.setAttribute('aria-pressed', String(relationSpread));
  showQuestionCard = index => {
    markSelected(buttons, index);
    renderCard(cards, index);
  };
  bindChoices(buttons, index => renderCard(cards, index), relationSpread ? 0 : questionCards[currentQuestion], () => relationSpread ? 0 : questionCards[currentQuestion]);
}
switchSpread.addEventListener('click', () => {
  relationSpread = !relationSpread;
  renderSpread();
});
renderSpread();
bindChoices(questionButtons, index => {
  currentQuestion = index;
  const {label, question} = data.tarot.questions[index];
  find('#question-note').replaceChildren(element('small', 'question-kicker', '이 시점에서 읽어내는 내용'), element('strong', '', label), element('p', '', question));
  if (!relationSpread) showQuestionCard(questionCards[index]);
});

const insights = [
  '반복 송출되는 괴물의 행동 사이에 시스템 오류와 연구원의 발언을 삽입해, 독자가 보이지 않던 관측자의 존재를 발견하게 설계했습니다.',
  '한 계정의 공통 인장을 유지하고 서로 다른 말투와 신념으로 화자를 구별합니다. 조직의 공적인 구호와 개인의 불안·피로·죄책감을 교차합니다.'
];
const accounts = all('#bot .account');
const chat = find('#chat-messages');
const next = find('#next-message');
let account = 0;
let shown = 0;
let timer;
let paused = false;
const pauseChat = find('#pause-chat');
const avatar = key => artwork(data.bot.avatars[key] || data.bot.avatars.researcher);

function renderFeed() {
  const icon = find('#bot .feed-head img');
  icon.src = avatar(account ? 'researcher' : 'griever');
  icon.alt = account ? '공통 W.C.K.D. 인장' : '그리버 인장';
  find('#bot .feed-head b').textContent = account ? '연구소 기록실' : '그리버 관측 기록';
  const posts = data.bot.scenes[account].messages.filter(message => message.avatar_key).map(message => {
    const row = element('div', 'post');
    const image = element('img');
    image.src = avatar(message.avatar_key);
    image.alt = '';
    const content = element('div');
    content.append(element('b', '', message.speaker), element('p', '', message.text), element('div', 'metrics', '♡　↻　◇　▥'));
    row.append(image, content);
    return row;
  });
  find('#feed-posts').replaceChildren(...posts);
}

function addMessage() {
  const messages = data.bot.scenes[account].messages;
  if (shown >= messages.length) return;
  const message = messages[shown++];
  if (message.kind === 'system') {
    chat.append(element('div', 'system-msg', message.text));
  } else {
    const row = element('div', 'message');
    const image = element('img');
    image.src = avatar(message.avatar_key);
    image.alt = message.speaker;
    const content = element('div');
    content.append(element('small', '', message.speaker), element('div', 'bubble', message.text));
    row.append(image, content);
    chat.append(row);
  }
  chat.scrollTop = chat.scrollHeight;
  find('#chat-count').textContent = shown + ' / ' + messages.length;
  next.textContent = shown === messages.length ? '처음부터 ↻' : '다음 기록 ▾';
}

function stopChat() {
  clearInterval(timer);
  timer = undefined;
  pauseChat.textContent = '이어 재생';
}

function continueChat() {
  const count = data.bot.scenes[account].messages.length;
  if (reduced.matches) {
    while (shown < count) addMessage();
    return;
  }
  stopChat();
  if (shown >= count) return;
  pauseChat.textContent = '일시정지';
  timer = setInterval(() => {
    addMessage();
    if (shown >= count) stopChat();
  }, 760);
}

function replay(auto = true) {
  stopChat();
  paused = !auto;
  shown = 0;
  chat.replaceChildren();
  addMessage();
  if (auto) continueChat();
}

function selectAccount(index, auto = true) {
  account = index;
  markSelected(accounts, index);
  find('#chat-title').textContent = index ? 'W.C.K.D. · 익명 기록실' : '미로 관측 채널';
  find('#bot-insight').textContent = insights[index];
  renderFeed();
  replay(auto);
}
accounts.forEach((button, index) => button.addEventListener('click', () => selectAccount(index)));
find('#replay').addEventListener('click', () => replay());
next.addEventListener('click', () => {
  stopChat();
  paused = true;
  if (shown >= data.bot.scenes[account].messages.length) replay(false);
  else addMessage();
});
pauseChat.addEventListener('click', () => {
  paused = !!timer;
  if (paused) stopChat();
  else continueChat();
});
document.addEventListener('portfolio:stage-enter', event => {
  if (event.detail === 'bot' && !paused && !document.querySelector('#bot.bound')) continueChat();
});
document.addEventListener('portfolio:stage-leave', event => {
  if (event.detail === 'bot') stopChat();
});
selectAccount(0, false);
paused = false;

const characters = data.creative.characters;
const castButtons = characters.map((character, index) => {
  const button = element('button', 'cast-person');
  button.style.setProperty('--i', index);
  const image = element('img');
  const filename = character.image.split('/').pop().replace(/\.png$/, '.webp');
  image.src = 'assets/story-cast/' + filename;
  image.alt = character.name;
  button.append(image, element('span', 'tag', character.tag), element('b', '', character.name));
  cast.append(button);
  return button;
});
bindChoices(castButtons, index => {
  const character = characters[index];
  const relationship = find('#story .relationship');
  relationship.dataset.person = index;
  const related = index < 2;
  all('#story [data-case]').forEach(button => button.classList.toggle('person-related', related));
  const names = data.creative.relationship_edges.filter(edge => edge.people.includes(character.name));
  const notes = names.map(edge => element('p', '', edge.people + ' · ' + edge.steps.join(' → ')));
  let relations = relationship.querySelector('.refine-relationship-note');
  if (!relations) {
    relations = element('div', 'refine-relationship-note');
    relationship.append(relations);
  }
  relations.replaceChildren(...notes);
  find('#cast-note').replaceChildren(element('b', '', character.name + ' · ' + character.tag), element('p', '', index === 0 ? '캐릭터의 성장 배경, 종족, 능력에서부터 욕망과 행동 설계' : character.role));
});

const events = ['전쟁과 실종','마법 공동 조사','기억 없는 재회','동료들의 이산','신뢰의 재형성','공동 봉인','요양과 관계 합의','재결합'];
events.forEach((label, index) => {
  const milestone = element('span', '', label);
  milestone.dataset.n = String(index + 1).padStart(2, '0');
  milestone.title = data.creative.event_steps[index];
  find('#event-path').append(milestone);
});
const examples = [
  {title:'설정의 회수', text:'초기에 마련한 라다 가문의 기억과 마법 설정을 후반 공동 봉인의 조건으로 활용합니다. 두 사람의 생존에는 대가가 남고, 그 후유증이 돌봄과 관계 변화로 이어집니다.'},
  {title:'기억의 역전', text:'처음 재회에서는 아라트가 라다를 기억하지 못합니다. 봉인 후에는 라다가 기억 혼란을 겪습니다. 추궁과 돌봄이라는 다른 선택이 관계의 변화로 이어집니다.'}
];
bindChoices(all('#story [data-case]'), index => {
  const example = examples[index];
  find('#case-detail').replaceChildren(element('b', '', example.title), element('p', '', example.text));
});
