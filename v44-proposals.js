import { stage03 } from './editorial-03-data.js';
const find = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => Array.from(root.querySelectorAll(selector));
const assetBase = 'assets/proposal-expansion/';
const modal = find('#proposal-dialog');
const modalBody = find('#proposal-body');
const closeButton = find('#proposal-close');
const {documentLinks} = JSON.parse(find('#v44-data').textContent);
let opener;

const loop = [
  { art: 'feedback-recovery/stage06/battle.webp', role: '마물 지식 · 라이오스', hunger: '허기 주의', g: 65, done: [], text: '적을 파악하고 전투로 미궁을 공략합니다. 원안은 하루 한 번의 전투를 필수 행동으로 설정합니다.' },
  { art: 'feedback-recovery/stage06/ingredient.webp', role: '재료 가공 · 파티', hunger: '식사 필요', g: 78, done: [0], text: '전투 결과가 식재료와 제작 재료가 됩니다. 적을 바라보는 관점이 자원으로 전환됩니다.' },
  { art: 'feedback-recovery/stage06/meal.webp', role: '요리 · 센시', hunger: '식사 완료', g: 19, done: [0,1], text: '공복을 해소하고 인물별 정신력을 회복합니다. 파티의 대화와 관계 변화도 이 행동에 연결합니다.' },
  { art: 'v46/rest-illustration.webp', role: '휴식 · 파티', hunger: '다음 날 공략 준비', g: 12, done: [0,1,2], text: '숙면은 필수 루틴입니다. 휴식에 과거 정보와 이벤트를 배치해 다음 모험의 의미를 만듭니다.' },
];
const routineButtons = all('#dungeon [data-loop]');
const checks = [['battle', '전투'], ['meal', '식사'], ['sleep', '숙면']];
let pinnedRoutine = 0;
const routineArt = find('#dungeon-art');
const systems = all('#dungeon .system-duo > div');
const storyArt = all('#dungeon .dungeon-story-art > *');
const preloadRoutineArt = () => loop.slice(1).forEach(({art}) => {
  const image = new Image();
  image.src = 'assets/' + art;
});
document.addEventListener('portfolio:stage-enter', event => {
  if (event.detail === 'dungeon') preloadRoutineArt();
});

function showRoutine(index) {
  const routine = loop[index];
  const source = 'assets/' + routine.art;
  if (routineArt.getAttribute('src') !== source) routineArt.src = source;
  systems.forEach((system, i) => system.classList.toggle('refine-related', i === 0 || index >= 2));
  storyArt.forEach((art, i) => art.classList.toggle('refine-related', index === 2 || index === 3 && i === 0));
  find('#role-hud').textContent = routine.role;
  find('#hunger').textContent = routine.hunger;
  find('#gauge').style.width = routine.g + '%';
  checks.forEach(([id, label], step) => {
    find('#check-' + id).textContent = (routine.done.includes(step) ? '✓ ' : '○ ') + label;
  });
  find('#loop-caption').textContent = routine.text;
  routineButtons.forEach((button, step) => button.setAttribute('aria-pressed', String(index === step)));
}
routineButtons.forEach((button, index) => {
  button.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') showRoutine(index);
  });
  button.addEventListener('pointerleave', () => showRoutine(pinnedRoutine));
  button.addEventListener('focus', () => showRoutine(index));
  button.addEventListener('blur', () => showRoutine(pinnedRoutine));
  button.addEventListener('click', () => {
    pinnedRoutine = index;
    showRoutine(index);
  });
});
showRoutine(pinnedRoutine);

const aiDisclosure = "직접 작성한 문서형 기획 원안을 바탕으로, 전달력을 높이기 위해 AI를 활용하여 시각 자료와 프레젠테이션 형태로 재구성했습니다.";
function docLinks(key) {
  const [[label, final], [, original]] = documentLinks[key];
  return `<div class="document-note"><a href="${final}" target="_blank" rel="noopener">${label} ↗</a>
    <a class="original-doc" href="${original}" target="_blank" rel="noopener">가공 전 원안 ↗</a>
    <div>${aiDisclosure} 추가 목업 및 상세화는 원안의 확정 구현 사양과 구분합니다.</div>
    <div>비공식 개인 기획 제안 · 실제 게임 구현 및 검증된 플레이테스트 결과 아님.</div></div>`;
}

function openDetail(title, label, content) {
  find('#proposal-title').textContent = title;
  find('#proposal-label').textContent = label;
  modalBody.innerHTML = content;
  modal.showModal();
  modal.scrollTop = 0;
  closeButton.focus();
}
closeButton.addEventListener('click', () => modal.close());
modal.addEventListener('close', () => {
  if (modal.open) return;
  modal.classList.remove('s03-proposal');
  modalBody.replaceChildren();
  opener?.focus({preventScroll:true});
  opener = null;
});
modal.addEventListener('click', event => {
  if (event.target !== modal) return;
  const bounds = modal.getBoundingClientRect();
  const {clientX, clientY} = event;
  if (clientX < bounds.left || clientX > bounds.right || clientY < bounds.top || clientY > bounds.bottom) {
    modal.close();
  }
});

function press(selector, index) {
  all(selector, modal).forEach((button, step) => button.setAttribute('aria-pressed', String(step === index)));
}
function bindSteps(selector, select) {
  all(selector, modal).forEach((button, step) => button.addEventListener('click', () => select(step)));
  select(0);
}

const janeSteps = [
  ['순간 화력 중심','피해 부담 공유','아군의 생존을 지원하는 역할을 제안. 공격 성능과 사거리를 제한해 역할을 구분합니다.'],
  ['유령 · 망각','회피 · 의존','비물질성과 온기 갈망을 외형, 내적 갈등과 짧은 사거리의 개연성으로 연결합니다.'],
  ['아군 피해','30% 분산 (원안)','희미한 포옹은 아군 피해를 분담하는 기술입니다. 회피기의 대사 “나를 그렇게 바라보지마!”로 자기방어적 성격을 표현합니다.']
];
function openJane() {
  openDetail('사이퍼즈 · 잊혀진 제인 도우', '추가 기획 제안 / 캐릭터 콘셉트',
    `<div class="detail-grid"><div><img src="assets/proposal-expansion/jane.webp" class="jane-art" alt="제인 도우 AI 보조 콘셉트 아트"><small>원안 외형 키워드 기반 AI 보조 콘셉트 아트</small>
    </div>
    <div><h3>필요한 역할에서 인물을 만들다.</h3>
    <p>2026년 4월 작성 당시의 전투 역할 분석을 바탕으로 피해 흡수·분산형 근거리 서포터를 제안했습니다.</p>
    <div class="step-tabs"><button type="button" data-jane>전투의 요구</button>
    <button type="button" data-jane>콘셉트</button>
    <button type="button" data-jane>스킬·대사</button>
    </div>
    <div class="mini-diagram" id="jane-diagram"></div>
    <div class="reveal-note" id="jane-note"></div>
    <small>예상 경험 및 설계 제안이며 테스트 검증 결과 아님.</small>
    </div>
    </div>${docLinks('jane')}`);
  const diagram = find('#jane-diagram');
  bindSteps('[data-jane]', index => {
    press('[data-jane]', index);
    const [cause, result, note] = janeSteps[index];
    const start = document.createElement('span');
    const end = document.createElement('strong');
    start.textContent = cause;
    end.textContent = result;
    diagram.replaceChildren(start, ' → ', end);
    find('#jane-note').textContent = note;
  });
}

const fieldSteps = [
  '열대 섬 주변 바다가 얼어붙어 거대한 빙하 생활권이 형성됩니다. 기존 육지는 희소한 경작·채집 자원이 됩니다.',
  '빙하 위의 거주지와 수렵 중심 생활, 얼음 크리스탈 마도문명을 설정합니다. 대지는 농경과 생태 보존에 사용합니다.',
  '희소한 대지를 신성한 장소로 여기는 가치관을 도출합니다. 외부인은 경계하지만 능력을 증명하면 받아들입니다.',
  '수렵과 채집으로 적응하고, 도시 진입 자격을 얻어 성역을 탐사합니다. 익숙한 지형의 정체를 발견하도록 경험을 확장합니다.'
];
const fieldHubs = [
  ['ice-camp.webp', '수렵가의 터전', '수렵과 채집으로 환경에 적응합니다.'],
  ['ice-city.webp', '극지의 도시', '능력을 증명해 도시 진입 자격을 얻습니다.'],
  ['ice-sanctuary.webp', '생명의 거처', '성역을 탐사하며 익숙한 지형의 정체를 발견합니다.'],
];
function openField() {
  openDetail('FINAL FANTASY XIV · 신규 필드 및 퀘스트', '추가 기획 제안 / 세계관·공간 확장',
    `<div class="detail-grid"><div><div class="compare" id="compare"><img src="assets/proposal-expansion/tropical.webp" alt="기존 열대 지역 개념 삽화"><img class="ice" src="assets/proposal-expansion/frozen.webp" alt="얼음 재해 이후 개념 삽화"><img class="field-hub-art" alt="" hidden></div>
    <div class="compare-label"><span>열대 지역</span><span>얼음 재해 이후</span></div>
    <input class="range" aria-label="환경 대비 슬라이더" type="range" min="0" max="100" value="50" id="compare-range"><small>가공본의 환경 대비 삽화 · 실제 게임 화면 아님</small>
    </div>
    <div><h3>익숙하지만 낯선 장소.</h3>
    <p>기존 사베네어 섬의 지형적 뿌리를 유지하면서 환경과 문화를 바꾸고, 새로운 탐색 경험을 설계했습니다.</p>
    <div class="process-row"><button type="button" data-field>환경</button>
    <button type="button" data-field>생활</button>
    <button type="button" data-field>문화</button>
    <button type="button" data-field>경험</button>
    </div>
    <div class="reveal-note" id="field-note"></div>
    <div class="field-hubs" aria-label="세 거점의 탐색 경험"><button type="button" data-hub="0" aria-pressed="false"><b>수렵가의 터전</b><small>환경 적응</small>
    </button>
    <i aria-hidden="true">→</i><button type="button" data-hub="1" aria-pressed="false"><b>극지의 도시</b><small>능력 증명</small>
    </button>
    <i aria-hidden="true">→</i><button type="button" data-hub="2" aria-pressed="false"><b>생명의 거처</b><small>세계 발견</small>
    </button>
    </div>
    <p><b>배척 → 적응 → 증명 → 포용 → 발견</b></p>
    <small>8.0 초반을 가정한 비공식 창작 설정. 공식 확장팩 내용이 아님.</small>
    </div>
    </div>${docLinks('field')}`);
  const hubArt = find('.field-hub-art');
  const note = find('#field-note');
  const comparison = find('#compare');

  function fieldStep(index) {
    hubArt.hidden = true;
    press('[data-hub]', -1);
    press('[data-field]', index);
    note.textContent = fieldSteps[index];
  }
  find('#compare-range').addEventListener('input', event => {
    if (!hubArt.hidden) fieldStep(0);
    comparison.style.setProperty('--cut', event.target.value + '%');
  });
  bindSteps('[data-field]', fieldStep);
  all('[data-hub]', modal).forEach((button, index) => button.addEventListener('click', () => {
    const [image, label, annotation] = fieldHubs[index];
    press('[data-field]', -1);
    press('[data-hub]', index);
    hubArt.src = assetBase + image;
    hubArt.alt = label + ' 개념 삽화';
    hubArt.hidden = false;
    note.textContent = annotation;
  }));
}

function addStage03Gallery(proposal) {
  const item = stage03.extra.find(entry => entry.id === proposal);
  const gallery = document.createElement('section');
  gallery.className = 's03-gallery';
  gallery.setAttribute('aria-label', item.title + ' 콘셉트 이미지');
  const visible = document.createElement('img');
  const choices = document.createElement('div');
  choices.className = 's03-gallery-thumbs';
  const buttons = item.gallery.map(({path}, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `콘셉트 이미지 ${index + 1}`);
    const thumb = document.createElement('img');
    thumb.src = path;
    thumb.alt = '';
    button.append(thumb);
    choices.append(button);
    button.addEventListener('click', () => select(index));
    return button;
  });
  function select(index) {
    visible.src = item.gallery[index].path;
    visible.alt = `${item.title} · 콘셉트 이미지 ${index + 1}`;
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  const caption = document.createElement('small');
  caption.textContent = item.disclosure;
  gallery.append(visible, choices, caption);
  modalBody.prepend(gallery);
  modal.classList.add('s03-proposal');
  select(0);
}

document.addEventListener('click', event => {
  const button = event.target.closest('.s03-extra-cover[data-proposal], .supp-grid [data-proposal], .folder-card [data-proposal]');
  if (!button) return;
  opener = button;
  const {proposal} = button.dataset;
  if (proposal === 'jane') openJane();
  else if (proposal === 'field') openField();
  if (proposal && button.matches('.s03-extra-cover')) addStage03Gallery(proposal);
});
