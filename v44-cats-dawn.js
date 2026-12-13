const {featured:D} = JSON.parse(document.querySelector('#v44-data').textContent);
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const esc = value => String(value).replace(/[&<>"']/g, char => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
})[char]);
const reader = $('#cd-reader');
const readerBody = $('#cd-reader-body');
let mode = 0;
let returnFocus;

function pulse(element) {
  element.classList.remove('pop');
  void element.offsetWidth;
  element.classList.add('pop');
}

function bindGroup(selector, render, initial) {
  let pinned = initial;
  let shown;
  function preview(index) {
    if (shown === index) return;
    shown = index;
    render(index);
  }
  function pin(index) {
    pinned = index;
    preview(index);
  }

  $$(selector).forEach((button, index) => {
    button.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') preview(index);
    });
    button.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') preview(pinned);
    });
    button.addEventListener('focus', () => {
      if (button.matches(':focus-visible')) preview(index);
    });
    button.addEventListener('blur', () => preview(pinned));
    button.addEventListener('click', () => pin(index));
  });
  pin(initial);
  return pin;
}
function updateSelection(selector, index) {
  $$(selector).forEach((button, i) => {
    button.classList.toggle('active', i === index);
    button.setAttribute('aria-pressed', String(i === index));
  });
}

bindGroup('[data-concept]', index => {
  const {title, body} = D.concept[index];
  const note = $('#concept-note');
  updateSelection('[data-concept]', index);
  note.innerHTML = `<strong>${esc(title)}</strong>${esc(body)}`;
  pulse(note);
}, 0);

$('#milestones').innerHTML = D.milestones.map((milestone, i) =>
  `<button type="button" data-mile="${i}"><b>${esc(milestone.label)}</b><i></i><small>${esc(milestone.text.split(/[.。]/)[0])}</small></button>`
).join('');
bindGroup('[data-mile]', index => {
  const note = $('#milestone-note');
  updateSelection('[data-mile]', index);
  note.textContent = D.milestones[index].text;
  pulse(note);
}, 2);

$('#modes').innerHTML = D.modes.map((entry, i) => `
  <button type="button" class="mode" data-mode="${i}">
    <img src="assets/cats-exhibit/${entry.key}.webp" alt="${esc(entry.name)} 시연 화면">
    <b>${esc(entry.name)}</b><small>${esc(entry.short)}</small>
  </button>`
).join('');
bindGroup('[data-mode]', index => {
  mode = index;
  const {key, name, short} = D.modes[index];
  const poster = $('#mode-poster');
  const info = $('#mode-info');
  updateSelection('[data-mode]', index);
  poster.src = `assets/cats-exhibit/${key}.webp`;
  poster.alt = name + ' 실제 시연 화면';
  info.textContent = short;
  pulse(info);
}, 0);
$('#mode-play').addEventListener('click', () => openVideo(D.modes[mode].key));

const characterControls = [...document.querySelectorAll('#dawn [data-character]')];
const observations = [...document.querySelectorAll('#dawn .dawnintro > p')];
observations.forEach((observation, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'refine-observation';
  button.append(...observation.childNodes);
  observation.append(button);
  button.addEventListener('click', () => characterControls[index].click());
});

bindGroup('[data-character]', index => {
  observations.forEach((item, i) => item.firstElementChild.setAttribute('aria-pressed', String(i === index)));
  const {name, role, body, line} = D.characters[index];
  const note = $('#character-note');
  updateSelection('[data-character]', index);
  const sticker = index === 0 ? 'chaicha-masked' : 'kala-unmasked';
  note.innerHTML = `<img src="assets/feedback-recovery/stage06/${sticker}-sticker.png" alt=""><div><b>${esc(name)}</b><span>${esc(role)}</span></div><p>${esc(body)}</p>`;
  $('#character-dialogue').innerHTML = `<b>${esc(name)}</b><span>“${esc(line)}”</span>`;
  $('#character-dialogue').dataset.side = index === 0 ? 'left' : 'right';
  pulse(note);
  pulse($('#character-dialogue'));
}, 0);

$('#questpath').innerHTML = D.quests.map((quest, i) => `
  <button type="button" class="questpoint" data-quest="${i}">
    <span class="number">0${i + 1}</span><b>${esc(quest.title)}</b>
    <small>${esc(quest.unlock)}</small><em>${esc(quest.role)}</em>
  </button>`
).join('');
bindGroup('[data-quest]', index => {
  const quest = D.quests[index];
  const portrait = $('#quest-image');
  const body = $('#quest-body');
  const storyNote = index === 2 ? ' · 원작 본편 사건을 전제로 합니다.' : '';
  updateSelection('[data-quest]', index);
  pulse($$('[data-quest]')[index]);
  portrait.src = 'assets/feedback-recovery/stage06/' + quest.image.replace(/\.png$/, '-sticker.png');
  portrait.alt = '칼라 외형 예시 · ' + quest.title;
  $('#quest-quote').textContent = '“' + quest.line + '”';
  body.innerHTML = `
    <div class="eyebrow">${esc(quest.unlock)} · ${esc(quest.unlockQuest)}</div>
    <h3>${esc(quest.action)}</h3><div class="relation">${esc(quest.role)}</div>
    <p>${esc(quest.desc)}</p>
    <div class="designflow"><b>본편 해금</b> → <b>인접 동선</b> → <b>상호작용</b> → <b>관계 변화 확인</b></div>
    <div class="quest-rewards">
      <div><img class="reward-symbol" src="assets/genre/genre-reward.svg" alt=""><b>퀘스트 보상</b><p>${esc(quest.reward)}</p></div>
      <div><img class="reward-symbol" src="assets/genre/genre-heart.svg" alt=""><b>보완되는 유저 경험</b><p>${esc(quest.experience)}</p></div>
    </div>
    <small class="caption">기획서 근거 · ${esc(quest.source)} / 유저 경험은 설계 의도${storyNote}</small>`;
  pulse(body);
}, 0);

function openRead(markup) {
  returnFocus = document.activeElement;
  readerBody.innerHTML = markup;
  reader.showModal();
  readerBody.scrollTop = 0;
  reader.querySelector('.close').focus();
}

const videos = {
  intro:'대표 시연', classic:'클래식', tag:'술래잡기',
  item:'아이템전', event:'맵 이벤트와 HUD', tutorial:'튜토리얼'
};

function openVideo(key) {
  const name = videos[key];
  openRead(`<h2 id="cd-reader-title">${name}</h2>
    <video controls playsinline preload="metadata" src="assets/cats-exhibit/${key}.mp4" aria-label="${name} 영상"></video>
    <p class="caption">최종 발표용 시연 영상 발췌 · 무음 · 원시 플레이 영상 아님.</p>`);
  readerBody.querySelector('video').play().catch(() => {});
}
document.querySelectorAll('.cd-scene [data-video]').forEach(button => {
  button.addEventListener('click', () => openVideo(button.dataset.video));
});

reader.addEventListener('close', () => {
  const video = readerBody.querySelector('video');
  if (video) {
    video.pause();
    video.removeAttribute('src');
    video.load();
  }
  readerBody.replaceChildren();
  returnFocus?.focus({preventScroll:true});
});
