// V53 콘텐츠 상호작용 표시 (사용자 승인 2026-12-14: A+B+C, D는 대사 진행·감정선, E는 사진 형태만)
// A 손글씨 안내 표식(한 번 누르면 사라짐) · B 공통 호버/포커스(CSS) · C 바뀐 영역 잉크 표시 · D 진행 점 · E 사진 첫 흔들기
// 레이아웃 높이를 바꾸지 않도록 표식과 점은 절대 위치로 겹쳐 둔다.
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const store = {
    get: k => { try { return localStorage.getItem('bp-aff-' + k); } catch { return null; } },
    set: k => { try { localStorage.setItem('bp-aff-' + k, '1'); } catch { /* 저장 불가 시 무시 */ } }
  };
  const targets = [
    { key: 'who-emotion', box: '#who .choices[data-group="emotion"]', item: ':scope > button', hint: '사진을 눌러 장면 바꾸기', changed: '#who .record-native-who .vn-screen', photo: ':scope > button', dots: true },
    { key: 'who-vn', box: '#who .record-native-who', item: '#dialogue-next', hint: '화면을 눌러 대사 넘기기', changed: '#who .record-native-who .vn-screen', hintIn: '#dialogue-next' },
    { key: 'who-rooms', box: '#who .room-strip', item: ':scope > .room-set', hint: '폴더를 골라 보세요', changed: '#who [data-panel="clue"]:not([hidden]) .proof', photo: '.polaroid' },
    { key: 'works-list', box: '#works .s03-work-groups', item: '.s03-work-name', hint: '작품을 골라 보세요', changed: '#works .s03-proof', hintIn: '.s03-work', inside: true },
    { key: 'dawn-stage', box: '#dawn .vn.dawn-popup', item: '.standing', hint: '인물을 눌러 대사 바꾸기', changed: '#dawn [data-panel="npc"]:not([hidden]) .field-notes', inside: true },
    { key: 'dawn-road', box: '#dawn .questpath.dawn-road', item: '.questpoint', hint: '팻말을 눌러 퀘스트 보기', changed: '#dawn [data-panel="quest"]:not([hidden])' },
    { key: 'dawn-slips', box: '#dawn .diagnoses', item: '.observation-slip', hint: "쪽지를 눌러 대응 인물 찾기", hintIn: '.observation-slip', inside: true },
    { key: 'dungeon-loop', box: '#dungeon .choices[data-group="loop"]', item: ':scope > button', hint: '단계를 눌러 하루 넘기기', changed: '#dungeon [data-panel="loop"]:not([hidden])', dots: true },
    { key: 'dungeon-case', box: '#dungeon .choices[data-group="case"]', item: ':scope > button', hint: '사례를 눌러 바꿔 보기', changed: '#dungeon [data-panel="case"]:not([hidden])', dots: true },
    { key: 'phil-cards', box: '#philosophy .bp-phil-cards', item: '.bp-phil-card', hint: '카드를 눌러 펼쳐 읽기' }
  ];

  function ink(selector) {
    const node = selector && document.querySelector(selector);
    if (!node) return;
    node.classList.remove('bp-ink');
    void node.offsetWidth;
    node.classList.add('bp-ink');
    const r = node.getBoundingClientRect();
    if (r.top < 0 || r.bottom > innerHeight) node.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'nearest' });
  }

  function mount(t) {
    const box = document.querySelector(t.box);
    if (!box || box.dataset.bpAff) return;
    box.dataset.bpAff = '1';
    box.classList.add('bp-aff');
    // A. 안내 표식
    if (!store.get(t.key)) {
      const host = (t.hintIn && box.querySelector(t.hintIn)) || box;
      host.classList.add('bp-aff-host');
      const hint = document.createElement('span');
      hint.className = 'bp-hint' + (t.inside ? ' is-inside' : '');
      hint.setAttribute('aria-hidden', 'true');
      hint.textContent = t.hint;
      host.append(hint);
      box.addEventListener('click', () => { store.set(t.key); hint.classList.add('is-done'); setTimeout(() => hint.remove(), 500); }, { once: true });
    }
    // D. 진행 점
    let dots;
    if (t.dots) {
      dots = document.createElement('span');
      dots.className = 'bp-dots';
      dots.setAttribute('aria-hidden', 'true');
      box.append(dots);
    }
    const items = () => [...box.querySelectorAll(t.item)];
    const paint = () => {
      if (!dots) return;
      const list = items();
      dots.replaceChildren(...list.map(b => { const d = document.createElement('i'); if (b.getAttribute('aria-pressed') === 'true') d.className = 'on'; return d; }));
    };
    paint();
    // C. 바뀐 영역 표시
    box.addEventListener('click', event => {
      if (!items().some(i => i.contains(event.target))) return;
      setTimeout(() => { paint(); ink(t.changed); }, 30);
    });
    if (dots) new MutationObserver(paint).observe(box, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });
  }

  // E. 사진 형태만: 장면에 들어올 때 아직 안 눌러 본 묶음이면 한 번 흔들기
  function wiggle() {
    if (reduce.matches) return;
    targets.filter(t => t.photo && !store.get(t.key)).forEach(t => {
      const box = document.querySelector(t.box);
      if (!box || !box.getClientRects().length || box.closest('[hidden]')) return;
      box.querySelectorAll(t.photo).forEach((p, i) => {
        p.classList.remove('bp-wiggle');
        void p.offsetWidth;
        p.style.setProperty('--bp-wiggle-delay', (600 + i * 120) + 'ms');
        p.classList.add('bp-wiggle');
      });
    });
  }

  function run() { targets.forEach(mount); }
  const timer = setInterval(() => { run(); if (targets.every(t => document.querySelector(t.box)?.dataset.bpAff)) clearInterval(timer); }, 500);
  setTimeout(() => clearInterval(timer), 20000);
  addEventListener('hashchange', () => setTimeout(() => { run(); wiggle(); }, 350));
  setTimeout(wiggle, 1200);
})();
