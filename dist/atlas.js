'use strict';

const chapterIds = ['identity', 'philosophy', 'works', 'creative', 'professional', 'player', 'archive'];
const workIds = ['who', 'cats', 'dawn', 'tarot', 'bot', 'creative'];
const panelIds = ['project-panel-0', 'project-panel-1', 'project-panel-2', 'creative-panel-0', 'creative-panel-1', 'creative-panel-2'];
const themeIds = ['identity', 'perspective', 'works', 'creative', 'work', 'games', 'archive'];
const stickerIds = ['hotel', 'cats', 'dawn', 'tarot', 'bot', 'creative'];
const pages = document.getElementById('atlas-pages');
const breadcrumb = document.querySelector('.atlas-current');
let activeRoute = 'map';
let mapOrigin = '';
let historyScroll = 0;
let atlasData, curated, theme;
const clean = raw => String(raw ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const art = (src, alt = '', css = '') => `<img class="${css}" src="${clean(src)}" alt="${clean(alt)}" decoding="async">`;
const icon = name => art(`assets/symbols/${name}.svg`, '', 'atlas-symbol');
const sticker = name => art(`assets/icons/${name}.png?v=sticker-update`, '', 'atlas-sticker');
const ribbon = title => `<span class="atlas-ribbon"><span class="atlas-wing left"></span><span>${clean(title)}</span><span class="atlas-wing right"></span></span>`;
function chapterForHash(id) {
  const index = panelIds.indexOf(id);
  return index < 0 ? id : index < 3 ? 'works' : 'creative';
}
const chapterTitle = id => atlasData.global.chapters[chapterIds.indexOf(id)];
const workIndex = id => panelIds.indexOf(id);
const routeTitle = id => workIndex(id) < 0 ? chapterTitle(id) : atlasData[workIds[workIndex(id)]].title;
const action = (label, key, value, pressed) => `<button type="button" data-action="${key}" data-value="${value}"${pressed === undefined ? '' : ` aria-pressed="${pressed}"`}>${clean(label)}</button>`;
const navLink = (id, label) => `<a href="#${id}">${clean(label || routeTitle(id))}</a>`;
const link = (url, name, note = '') => `<div class="atlas-source-item"><a class="atlas-source" href="${clean(url)}"${url.startsWith('https:') ? ' target="_blank" rel="noopener noreferrer"' : ''}>${icon('document')}${clean(name)}</a>${note ? `<small>${clean(note)}</small>` : ''}</div>`;
const sourceLabels = {
  who: ['시나리오 기획서 PDF','전체 시나리오 대본 PDF'], cats: ['게임 기획 상세 자료'],
  dawn: ['유저 경험·NPC·퀘스트 기획서 PDF'], tarot: ['캐릭터 분석과 서사 창작 PDF'],
  bot: ['창작 의도와 설정 PDF','실제 연재 스크립트 XLSX · Google Sheets'],
  creative: ['창작 캐릭터 및 스토리 PDF','스토리 필리버스터 별첨 · Google Docs']
};
function sources(id) {
  const urls = id === 'cats' ? ['study/cats.html'] : curated.links[id];
  return urls.map((url, i) => link(url, sourceLabels[id][i], i === 0 ? curated.meta[id][3] : '')).join('');
}
function facts(o) {
  return o.role ? `<p class="atlas-facts">${icon('role')}<span><b>${clean(o.role)}</b> · ${clean(o.team)} · ${clean(o.period)}</span></p>` : '';
}
function sequence(id) {
  const group = chapterForHash(id);
  const ch = chapterIds.indexOf(group);
  const i = workIndex(id);
  const prev = i < 0 || i % 3 === 0 ? chapterIds[ch-1] : panelIds[i-1];
  const next = i < 0 || i % 3 === 2 ? chapterIds[ch+1] : panelIds[i+1];
  return `<nav class="atlas-sequence" aria-label="순차 탐색"><span>${prev ? navLink(prev, '이전 · '+routeTitle(prev)) : ''}</span><a href="#map">월드맵</a><span>${next ? navLink(next, '다음 · '+routeTitle(next)) : ''}</span></nav>`;
}
function makePage(id, title, body, intro = '') {
  return `<section class="atlas-leaf" id="${id}" hidden>
    <header class="atlas-page-heading"><h1 tabindex="-1">${ribbon(title)}</h1>${intro}</header>
    ${body}${sequence(id)}</section>`;
}
function spread(stage, copy) {
  return {stage,copy};
}
function voice(name, words, credit = '') {
  return `<div class="atlas-voice" aria-live="polite"><strong>${clean(name)}</strong><p>${clean(words)}</p>${credit ? `<small>${clean(credit)}</small>` : ''}</div>`;
}
function whoPage(o) {
  const scene = o.steps.find(s => s.dialogue);
  return spread(`<div class="atlas-vn atlas-room">${art(scene.image,'Who Am I 실제 객실 장면','atlas-room-image')}<div data-who-voice>${voice(scene.dialogue[0].speaker,scene.dialogue[0].text)}</div></div><div class="atlas-controls">${action('다음 대사', 'who', 0)}<span data-who-count>1 / 3</span></div>`,
    `${facts(o)}<h2>${icon('clue')}화자명의 변화</h2><p><b>??? → 작가? → 작가</b></p><p>${clean(scene.body)}</p><p>여섯 객실의 단서를 조사하며 플레이어가 주인공의 정체와 사건의 맥락을 추론하도록 구성했습니다.</p>`);
}
function catsPage(o) {
  const modes = o.steps.find(s=>s.modes).modes;
  return spread(`${art(o.hero,'야옹이는 못말려! 게임 타이틀')}<div class="atlas-hud">${art(modes[0].image,modes[0].label,'atlas-hud-preview')}<div><div class="atlas-controls">${modes.map((m,i)=>action(m.label,'cats',i,i===0)).join('')}</div><p data-hud-label>${clean(modes[0].desc)}</p></div></div>`,
    `${facts(o)}<div class="atlas-comparison"><div><b>고양이</b><p>탐색 → 전리품 → 회피</p></div><div><b>수위</b><p>순찰 → 발견 → 검거</p></div></div>`);
}
function dawnPage(o) {
  const cast = o.characters.map((c,i)=>`<button type="button" class="atlas-cast-member" data-action="dawn" data-value="${i}" aria-pressed="${i===0}">${art(c.image)}<strong>${clean(c.name)}</strong></button>`).join('');
  const selected = o.characters[0];
  return spread(`<div class="atlas-vn atlas-dawn" style="--scene:url('${clean(o.background)}')"><div class="atlas-cast">${cast}</div><div data-dawn-voice>${voice(selected.name,selected.lines[0].text,selected.lines[0].scene)}</div></div><div class="atlas-controls">${action('다음 대사','dawn-line',0)}</div><small>기획서의 GPT 생성 외형 예시 가공본 · 챠이챠 13쪽, 칼라 17쪽</small>`,
    `<h2>${icon('character')}두 캐릭터의 역할</h2><ul>${o.characters.map(c=>`<li><b>${clean(c.name)}</b> · ${clean(c.role)}</li>`).join('')}</ul><p data-dawn-role aria-live="polite">${clean(selected.function)}</p><button class="atlas-primary" type="button" aria-expanded="false" aria-controls="atlas-quests" data-action="quest">퀘스트 수락</button><ol id="atlas-quests" hidden>${o.quest.map(q=>`<li>${clean(q.greeting)}</li>`).join('')}</ol>`);
}
function tarotPage(o) {
  return spread(`<div class="atlas-cards">${o.cards.map((c,i)=>`<button type="button" aria-pressed="${i===0}" data-action="tarot" data-value="${i}">${art(c.image)}<b>${clean(c.title)}</b></button>`).join('')}</div><p class="atlas-caption">${clean(o.example_label)}</p>`,
    `<h2>${icon('clue')}질문 → 카드 → 해석</h2><div data-tarot-answer aria-live="polite">${cardAnswer(o,0)}</div>`);
}
function cardAnswer(o, i) {
  const card = o.cards[i];
  const question = o.questions.find(q=>q.label===card.position);
  return `<p><b>${clean(card.position)}</b>${question ? ` · ${clean(question.question)}` : ''}</p><p><strong>${clean(card.keyword)}</strong></p><p>${clean(card.result)}</p>`;
}
function botPage(o) {
  const post = o.scenes.flatMap(x=>x.messages).find(m=>m.kind==='tweet');
  return spread(`<div class="atlas-bot"><aside>${art(o.avatars.researcher,'W.C.K.D. 공통 인장','atlas-emblem')}<strong>W.C.K.D.</strong><p>${clean(post.text)}</p><small>SNS 피드</small></aside><div class="atlas-chat" style="--scene:url('${clean(o.background)}')"><div data-bot-chat aria-live="polite">${botLines(o,0)}</div></div></div><div class="atlas-controls">${o.scenes.map((s,i)=>action(s.title,'bot',i,i===0)).join('')}</div><p class="atlas-caption">${clean(o.scene_label)}</p>`,
    `<h2>${icon('chat')}같은 인장 아래의 서로 다른 목소리</h2><p>사람이 작성하고 운영한 SNS 연재형 캐릭터 콘텐츠입니다. 동일한 조직의 구성원이라도 사건을 받아들이는 방식이 다르게 들리도록 대사를 설계했습니다.</p>`);
}
function botLines(o, i) {
  return o.scenes[i].messages.filter(m=>m.kind!=='tweet').map((m,n)=>`<div class="atlas-chat-line" style="--step:${n}">${m.avatar_key ? art(o.avatars[m.avatar_key],'','atlas-avatar') : ''}<div><b>${clean(m.speaker)}</b><p>${clean(m.text)}</p></div></div>`).join('');
}
function storyPage(o) {
  return spread(`<div class="atlas-cast atlas-story-cast">${o.characters.map((c,i)=>`<button type="button" class="atlas-cast-member" data-action="story" data-value="${i}" aria-pressed="${i===0}">${art(c.image)}<strong>${clean(c.name)}</strong><small>${clean(c.tag)}</small></button>`).join('')}</div><small>${clean(o.image_credit)}</small>`,
    `<h2>${icon('character')}인물별 기획 기여</h2><div data-story-role aria-live="polite">${storyRole(o.characters[0])}</div><aside class="atlas-common-story"><h2>${icon('event')}${clean(o.cases[0].title)}</h2><p>${clean(o.cases[0].body)}</p></aside>`);
}
function storyRole(c) {
  return `<p><b>${clean(c.name)}</b> · ${clean(c.tag)}</p><p>${clean(c.role)}</p>`;
}
const workRenderers = [whoPage,catsPage,dawnPage,tarotPage,botPage,storyPage];
function makeWork(id,i) {
  const key = workIds[i], o = atlasData[key], meta = curated.meta[key];
  const media = workRenderers[i](o);
  const intro = `<p class="atlas-type">${clean(o.type)}</p><p class="atlas-hook">${clean(meta[0])}</p>`;
  const desc = `<p class="atlas-intent">${clean(meta[1])}</p>`;
  const content = `<div class="atlas-spread">
    <div class="atlas-stage">${media.stage}</div>
    <div class="atlas-copy">${media.copy}<div class="atlas-documents">${sources(key)}</div></div>
  </div>`;
  return makePage(id,o.title,desc+content,intro);
}
function chapterGrid(items) {return `<div class="atlas-grid">${items.join('')}</div>`;}
function chapterCard(symbol, name, note, extra = '') {
  return `<article class="atlas-card">${symbol ? icon(symbol) : ''}<h2>${clean(name)}</h2><p>${clean(note)}</p>${extra}</article>`;
}
function workList(indices) {
  return chapterGrid(indices.map(i=>{
    const o = atlasData[workIds[i]];
    return `<a class="atlas-work-card" href="#${panelIds[i]}">${sticker(stickerIds[i])}<div><small>${clean(o.type)}</small><h2>${clean(o.title)}</h2><p>${clean(curated.meta[workIds[i]][0])}</p></div></a>`;
  }));
}
function chapterBody(id) {
  const symbols = theme.chapters.find(x=>x.id===themeIds[chapterIds.indexOf(id)]).symbols;
  switch(id){
    case 'identity': return `<div class="atlas-profile"><div><h2>${clean(atlasData.global.headline)}</h2><p>조소연 · 내러티브 기획자</p><p><strong>팀 게임 2개</strong> · <strong>웹 서비스 기획 실무 2년 9개월</strong></p></div>${art('assets/profile-cho-soyeon.jpg','조소연 프로필')}</div>`+
      chapterGrid([chapterCard(symbols[1],'세계·인물','세계관과 인물의 맥락을 플레이 경험으로 연결합니다.',navLink(panelIds[2])),
        chapterCard(symbols[2],'이야기·경험','단서와 선택을 설계합니다.',navLink(panelIds[0])),
        chapterCard('process','구현·협업','기획을 구현 가능한 기준으로 정리합니다.',navLink('professional'))])+
      `<div class="atlas-documents">${link('legacy-v25.html#identity','학력·기술·이전 소개 자료')}${link('https://drive.google.com/file/d/1QMLb-3tMlEkDvPnUSjux7nVPGiY_qUGB/view?usp=drivesdk','입사 지원서 PDF')}</div>`;
    case 'philosophy': return `<p class="atlas-flow">세계관 → 인물·사건 → 행동·선택 → 플레이어 경험</p>`+chapterGrid([
      chapterCard(symbols[2],'정보 공개','진실을 밝히는 순서가 추론을 이끕니다.',navLink(panelIds[0])),
      chapterCard(symbols[0],'사회 맥락','현지인의 반응을 통해 플레이어의 소속감을 설계합니다.',navLink(panelIds[2])),
      chapterCard(symbols[3],'구현 명세','흩어진 업무 규칙을 개발 기준으로 통일합니다.',navLink('professional'))])+
      `<div class="atlas-documents">${link('study/perspectives.html','기획 관점 상세 자료')}</div>`;
    case 'works': return workList([0,1,2]);
    case 'creative': return workList([3,4,5]);
    case 'professional': {
      const o=atlasData.professional;
      return `<p class="atlas-brief"><b>${clean(o.title)}</b> · ${clean(o.period)} · ${o.projects.length}개 프로젝트</p><h2>대표 사례 · 급식 물류 역기획</h2>`+
        chapterGrid(['problem','evidence','decision','result'].map((k,i)=>chapterCard(symbols[i],['문제','근거','제안','반영'][i],o.case[k])))+
        `<div class="atlas-documents">${link('study/professional.html#catering','급식 물류 분석 자료')}${link('study/professional.html','실무 프로젝트와 역할 기록')}</div>`;
    }
    case 'player': {
      const links=['study/game-log.html','study/game-experience.html#mmorpg','study/game-experience.html#raid','study/trpg.html'];
      return chapterGrid(atlasData.experience.items.map((item,i)=>`<article class="atlas-card atlas-experience">
        ${art(item.image,item.label+' 기록 이미지')}<h2>${icon([symbols[0],'world',symbols[2],symbols[1]][i])}${clean(item.label)}</h2><p>${clean(item.proof)}</p>${link(links[i],item.label+' 기록 열람')}</article>`));
    }
    case 'archive': return chapterGrid(workIds.map((id,i)=>`<article class="atlas-card atlas-archive-item"><h2>${icon(symbols[0])}${clean(atlasData[id].title)}</h2>${sources(id)}</article>`))+
      `<div class="atlas-documents">${link('https://drive.google.com/file/d/1QMLb-3tMlEkDvPnUSjux7nVPGiY_qUGB/view?usp=drivesdk','입사 지원서 PDF')}
      ${link('https://drive.google.com/drive/folders/1Ggeh9hEuCF4ttUvXcBn39dEuC-6ZmMp6','전체 포트폴리오 자료 폴더')}
      ${link('https://drive.google.com/drive/folders/1MgQQBaxpJ3i3Oa_ju8UeXIq5Fw8XJcj7','입사지원서 원본 폴더')}
      ${link('https://drive.google.com/drive/folders/1owynPUOPIJu8cU8H7vU0_BeHDGTt0K4v','제출용 최종 문서 폴더')}
      ${link('legacy-v25.html#archive','이전 버전의 전체 자료 목록')} ${link('source.html','V1 원본')}</div>`;
  }
}

const state = {who:0,dawn:0,line:0};
const activate = (button, containers) => containers.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
function dawnVoice(panel, i, line) {
  const c=atlasData.dawn.characters[i], d=c.lines[line];
  panel.querySelector('[data-dawn-voice]').innerHTML=voice(c.name,d.text,d.scene);
  panel.querySelector('[data-dawn-role]').textContent=c.function;
}
pages.addEventListener('click', event=>{
  const button=event.target.closest('[data-action]');
  if(!button)return;
  const panel=button.closest('.atlas-leaf'), key=button.dataset.action, i=+button.dataset.value;
  if(button.hasAttribute('aria-pressed'))activate(button,panel.querySelectorAll(`[data-action="${key}"]`));
  switch(key){
    case 'who': {
      const lines=atlasData.who.steps.find(s=>s.dialogue).dialogue;
      state.who=(state.who+1)%lines.length;
      const d=lines[state.who];
      panel.querySelector('[data-who-voice]').innerHTML=voice(d.speaker,d.text);
      panel.querySelector('[data-who-count]').textContent=`${state.who+1} / ${lines.length}`;
      break;
    }
    case 'cats': {
      const m=atlasData.cats.steps.find(s=>s.modes).modes[i], image=panel.querySelector('.atlas-hud-preview');
      image.src=m.image;image.alt=m.label;
      panel.querySelector('[data-hud-label]').textContent=m.desc;
      break;
    }
    case 'dawn': state.dawn=i;state.line=0;dawnVoice(panel,i,0);break;
    case 'dawn-line': {
      state.line=(state.line+1)%atlasData.dawn.characters[state.dawn].lines.length;
      dawnVoice(panel,state.dawn,state.line);break;
    }
    case 'quest': {
      const list=panel.querySelector('#atlas-quests');
      list.hidden=!list.hidden;
      button.setAttribute('aria-expanded',String(!list.hidden));
      break;
    }
    case 'tarot':
      panel.querySelector('[data-tarot-answer]').innerHTML=cardAnswer(atlasData.tarot,i);
      if(!mapMotion.matches)button.querySelector('img').animate([{transform:'rotateY(-24deg)'},{transform:'none'}],{duration:230});
      break;
    case 'bot': panel.querySelector('[data-bot-chat]').innerHTML=botLines(atlasData.bot,i);break;
    case 'story': panel.querySelector('[data-story-role]').innerHTML=storyRole(atlasData.creative.characters[i]);break;
  }
});
pages.addEventListener('pointerover', e=>{
  const b=e.target.closest('[data-action="dawn"]');
  if(b && e.pointerType==='mouse')dawnVoice(b.closest('.atlas-leaf'),+b.dataset.value,0);
});
pages.addEventListener('pointerout',e=>{
  const b=e.target.closest('[data-action="dawn"]');
  if(b && e.pointerType==='mouse' && !b.contains(e.relatedTarget))dawnVoice(b.closest('.atlas-leaf'),state.dawn,state.line);
});

function renderRoute(id, {focus=true, turn=false}={}) {
  cancelWorldMapMotion();
  const from=activeRoute;
  activeRoute=id;
  const map=id==='map';
  worldMap.hidden=!map;
  document.documentElement.classList.toggle('worldmap-open',map);
  for(const section of pages.children)section.hidden=section.id!==id;
  breadcrumb.textContent=map ? '' : routeTitle(id);
  for(const a of document.querySelectorAll('#site-nav a')){
    if(a.hash==='#'+chapterForHash(id))a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  }
  if(map){
    const own=chapterForHash(mapOrigin), fallback=chapterForHash(from);
    if(focus && from!=='map')restoreWorldMapPosition(own===fallback ? own : fallback,true);
    else if(focus)window.scrollTo({top:historyScroll,behavior:'instant'});
    return;
  }
  const target=document.getElementById(id);
  window.scrollTo({top:0,behavior:'instant'});
  if(focus)target.querySelector('h1').focus({preventScroll:true});
  target.classList.remove('atlas-enter');
  if(!mapMotion.matches){
    void target.offsetWidth;
    target.classList.add('atlas-enter');
    if(turn)target.querySelector('.atlas-page-heading').animate(
      [{clipPath:'inset(0 0 0 100%)',opacity:.4},{clipPath:'inset(0 0 0 0)',opacity:1}],
      {duration:220,easing:'ease-out'});
  }
}
function readRoute() {
  const id=location.hash.slice(1)||'map';
  if(chapterIds.includes(id)||panelIds.includes(id)||id==='map')return id;
  if(/^(identity|philosophy|career-project|player)-panel-\d+$/.test(id)){
    location.replace('legacy-v25.html#'+id);return 'map';
  }
  return activeRoute;
}
function move(id, push=true) {
  if(id===activeRoute){if(id==='map'&&cancelWorldMapMotion())mapHeading.focus();return;}
  const map=activeRoute==='map';
  const show=()=>{
    if(push&&location.hash!=='#'+id)history.pushState({},'','#'+id);
    renderRoute(id,{turn:map&&id!=='map'});
  };
  if(map&&push&&id!=='map'){
    mapOrigin=id;historyScroll=scrollY;
    rememberWorldMapScroll(id);
    zoomWorldMap(id,show);
  }else show();
}
async function initAtlas() {
  [atlasData,curated,theme]=await Promise.all(['content','curation','theme-data'].map(async name=>{
    const r=await fetch('data/'+name+'.json');
    if(!r.ok)throw Error(name);
    return r.json();
  }));
  pages.innerHTML=chapterIds.map((id,i)=>makePage(id,`${String(i+1).padStart(2,'0')} · ${chapterTitle(id)}`,chapterBody(id))).join('')+
    panelIds.map(makeWork).join('');
  document.addEventListener('click', e=>{
    const a=e.target.closest('a[href^="#"]');
    if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    const id=a.hash.slice(1);
    if(id!=='map'&&!chapterIds.includes(id)&&!panelIds.includes(id))return;
    e.preventDefault();
    move(id);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!e.defaultPrevented){e.preventDefault();move('map');}
    if(e.key===' '&&e.target.closest('.worldmap-regions a')){e.preventDefault();if(!e.repeat)e.target.click();}
  });
  addEventListener('popstate',()=>{const id=readRoute();if(id!==activeRoute)renderRoute(id);else cancelWorldMapMotion();});
  addEventListener('pageshow',e=>{if(e.persisted){const id=readRoute();if(id!==activeRoute)renderRoute(id);}});
  addEventListener('hashchange',()=>{const id=readRoute();if(id!==activeRoute)renderRoute(id);});
  renderRoute(readRoute(),{focus:false});
}
initAtlas().catch(error=>{console.error(error);document.getElementById('atlas-load-error').hidden=false;});
