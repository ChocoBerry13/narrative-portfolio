const returnLink = document.querySelector('[data-return-home]');
try {
  const id = sessionStorage.getItem('narrative-v2:return');
  if (id && /^(identity|philosophy|works|creative|professional|player|archive)$/.test(id)) returnLink.href = 'index.html#' + id;
} catch {}

const caseSections = [
  ['who', [['who-intent','기획 의도'],['who-structure','정보 공개와 추론'],['who-scenes','실제 작업물'],['p2-who','기획서와 대본']]],
  ['cats', [['cats-roles','역할과 추격'],['cats-modes','세 가지 게임 모드'],['p2-cats','인게임 화면']]],
  ['ff14', [['ff14-design','설계 구조'],['p2-ff14','기획서']]]
];
for (const [caseId, items] of caseSections) {
  const section = document.getElementById(caseId);
  const intro = section.querySelector('.chapter-intro');
  const nav = document.createElement('nav');
  nav.className = 'case-section-nav';
  nav.setAttribute('aria-label','사례 소주제');
  const previous = document.createElement('button');
  const next = document.createElement('button');
  const links = items.map(([id,label]) => {
    const link = document.createElement('a');
    link.href = '#' + id;
    link.textContent = label;
    return link;
  });
  let current = -1;
  function sync() {
    current = items.findIndex(([id]) => location.hash === '#' + id);
    links.forEach((link,i) => {
      if (i === current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    previous.disabled = current <= 0;
    next.disabled = current === items.length - 1;
  }
  for (const [button,label,direction] of [[previous,'이전 소주제',-1],[next,'다음 소주제',1]]) {
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', () => {
      const index = current + direction;
      if (index >= 0 && index < items.length) location.hash = items[index][0];
    });
  }
  nav.append(previous,...links,next);
  const old = section.querySelector('.case-section-nav');
  if (old) old.replaceWith(nav);
  else intro.after(nav);
  addEventListener('hashchange',sync);
  sync();
}

const gallery = document.querySelector('.gallery-dialog');
let opener;
document.querySelector('main').addEventListener('click', event => {
  const button = event.target.closest('.gallery-button');
  if (button) opener = button;
});
gallery?.addEventListener('close', () => opener?.focus({preventScroll:true}));
