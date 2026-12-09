let includeReviewAssets = false;
const dataURL = new URL('./data/content.json', import.meta.url);

const projects = ['who', 'cats', 'dawn'];
const creativeWorks = ['tarot', 'bot', 'creative'];
const detailPages = {
  who: 'who-am-i', cats: 'cats', dawn: 'dawntrail', tarot: 'tarot', bot: 'concept', creative: 'creative-world'
};
const sourceLabels = {
  who_plan: '시나리오 기획서', who_script: '전체 시나리오 대본', dawn: '유저 경험 분석 및 기획서',
  tarot: '타로 캐릭터 분석 PDF', bot_plan: '연재 의도 및 설정', bot_script: '실제 연재 스크립트',
  creative: '창작 캐릭터 및 스토리 PDF', creative_full: '스토리 필리버스터 별첨'
};
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
));
const localAsset = path => typeof path === 'string' && /^assets\/[\w.-]+(?:\/[\w.-]+)*(?:\?v=[\w-]+)?$/.test(path)
  && !path.split('/').some(part => part === '..' || part === '.');
const webLink = url => typeof url === 'string' && /^https:\/\/[^\s]+$/.test(url);
const text = (value, tag = 'p') => value ? `<${tag}>${escape(value)}</${tag}>` : '';
const press = (label, action, current, extra = '') =>
  `<button type="button" data-act="${action}"${current === undefined ? '' : ` aria-pressed="${current}"`} ${extra}>${escape(label)}</button>`;

function figure(path, alt, caption = '') {
  return `<figure class="v24-figure">${image(path, alt)}${text(caption, 'figcaption')}</figure>`;
}

function image(path, alt, className = '') {
  if (!localAsset(path) || (!includeReviewAssets && /^assets\/(derived|source-extract)\//.test(path))) return '';
  const loading = /assets\/(derived|source-extract)\//.test(path) ? 'eager' : 'lazy';
  return `<img src="${escape(path)}" alt="${escape(alt)}" class="${className}" decoding="async" loading="${loading}">`;
}

function list(items, className) {
  return `<ol class="${className}">${items.map(item => text(item, 'li')).join('')}</ol>`;
}

function flow(items) {
  return list(items, 'v24-flow');
}

function sourceLink(data, id) {
  const url = data.sources[id];
  return webLink(url) ? `<a class="document-button" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(sourceLabels[id])}</a>` : '';
}

function readMore(data, key) {
  const links = data[key].links.map(id => sourceLink(data, id));
  return `<div class="v24-links">${links.join('')}<a class="text-link" href="study/${detailPages[key]}.html" data-detail>사례 전문</a></div>`;
}

function sectionTabs(labels, index) {
  return `<nav class="v24-tabs" aria-label="작업물 소목차">${labels.map((item, i) =>
    press(item, 'step:' + i, undefined, i === index ? 'aria-current="step"' : '')
  ).join('')}</nav>`;
}

function stepFooter(labels, index) {
  const before = index > 0 ? press('이전 · ' + labels[index - 1], 'step:' + (index - 1)) : '';
  const after = index < labels.length - 1 ? press('다음 · ' + labels[index + 1], 'step:' + (index + 1)) : '';
  return `<div class="v24-step-footer"><span>${before}</span><span>${index + 1} / ${labels.length} · ${escape(labels[index])}</span><span>${after}</span></div>`;
}

function speech(speaker, line, context) {
  return `<div class="v24-voice"><b>${escape(speaker)}</b>${text(line)}<small>${escape(context)}</small></div>`;
}

function teamWork(o, state, key) {
  const index = state.step;
  const step = o.steps[index];
  let media = '';
  let explanation = text(step.body);
  if (step.timeline) {
    explanation += `<ol class="v24-timeline">${step.timeline.map(item =>
      `<li><strong>${escape(item.date)}</strong>${text(item.text)}</li>`
    ).join('')}</ol>`;
  } else if (step.dialogue) {
    const line = step.dialogue[state.line];
    media = `<div class="v24-who-vn" style="--scene:url('assets/who-room.jpg')">${speech(line.speaker, line.text, '실제 호텔 장면 위에 재현한 기획서 발췌')}</div>`;
    explanation += `<div class="v24-controls" aria-label="화자명 선택">${step.dialogue.map((item, i) =>
      press(item.speaker, 'line:' + i, i === state.line)
    ).join('')}</div><div class="v24-controls">${press('다음 대사', 'line:' + ((state.line + 1) % step.dialogue.length))}${press('처음부터', 'line:0')}${press('전체 대사', 'all:0', state.all)}</div>`;
    if (state.all) explanation += `<ol>${step.dialogue.map(item => text(item.speaker + ' · ' + item.text, 'li')).join('')}</ol>`;
    explanation += `<small>${escape(step.source_locator)}</small>`;
  } else if (step.lanes) {
    explanation += `<div class="v24-lanes">${step.lanes.map(lane =>
      `<div><strong>${escape(lane.actor)}</strong>${flow(lane.steps)}</div>`
    ).join('')}</div>${flow(['재채기 감지', '위치 추정', '탐색 또는 회피'])}`;
  } else if (step.modes) {
    const mode = step.modes[state.mode];
    media = figure(mode.image, mode.label + ' 실제 플레이 HUD', mode.label + ' · 실제 플레이 화면');
    explanation += `<div class="v24-controls" aria-label="모드별 HUD">${step.modes.map((item, i) =>
      press(item.label, 'mode:' + i, i === state.mode, 'data-preview="mode:' + i + '"')
    ).join('')}</div>${text(mode.desc)}`;
  } else if (key === 'who' && index === 4) {
    explanation += flow(['언제·어디서', '무엇을·어떻게', '누가·왜', '체포·묵인·판단 유보']);
  }
  if (step.image && !media) media = figure(step.image, step.headline + ' 관련 기존 포트폴리오 이미지', '기존 포트폴리오 수록 자료');
  if (key === 'who' && index === 1) explanation += '<p>개인 담당은 시나리오와 정보 배치였고, 게임 구현은 개발팀의 작업이었습니다.</p>';
  const labels = o.steps.map(item => item.label);
  return `<dl class="v24-facts"><div><dt>기간</dt><dd>${escape(o.period)}</dd></div><div><dt>팀</dt><dd>${escape(o.team)}</dd></div><div><dt>담당</dt><dd>${escape(o.role)}</dd></div></dl>
    ${sectionTabs(labels, index)}<div class="v24-local ${step.modes ? 'v24-mode-local' : ''} ${media ? 'v24-split' : ''}">${media}<section class="v24-box"><h4>${escape(step.headline)}</h4>${explanation}</section></div>${stepFooter(labels, index)}`;
}

const dawnSteps = ['캐릭터 연출', '유저 경험 분석', '연계 퀘스트', '캐릭터 설계'];

function dawnSpeech(character, index) {
  const line = character.lines[index] || character.lines[0];
  return speech(character.name + ' · ' + line.scene, line.text, '원문 대사 발췌 · ' + line.source);
}

function dawnWork(o, state) {
  const character = o.characters[state.character];
  let body;
  if (state.step === 0) {
    body = `<div class="v24-split v24-dawn">
      <div><div class="v24-dawn-stage" style="--scene:url('${localAsset(o.background) ? escape(o.background) : ''}')">
        <div class="v24-cast">${o.characters.map((person, i) => {
          const path = state.costume[i] ? person.alternate : person.image;
          return `<button type="button" class="v24-standing" data-act="character:${i}" data-preview="character:${i}" aria-pressed="${i === state.character}">
            ${image(path, person.name + ' 외형 시안')}${text(person.name, 'strong')}</button>`;
        }).join('')}</div><div data-dawn-voice aria-live="polite">${dawnSpeech(character, state.line)}</div>
      </div><div class="v24-controls">${press('다음 대사', 'line:' + ((state.line + 1) % character.lines.length), undefined, character.lines.length === 1 ? 'disabled' : '')}${press('외형 바꾸기 · ' + character.name, 'costume:' + state.character, state.costume[state.character] || false)}${press('연출 처음으로', 'dawn-reset:0')}</div>
      <p class="v24-credit">기획서의 GPT 생성 외형 예시를 분리·투명화한 연출입니다.</p></div>
      <section class="v24-box"><h4>등장인물</h4><ul class="v24-roles">${o.characters.map(item => `<li><b>${escape(item.name)}</b> · ${escape(item.role)}<small>${escape(item.function)}</small></li>`).join('')}</ul>
      <h4>${escape(o.quest_prompt)}</h4><div class="v24-controls quest-choices">${o.choices.map((choice, i) => press(choice, 'step:' + (i + 1))).join('')}</div></section></div>`;
  } else if (state.step === 1) {
    body = `<div class="v24-box"><h4>문제로 느낀 지점과 보완 범위</h4><dl class="v24-compare">${o.analysis.map(item => `<div><dt>${escape(item.issue)}</dt><dd>${escape(item.scope)}</dd></div>`).join('')}</dl></div>`;
  } else if (state.step === 2) {
    const quest = o.quest[state.quest];
    body = `<div class="v24-quests">${o.quest.map((item, i) =>
      press(item.n + ' · ' + item.action, 'quest:' + i, i === state.quest)).join('')}</div>
      <div class="v24-box"><h4>${escape(quest.action)}</h4>
        <dl class="v24-compare"><div><dt>해금</dt><dd>${escape(quest.unlock)}</dd></div><div><dt>관계 변화</dt><dd>${escape(quest.relationship)}</dd></div><div><dt>호칭</dt><dd>${escape(quest.greeting)}</dd></div>${quest.reward ? `<div><dt>보상</dt><dd>${escape(quest.reward)}</dd></div>` : ''}</dl>
        ${flow(o.quest.map(item => item.greeting))}</div>`;
  } else {
    body = `<div class="v24-split">${o.characters.map(item => `<section class="v24-box"><h4>${escape(item.name)} · ${escape(item.role)}</h4>${text(item.function)}${text(item.trait)}${text(item.image_credit, 'small')}</section>`).join('')}</div>`;
  }
  return `${sectionTabs(dawnSteps, state.step)}<div class="v24-local">${body}</div>${stepFooter(dawnSteps, state.step)}`;
}

function tarotWork(o, state) {
  const card = o.cards[state.card];
  const question = state.question >= 0 ? o.questions[state.question] : o.questions.find(item => item.label === card.position);
  return `<div class="v24-split v24-tarot">
    <div class="v24-deck" data-deal><div class="v24-cards">${o.cards.map((item, i) =>
      `<button type="button" class="v24-card" data-act="card:${i}" aria-pressed="${i === state.card}" style="--deal:${i * 180}ms">
        <span class="v24-card-face">${image(item.image, item.title + ' 카드 원문 이미지')}</span>
        <strong>${escape(item.position)} · ${escape(item.title)}</strong></button>`
    ).join('')}</div><div class="v24-controls">${press('카드 다시 펼치기', 'deal:0')}${press('등장 건너뛰기', 'skip-deal:0')}</div></div>
    <section class="v24-box"><h4>카드에서 인물의 설정으로</h4><p data-tarot-question>${escape(question?.question)}</p>
    <strong class="v24-accent">${escape(card.keyword)}</strong>${text(card.result)}${text(o.example_label, 'small')}${flow(o.flow)}</section></div>
    <div class="v24-controls v24-questions" aria-label="일곱 가지 질문">${o.questions.map((item, i) =>
      `<button type="button" data-act="question:${i}" aria-pressed="${i === state.question || (state.question < 0 && item.label === card.position)}">
        <b>${escape(item.label)}</b><small>${escape(item.question)}</small></button>`).join('')}</div>
    <dl class="v24-facts tarot-facts">${o.stats.map(item => `<div><dt>${escape(item.value)}</dt><dd>${escape(item.label)}</dd></div>`).join('')}</dl>
    <p class="v24-credit">활동 수치는 타로 분석 원문 2.1의 기록 기준입니다.</p>`;
}

function avatar(o, item) {
  if (item.kind === 'system') return '';
  // All human speakers use the same account seal, including any future named researcher.
  const griever = item.avatar_key === 'griever';
  const path = griever ? o.avatars.griever : o.avatars.researcher;
  return `<span class="v24-avatar ${griever ? 'is-griever' : ''}" aria-hidden="true"><span>${griever ? 'G' : 'W.C.K.D.'}</span>${image(path, '')}</span>`;
}

function botMessages(o, state) {
  const scene = o.scenes[state.scene];
  return scene.messages.map((item, i) => `<li class="v24-message ${item.kind === 'system' ? 'system-message' : ''}" ${i >= state.visible ? 'hidden' : ''}>
    ${avatar(o, item)}<div><b>${escape(item.speaker)}</b>${text(item.text)}
      <small>${escape(item.origin === 'source_exact' ? item.source : '사용자 지정 대사')}</small></div></li>`).join('');
}

function botWork(o, state) {
  const scene = o.scenes[state.scene];
  return `<div class="v24-controls" aria-label="콘셉트 봇 장면">${o.scenes.map((item, i) => press(item.title, 'scene:' + i, i === state.scene)).join('')}</div>
    <div class="v24-bot v24-local">
      <aside class="v24-feed" aria-label="연출용 X 타임라인"><header>${avatar(o, {kind:'profile'})}<div><b>W.C.K.D. 관측 기록</b><small>연출용 재구성 타임라인</small></div></header>
        <ol>${scene.messages.map(item => `<li>${avatar(o,item)}<div><b>${escape(item.speaker)}</b>${text(item.text)}<span aria-label="답글, 재게시, 마음, 조회 아이콘">◌　⟳　♡　▥</span></div></li>`).join('')}</ol></aside>
      <section class="v24-chat" style="--scene:url('${localAsset(o.background) ? escape(o.background) : ''}')">
        <h4>${escape(scene.title)}</h4><ol data-bot-messages>${botMessages(o,state)}</ol>
        <div class="v24-chat-controls"><span role="status" data-bot-count>${state.visible} / ${scene.messages.length}개 대사</span>
        <div class="v24-controls">${press('다시 재생','replay:0')}${press('다음 대사','message:0')}${press('전체 대화','skip:0')}</div></div></section>
    </div>
    <p class="v24-credit">${escape(o.scene_label)}. 실제 반응 수치는 표시하지 않습니다.</p>
    <details class="v24-box"><summary>군상극의 설계와 등장인물</summary><p>같은 실험을 마주한 연구원들이 확신, 피로, 윤리적 갈등을 서로 다른 말투로 드러냅니다. 사용자 지정 익명 대사를 특정 등장인물의 실제 발화로 연결하지 않습니다.</p><ul class="v24-roles">${o.cast.map(item => `<li>${avatar(o,{kind:'profile'})}<b>${escape(item.name)}</b> · ${escape(item.role)}${text(item.stance, 'small')}</li>`).join('')}</ul></details>`;
}

function creativeWork(o, state) {
  const person = o.characters[state.person];
  return `<div class="v24-split v24-creative">
    <div class="v24-gallery">${image(o.logo, '파이널 판타지 XIV 원작 로고', 'v24-logo')}
      <div class="v24-cast">${o.characters.map((item, i) => `<button type="button" data-act="person:${i}" data-preview="person:${i}" aria-pressed="${i === state.person}">
      ${image(item.image, item.name + ' 의뢰 삽화 상반신')}<span class="v24-tag">${escape(item.tag)}</span><strong>${escape(item.name)}</strong></button>`).join('')}</div>
      <p class="v24-credit">${escape(o.image_credit)}</p></div>
    <section class="v24-box"><div data-character-summary><strong class="v24-accent">${escape(person.tag)}</strong><h4>${escape(person.name)}</h4>${text(person.role)}</div>
      <div class="v24-controls" aria-label="창작 근거">${['대표 사건','관계도','사건 흐름','그룹 원화'].map((label,i) => press(label,'creative-view:'+i,i === state.view)).join('')}</div>
      ${state.view === 0 ? o.cases.map(item => `<article class="v24-story-note"><h5>${escape(item.title)}</h5>${text(item.body)}</article>`).join('') :
        figure([null,o.relationship,o.events,o.group_image][state.view], ['','아라트·라다·파파리모의 관계도','동료 루트 사건 흐름도','세 인물의 의뢰 원화'][state.view], state.view === 3 ? o.image_credit : '창작 원문에서 발췌한 도식')}
    </section></div>`;
}

const renderers = { who: teamWork, cats: teamWork, dawn: dawnWork, tarot: tarotWork, bot: botWork, creative: creativeWork };

function freshState() {
  return { step: 0, mode: 0, line: 0, all: false, character: 0, costume: [false, false], quest: 0,
    card: 0, question: -1, scene: 0, visible: 1, person: 0, view: 0 };
}

function mount(root, data, key) {
  const o = data[key];
  const group = projects.includes(key) ? projects : creativeWorks;
  const state = freshState();
  let replay;
  let pendingPreview;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const parts = [
    `<div class="v24-case-switch" aria-label="다른 작업물">${group.map((entry, i) =>
      `<button type="button" data-open-case="${i}" aria-pressed="${entry === key}">${escape(data[entry].title)}</button>`
    ).join('')}</div>`,
    `<header class="v24-title"><p>${escape(o.type)}</p><h3>${escape(o.headline || o.title)}</h3>${text(o.summary)}</header>`,
    '<div data-v24-body></div>', readMore(data,key)
  ];
  root.classList.add('v24-case');
  root.dataset.experience = key;
  root.innerHTML = parts.join('');
  const body = root.querySelector('[data-v24-body]');

  function draw({ focus, animation, top } = {}) {
    body.innerHTML = renderers[key](o, state, key);
    if (top) {
      const stepTabs = body.querySelector('[aria-current="step"]');
      stepTabs?.focus({ preventScroll: true });
      if (stepTabs && !document.documentElement.classList.contains('pinned-portfolio')) {
        stepTabs.scrollIntoView({ block: 'nearest', behavior: 'instant' });
      }
    } else if (focus) {
      (body.querySelector(`[data-act="${focus}"]:not([disabled])`) ||
        body.querySelector('[aria-pressed="true"]'))?.focus({ preventScroll: true });
    }
    if (animation && !motion.matches) {
      const element = body.querySelector('.v24-local') || body.firstElementChild;
      element?.animate([{ opacity: .65, transform: `translateX(${animation * 8}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 240, easing: 'ease-out' });
    }
  }

  function updateMessages() {
    const list = [...body.querySelectorAll('.v24-message')];
    const { messages } = o.scenes[state.scene];
    for (const [i, item] of list.entries()) {
      const reveal = item.hidden && i < state.visible;
      item.hidden = i >= state.visible;
      if (reveal && !motion.matches && state.visible < messages.length + 1) {
        item.animate([{ opacity: .55, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }],
          { duration: 210, easing: 'ease-out' });
      }
    }
    body.querySelector('[data-bot-count]').textContent = state.visible + ' / ' + messages.length + '개 대사';
  }

  function replayScene() {
    clearInterval(replay);
    const length = o.scenes[state.scene].messages.length;
    state.visible = motion.matches ? length : 1;
    updateMessages();
    if (motion.matches) return;
    replay = setInterval(() => {
      state.visible++;
      updateMessages();
      if (state.visible >= length) clearInterval(replay);
    }, 190);
  }

  function preview(action) {
    if (action === pendingPreview) return;
    pendingPreview = action;
    const [group, position] = action?.split(':') || [];
    const index = Number(position);
    if (key === 'dawn' && state.step === 0) {
      const selected = group === 'character' ? index : state.character;
      body.querySelector('[data-dawn-voice]').innerHTML = dawnSpeech(o.characters[selected], selected === state.character ? state.line : 0);
    } else if (key === 'creative') {
      const person = o.characters[group === 'person' ? index : state.person];
      body.querySelector('[data-character-summary]').innerHTML =
        `<strong class="v24-accent">${escape(person.tag)}</strong><h4>${escape(person.name)}</h4>${text(person.role)}`;
    } else if (key === 'cats' && o.steps[state.step].modes) {
      const mode = o.steps[state.step].modes[group === 'mode' ? index : state.mode];
      const currentImage = body.querySelector('.v24-figure img');
      if (localAsset(mode.image) && currentImage && currentImage.getAttribute('src') !== mode.image) {
        currentImage.src = mode.image;
        currentImage.alt = mode.label + ' 실제 플레이 HUD';
        body.querySelector('.v24-figure figcaption').textContent = mode.label + ' · 실제 플레이 화면';
      }
      body.querySelector('.v24-local .v24-box p').textContent = mode.desc;
    }
  }

  body.addEventListener('click', event => {
    const control = event.target.closest('[data-act]');
    if (!control) return;
    const [action, position] = control.dataset.act.split(':');
    const index = Number(position);
    switch (action) {
      case 'step': {
        const direction = Math.sign(index - state.step);
        state.step = index;
        state.line = 0;
        state.all = false;
        draw({ top: true, animation: direction });
        return;
      }
      case 'character': state.character = index; state.line = 0; break;
      case 'costume': state.costume[index] = !state.costume[index]; break;
      case 'dawn-reset': Object.assign(state, freshState()); break;
      case 'line': state.line = index; break;
      case 'all': state.all = !state.all; break;
      case 'mode': state.mode = index; break;
      case 'quest': state.quest = index; break;
      case 'card': state.card = index; state.question = -1; break;
      case 'question': state.question = index; break;
      case 'person': state.person = index; break;
      case 'creative-view': state.view = index; break;
      case 'scene':
        clearInterval(replay);
        state.scene = index;
        state.visible = motion.matches ? o.scenes[index].messages.length : 1;
        break;
      case 'message':
      case 'skip': {
        clearInterval(replay);
        const length = o.scenes[state.scene].messages.length;
        state.visible = action === 'skip' ? length : Math.min(length, state.visible + 1);
        updateMessages();
        return;
      }
      case 'replay': replayScene(); return;
      case 'deal':
      case 'skip-deal': {
        const deck = body.querySelector('[data-deal]');
        deck.classList.remove('is-dealing');
        if (action === 'deal' && !motion.matches) {
          void deck.offsetWidth;
          deck.classList.add('is-dealing');
        }
        return;
      }
      default: return;
    }
    pendingPreview = undefined;
    draw({ focus: control.dataset.act });
  });

  body.addEventListener('pointerover', event => {
    if (event.pointerType === 'mouse') preview(event.target.closest('[data-preview]')?.dataset.preview);
  });
  body.addEventListener('pointerout', event => {
    const control = event.target.closest('[data-preview]');
    if (control && !control.contains(event.relatedTarget)) preview();
  });
  body.addEventListener('focusin', event => preview(event.target.closest('[data-preview]')?.dataset.preview));
  body.addEventListener('focusout', event => {
    if (event.target.closest('[data-preview]')) preview();
  });
  function onVisibility(visible) {
    if (!visible) clearInterval(replay);
    else if (key === 'tarot' && !motion.matches) {
      const deck = body.querySelector('[data-deal]');
      deck.classList.remove('is-dealing');
      void deck.offsetWidth;
      deck.classList.add('is-dealing');
    }
  }
  root.addEventListener('casevisibility', event => onVisibility(event.detail));
  if (motion.matches && key === 'bot') state.visible = o.scenes[0].messages.length;
  draw();
  if (!root.hidden) onVisibility(true);
}

document.addEventListener('error', event => {
  const target = event.target;
  if (target instanceof HTMLImageElement && target.closest('.v24-case, .v24-overview')) {
    const fallback = target.dataset.fallback;
    if (fallback) {
      delete target.dataset.fallback;
      target.src = fallback;
    } else {
      target.hidden = true;
    }
  }
}, true);

try {
  const [response, availability, slots] = await Promise.all([fetch(dataURL), fetch(new URL('./data/media-availability.json',import.meta.url)), fetch(new URL('./data/asset_slots.json',import.meta.url))]);
  includeReviewAssets = availability.ok && (await availability.json()).includeReviewAssets === true;
  if (!response.ok) throw new Error('V2.4 content data unavailable');
  const data = await response.json();
  if (slots.ok) {
    const { lab_background } = await slots.json();
    if (localAsset(lab_background?.path)) data.bot.background = lab_background.path;
  }
  for (const [group, keys] of [['project', projects], ['creative', creativeWorks]]) {
    for (const [i, key] of keys.entries()) {
      const panel = document.querySelector('#' + group + '-panel-' + i);
      if (panel && data[key]) mount(panel, data, key);
    }
  }
  const sources = document.querySelector('[data-v24-archive-sources]');
  if (sources) sources.innerHTML = Object.keys(sourceLabels).map(id => sourceLink(data,id)).join('');
  const card = document.querySelector('a[data-case][href="#creative-panel-2"] img');
  if (card && includeReviewAssets && localAsset(data.creative.group_image)) {
    card.closest('[data-overview]').classList.add('v24-overview');
    card.dataset.fallback = card.getAttribute('src');
    card.src = data.creative.group_image;
    card.alt = '창작 캐릭터 관계 도식 또는 세 인물의 그룹 일러스트';
  }
} catch (error) {
  console.error('V2.4 사례 데이터 읽기 실패', error);
}
