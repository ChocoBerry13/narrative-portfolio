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
    ).join('')}</div><div class="v24-controls">${press('다음 대사', 'next-line:0')}${press('처음부터', 'line:0')}${press('전체 대사', 'all:0', state.all)}</div>`;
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
  if (key === 'cats' && index === 0) {
    media = `<div class="cat-stage">
      ${figure(step.image, '고양이와 수위가 등장하는 게임 소개 이미지')}
      <dl><div><dt>고양이</dt><dd>간식을 찾아 수위를 피해 이동</dd></div>
        <div><dt>수위</dt><dd>건물을 순찰하고 고양이를 발견해 추격</dd></div></dl>
    </div>`;
  }
  if (step.image && !media) media = figure(step.image, step.headline + ' 관련 기존 포트폴리오 이미지', '기존 포트폴리오 수록 자료');
  if (key === 'who' && index === 1) explanation += '<p>개인 담당은 시나리오와 정보 배치였고, 게임 구현은 개발팀의 작업이었습니다.</p>';
  const labels = o.steps.map(item => item.label);
  const facts = `<dl class="v24-facts team-facts"><div><dt>기간</dt><dd>${escape(o.period)}</dd></div>
    <div><dt>팀</dt><dd>${escape(o.team)}</dd></div><div><dt>담당</dt><dd>${escape(o.role)}</dd></div></dl>`;
  return `${sectionTabs(labels, index)}<div class="v24-local ${step.modes ? 'v24-mode-local' : ''} ${media ? 'v24-split' : ''}">
    ${media}<section class="v24-box"><h4>${escape(step.headline)}</h4>${explanation}${facts}</section></div>`;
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
            ${image(path, person.name + ' 외형 시안')}${text(person.name, 'strong')}${text(person.role, 'small')}</button>`;
        }).join('')}</div><div data-dawn-voice aria-live="polite">${dawnSpeech(character, state.line)}</div>
      </div><div class="v24-controls">${press('다음 대사', 'next-line:0', undefined, character.lines.length === 1 ? 'disabled' : '')}${press('외형 바꾸기 · ' + character.name, 'costume:' + state.character, state.costume[state.character] || false)}${press('연출 처음으로', 'dawn-reset:0')}</div>
      <p class="v24-credit">기획서의 GPT 생성 외형 예시를 분리·투명화한 연출입니다.</p></div>
      <section class="v24-box"><h4>등장인물</h4><ul class="v24-roles">${o.characters.map(item => `<li><b>${escape(item.name)}</b> · ${escape(item.role)}<small>${escape(item.function)}</small></li>`).join('')}</ul>
      <div class="quest-preview"><h4>세 번의 만남으로 달라지는 관계</h4>${list(o.quest.map(item => item.greeting), 'quest-milestones')}</div>
      <h4>${escape(o.quest_prompt)}</h4><div class="v24-controls">${press('수락', 'step:2')}${press('나중에', 'quest-later:0')}</div>
      <p class="v24-credit" data-quest-response role="status"></p></section></div>`;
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
  return `${sectionTabs(dawnSteps, state.step)}<div class="v24-local">${body}</div>`;
}

function tarotInterpretation(card) {
  return `<p class="v24-credit">${escape(card.position)} · ${escape(card.title)}</p>
    <h4>${escape(card.keyword)}</h4>${text(card.result)}`;
}

function tarotWork(o, state) {
  return `<div class="tarot-stage"><section class="tarot-method" aria-labelledby="tarot-method-heading">
    <h4 id="tarot-method-heading">인물을 만드는 일곱 가지 질문</h4>${flow(o.flow)}
    <dl class="tarot-prompts">${o.questions.map(item => `<div><dt>${escape(item.label)}</dt><dd>${escape(item.question)}</dd></div>`).join('')}</dl>
  </section>
  <section class="tarot-example" aria-labelledby="tarot-example-heading">
    <h4 id="tarot-example-heading">가상 리딩 · 성향에서 현재까지</h4>
    ${text(o.example_label, 'small')}
    <div class="v24-split v24-tarot">
      <div class="v24-deck" data-deal><div class="v24-cards">${o.cards.map((item, i) =>
        `<button type="button" class="v24-card" data-act="card:${i}" aria-pressed="${i === state.card}" style="--deal:${i * 150}ms">
          <span class="v24-card-face">${image(item.image, item.title + ' 카드 원문 이미지')}</span>
          <strong>${escape(item.title)}</strong><small>${escape(item.position)}</small></button>`
      ).join('')}</div><div class="v24-controls">${press('카드 다시 펼치기', 'deal:0')}${press('등장 건너뛰기', 'skip-deal:0')}</div></div>
      <div class="v24-box tarot-interpretation" aria-live="polite">${o.cards.map((card, i) =>
        `<div data-card-result="${i}" aria-hidden="${i !== state.card}">${tarotInterpretation(card)}</div>`).join('')}</div></div>
  </section></div>
  <dl class="v24-facts tarot-facts">${o.stats.map(item => `<div><dt>${escape(item.value)}</dt><dd>${escape(item.label)}</dd></div>`).join('')}</dl>
  <p class="v24-credit">활동 수치는 타로 분석 원문 2.1의 기록 기준입니다.</p>
  ${includeReviewAssets && o.relationship_cards?.length ? `<details class="v24-box">
    <summary>관계 분석 예시 카드 4장</summary>
    <div class="v24-relationship-cards">${o.relationship_cards.map((path, i) => image(path, '관계 분석 예시 카드 ' + (i + 1))).join('')}</div>
  </details>` : ''}`;
}

function avatar(o, item) {
  if (item.kind === 'system') return '';
  // All human speakers use the same account seal, including any future named researcher.
  const griever = item.avatar_key === 'griever';
  const path = griever ? o.avatars.griever : o.avatars.researcher;
  return `<span class="v24-avatar ${griever ? 'is-griever' : ''}" aria-hidden="true"><span>${griever ? 'G' : 'W.C.K.D.'}</span>${image(path, '')}</span>`;
}

function dialogueFor(scene) {
  return scene.messages.filter(item => item.kind !== 'tweet');
}

function botMessages(o, state) {
  return dialogueFor(o.scenes[state.scene]).map((item, i) => `<li class="v24-message ${item.kind === 'system' ? 'system-message' : ''}" ${i >= state.visible ? 'hidden' : ''}>
    ${avatar(o, item)}<div><b>${escape(item.speaker)}</b>${text(item.text)}
      <small>${escape(item.origin === 'source_exact' ? item.source : '사용자 지정 대사')}</small></div></li>`).join('');
}

function botWork(o, state) {
  const scene = o.scenes[state.scene];
  const posts = scene.messages.filter(item => item.kind === 'tweet');
  return `<div class="v24-bot v24-local">
      <aside class="v24-feed" aria-label="연출용 X 타임라인"><header>${avatar(o, {kind:'profile'})}<div><b>W.C.K.D. 관측 기록</b><small>연출용 재구성 타임라인</small></div></header>
        <p class="feed-intro">미로를 관측하는 연구 조직의 공용 계정. 같은 W.C.K.D. 인장 뒤에서 연구원들의 목소리가 교차합니다.</p>
        ${posts.length ? `<ol>${posts.map(item => `<li>${avatar(o, item)}<div><b>${escape(item.speaker)}</b>${text(item.text)}<small>사용자 지정 게시 문구</small></div></li>`).join('')}</ol>` : ''}
        <div class="v24-controls" aria-label="콘셉트 봇 장면">${o.scenes.map((item, i) => press(item.title, 'scene:' + i, i === state.scene)).join('')}</div>
      </aside>
      <section class="v24-chat" style="--scene:url('${localAsset(o.background) ? escape(o.background) : ''}')">
        <h4>${escape(scene.title)}</h4><ol data-bot-messages>${botMessages(o,state)}</ol>
        <div class="v24-chat-controls"><span role="status" data-bot-count>${state.visible} / ${dialogueFor(scene).length}개 대사</span>
        <div class="v24-controls">${press('다시 재생','replay:0')}${press('다음 대사','message:0')}${press('전체 대화','skip:0')}</div></div></section>
    </div>
    <p class="v24-credit">${escape(o.scene_label)}. 실제 반응 수치는 표시하지 않습니다.</p>
    <details class="v24-box"><summary>군상극의 설계와 등장인물</summary><p>같은 실험을 마주한 연구원들이 확신, 피로, 윤리적 갈등을 서로 다른 말투로 드러냅니다. 사용자 지정 익명 대사를 특정 등장인물의 실제 발화로 연결하지 않습니다.</p><ul class="v24-roles">${o.cast.map(item => `<li>${avatar(o,{kind:'profile'})}<b>${escape(item.name)}</b> · ${escape(item.role)}${text(item.stance, 'small')}</li>`).join('')}</ul></details>`;
}

function commonDiagram(id, title, summary, path, alt, readable) {
  return `<section id="${id}" class="v24-box v24-common-item" aria-labelledby="${id}-heading">
    <h4 id="${id}-heading" tabindex="-1">${title}</h4>
    ${text(summary)}
    ${readable}
    <details class="v24-diagram-detail">
      <summary>${title} 크게 보기</summary>
      ${localAsset(path) ? `<div class="v24-diagram-scroll" tabindex="0" role="region" aria-label="${title} 확대 이미지">${image(path, alt)}</div>` : ''}
    </details></section>`;
}

function creativeWork(o, state) {
  return `<nav class="v24-controls v24-story-nav" aria-label="창작 스토리 소목차">
    ${press('캐릭터', 'story-jump:0')}${press('인물 관계도', 'story-jump:1')}${press('사건과 서사 설계', 'story-jump:2')}
    </nav>
    <div id="story-characters" class="v24-split v24-creative">
      <div class="v24-gallery">${image(o.logo, '파이널 판타지 XIV 원작 로고', 'v24-logo')}
        <div class="v24-cast">${o.characters.map((item, i) => `<button type="button" data-act="person:${i}" data-preview="person:${i}" aria-pressed="${i === state.person}">
          ${image(item.image, item.name + ' 캐릭터 콘셉트 및 분위기 참고 이미지')}<span class="v24-tag">${escape(item.tag)}</span><strong>${escape(item.name)}</strong></button>`).join('')}</div>
        <p class="v24-credit">${escape(o.image_credit)}</p>
      </div>
      <section class="v24-box v24-character-info" aria-label="개별 캐릭터 설명" aria-live="polite">
        ${o.characters.map((item, i) => `<div data-character-summary="${i}" aria-hidden="${i !== state.person}">
          <strong class="v24-accent">${escape(item.tag)}</strong><h4>${escape(item.name)}</h4>${text(item.role)}
        </div>`).join('')}
      </section>
    </div>
    <div class="v24-story-common">
      ${commonDiagram('story-relationships', '공통 인물 관계도', o.relationship_summary, o.relationship, '아라트·라다·파파리모의 관계도',
        `<ul class="story-roles">${o.relationship_roles.map(item => text(item, 'li')).join('')}</ul>
        <dl class="story-edges">${o.relationship_edges.map(edge => `<div><dt>${escape(edge.people)}</dt><dd>${flow(edge.steps)}</dd></div>`).join('')}</dl>
        <p class="v24-credit">관계의 변화는 동료 루트 기준입니다.</p>`)}
      ${commonDiagram('story-events', '공통 사건 흐름', o.events_summary, o.events, '동료 루트 사건 흐름도', list(o.event_steps, 'story-events'))}
      <section class="v24-box" aria-label="대표 서사 설계 사례"><h4>대표 서사 설계 사례</h4>
        ${o.cases.map(item => `<article class="v24-story-note"><h5>${escape(item.title)}</h5>${text(item.body)}</article>`).join('')}
        ${includeReviewAssets || !o.group_image?.startsWith('assets/source-extract/') ? `<details class="v24-diagram-detail">
          <summary>기존 그룹 일러스트 보기</summary>${figure(o.group_image, '세 인물의 기존 그룹 일러스트', o.group_credit)}
        </details>` : ''}
      </section>
    </div>`;
}

const renderers = { who: teamWork, cats: teamWork, dawn: dawnWork, tarot: tarotWork, bot: botWork, creative: creativeWork };

function freshState() {
  return { step: 0, mode: 0, line: 0, all: false, character: 0, costume: [false, false], quest: 0,
    card: 0, scene: 0, visible: 1, person: 0 };
}

function mount(root, data, key) {
  const o = data[key];
  const state = freshState();
  let replay;
  let pendingPreview;
  const playedScenes = new Set();
  const chatObserver = key === 'bot' && 'IntersectionObserver' in window
    ? new IntersectionObserver(entries => {
      if (!inPortraitBook() || playedScenes.has(state.scene) ||
          !entries.some(entry => entry.isIntersecting)) return;
      chatObserver.disconnect();
      playedScenes.add(state.scene);
      if (motion.matches) {
        state.visible = dialogueFor(o.scenes[state.scene]).length;
        updateMessages();
      } else replayScene();
    }, { threshold: 0.12 })
    : null;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  const parts = [
    `<header class="v24-title"><p>${escape(o.type)}</p><h3>${escape(o.title)}</h3>
      ${o.headline ? `<p class="work-judgment">${escape(o.headline)}</p>` : ''}${text(o.summary)}</header>`,
    '<div data-v24-body></div>', readMore(data,key)
  ];
  root.classList.add('v24-case');
  root.dataset.experience = key;
  root.innerHTML = parts.join('');
  const body = root.querySelector('[data-v24-body]');

  function draw({ focus, animation, top } = {}) {
    const tabs = body.querySelector('.v24-tabs');
    chatObserver?.disconnect();
    if (tabs) {
      const template = document.createElement('template');
      template.innerHTML = renderers[key](o, state, key);
      for (const [i, button] of [...tabs.querySelectorAll('button')].entries()) {
        if (i === state.step) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      }
      body.querySelector('.v24-local').replaceWith(template.content.querySelector('.v24-local'));
    } else {
      body.innerHTML = renderers[key](o, state, key);
    }
    if (chatObserver && inPortraitBook()) chatObserver.observe(body.querySelector('.v24-chat'));
    if (top && inPortraitBook() && tabs) {
      const active = tabs.querySelector('[aria-current="step"]');
      const a = active.getBoundingClientRect();
      const b = tabs.getBoundingClientRect();
      if (a.left < b.left || a.right > b.right) tabs.scrollLeft += a.left - b.left - 10;
    }
    if (top) {
      tabs?.querySelector('[aria-current="step"]')?.focus({ preventScroll: true });
    } else if (focus) {
      (body.querySelector(`[data-act="${focus}"]:not([disabled])`) ||
        body.querySelector('[aria-pressed="true"]'))?.focus({ preventScroll: true });
    }
    if (animation && !motion.matches) {
      const element = body.querySelector('.v24-local') || body.firstElementChild;
      if (inPortraitBook()) {
        element?.querySelector('.v24-figure img, .v24-who-vn, .v24-dawn-stage .v24-cast img')?.classList.add('portrait-reveal');
      } else element?.animate([{ opacity: .65, transform: `translateY(${animation * 6}px)` }, { opacity: 1, transform: 'none' }],
        { duration: 240, easing: 'ease-out' });
    }
  }

  function updateMessages() {
    const list = [...body.querySelectorAll('.v24-message')];
    const messages = dialogueFor(o.scenes[state.scene]);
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
    const length = dialogueFor(o.scenes[state.scene]).length;
    state.visible = motion.matches ? length : 1;
    updateMessages();
    if (motion.matches || length <= 1) return;
    replay = setInterval(() => {
      state.visible++;
      updateMessages();
      if (state.visible >= length) clearInterval(replay);
    }, 480);
  }

  function showPerson(index, commit) {
    body.querySelectorAll('[data-character-summary]').forEach((info, i) => info.setAttribute('aria-hidden', String(i !== index)));
    if (!commit) return;
    body.querySelectorAll('[data-act^="person:"]').forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    const summary = body.querySelector(`[data-character-summary="${index}"]`);
    if (!motion.matches) summary.animate([{ opacity: .72 }, { opacity: 1 }], { duration: 200, easing: 'ease-out' });
  }

  function preview(action) {
    if (inPortraitBook()) return;
    if (action === pendingPreview) return;
    pendingPreview = action;
    const [group, position] = action?.split(':') || [];
    const index = Number(position);
    if (key === 'dawn' && state.step === 0) {
      const selected = group === 'character' ? index : state.character;
      body.querySelector('[data-dawn-voice]').innerHTML = dawnSpeech(o.characters[selected], selected === state.character ? state.line : 0);
    } else if (key === 'creative') {
      showPerson(group === 'person' ? index : state.person, false);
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
      case 'character':
        if (state.character !== index) state.line = 0;
        state.character = index;
        break;
      case 'costume': state.costume[index] = !state.costume[index]; break;
      case 'dawn-reset': Object.assign(state, freshState()); break;
      case 'line': state.line = index; break;
      case 'next-line': {
        const lines = key === 'dawn' ? o.characters[state.character].lines : o.steps[state.step].dialogue;
        state.line = (state.line + 1) % lines.length;
        if (key === 'dawn') {
          body.querySelector('[data-dawn-voice]').innerHTML = dawnSpeech(o.characters[state.character], state.line);
          return;
        }
        break;
      }
      case 'all': state.all = !state.all; break;
      case 'mode': state.mode = index; break;
      case 'quest': state.quest = index; break;
      case 'quest-later':
        body.querySelector('[data-quest-response]').textContent = '캐릭터 대화를 계속 볼 수 있습니다.';
        return;
      case 'card': {
        state.card = index;
        body.querySelectorAll('.v24-card').forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
        body.querySelectorAll('[data-card-result]').forEach((result, i) => result.setAttribute('aria-hidden', String(i !== index)));
        if (!motion.matches) control.querySelector('.v24-card-face').animate(
          [{ transform: 'rotateY(-11deg)' }, { transform: 'rotateY(8deg)' }], { duration: 270, easing: 'ease-out' });
        return;
      }
      case 'person':
        state.person = index;
        pendingPreview = undefined;
        showPerson(index, true);
        return;
      case 'story-jump': {
        const target = body.querySelector(['#story-characters', '#story-relationships', '#story-events'][index]);
        const heading = target.querySelector(':scope > h4');
        (heading || target.querySelector('[data-act^="person:"]')).focus({ preventScroll: true });
        if (document.documentElement.classList.contains('pinned-portfolio')) {
          root.scrollTo({ top: root.scrollTop + target.getBoundingClientRect().top - root.getBoundingClientRect().top - 10,
            behavior: motion.matches ? 'instant' : 'smooth' });
        } else target.scrollIntoView({ block: 'start', behavior: motion.matches ? 'instant' : 'smooth' });
        return;
      }
      case 'scene':
        clearInterval(replay);
        state.scene = index;
        state.visible = motion.matches ? dialogueFor(o.scenes[index]).length : 1;
        break;
      case 'message':
      case 'skip': {
        clearInterval(replay);
        playedScenes.add(state.scene);
        chatObserver?.disconnect();
        const length = dialogueFor(o.scenes[state.scene]).length;
        state.visible = action === 'skip' ? length : Math.min(length, state.visible + 1);
        updateMessages();
        return;
      }
      case 'replay': playedScenes.add(state.scene); chatObserver?.disconnect(); replayScene(); return;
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
    if (inPortraitBook() && !motion.matches) {
      const targets = {
        character: ['.v24-standing[aria-pressed="true"] img', '[data-dawn-voice]'],
        line: ['.v24-voice'],
        mode: ['.v24-mode-local .v24-figure'], quest: ['.v24-compare']
      };
      (targets[action] || []).forEach(selector => body.querySelector(selector)?.classList.add(
        'portrait-reveal'
      ));
    }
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
  let deckOpened = false;
  function onVisibility(visible) {
    if (!visible) {
      clearInterval(replay);
      chatObserver?.disconnect();
    } else if (chatObserver && inPortraitBook() && !playedScenes.has(state.scene)) {
      chatObserver.observe(body.querySelector('.v24-chat'));
    } else if (key === 'tarot' && !motion.matches && !deckOpened) {
      deckOpened = true;
      const deck = body.querySelector('[data-deal]');
      deck.classList.remove('is-dealing');
      void deck.offsetWidth;
      deck.classList.add('is-dealing');
    }
  }
  root.addEventListener('casevisibility', event => onVisibility(event.detail));
  if (motion.matches && key === 'bot') state.visible = dialogueFor(o.scenes[0]).length;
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
      if (panel && data[key]) {
        mount(panel, data, key);
        const card = document.querySelector(`a[data-case][href="#${panel.id}"] .showcase-copy`);
        if (card && data[key].period) {
          const facts = document.createElement('small');
          facts.className = 'portrait-card-facts';
          facts.textContent = [data[key].period, data[key].team].filter(Boolean).join(' · ');
          card.append(facts);
        }
      }
    }
  }
  const sources = document.querySelector('[data-v24-archive-sources]');
  if (sources) sources.innerHTML = Object.keys(sourceLabels).map(id => sourceLink(data,id)).join('');
  if (includeReviewAssets) {
    const thumbnails = [
      [data.tarot.cards[0].image, '가상 리딩 예시에 사용한 완드 5 카드'],
      [data.bot.avatars.researcher, '연구원 공용 W.C.K.D. 인장'],
      [data.creative.characters[0].image, '기획자가 직접 그린 라다 콘셉트 원화']
    ];
    thumbnails.forEach(([path, alt], i) => {
      const card = document.querySelector(`a[data-case][href="#creative-panel-${i}"] img`);
      if (!card || !localAsset(path)) return;
      card.closest('[data-overview]').classList.add('v24-overview');
      card.dataset.fallback = card.getAttribute('src');
      card.src = path;
      card.alt = alt;
      card.classList.add('contain', 'creative-thumbnail');
    });
  }
} catch (error) {
  console.error('V2.5 사례 데이터 읽기 실패', error);
}
