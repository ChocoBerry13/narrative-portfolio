const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const {whoEmotions: emotionScenes} = JSON.parse($('#v44-data').textContent);
const emotionButtons = $$('[data-line]');
const emotionGate = $('#emotion-spoiler');
const dialogue = $('#line');
const backdrop = $('#dialogue-next .vn-bg');
const emotionAlt = ['달력 조사', '전화기 조사 객실', '후반 객실'];
let currentEmotion = -1;
let selectedEmotion = 0;
let showSpoiler = false;

function setLine(index, force = false) {
  if (index === currentEmotion && !force) return;
  currentEmotion = index;
  const scene = emotionScenes[index];
  const locked = scene.spoiler && !showSpoiler;
  const backgroundIndex = locked ? 1 : index;
  backdrop.src = 'assets/who-exhibit/' + emotionScenes[backgroundIndex].bg;
  backdrop.alt = '실제 게임의 ' + emotionAlt[backgroundIndex] + ' 배경';
  $('#speaker').textContent = locked ? '후반 장면' : scene.speaker;
  dialogue.textContent = locked ? '스포일러를 열면 실제 후반 대사를 볼 수 있습니다.' : scene.line;
  $('#emotion-index').textContent = String(index + 1).padStart(2, '0') + ' · ' + scene.label;
  $('#line-note').textContent = locked ? '앞에서 형성한 공감이 마지막 판단에 어떤 영향을 주는지 살펴보세요.' : scene.note;
  $('#emotion-reply').textContent = !locked && scene.reply ? scene.replySpeaker + ' · ' + scene.reply : '';
  $('#emotion-source').textContent = locked ? '' : '실제 게임 대사 발췌';
  emotionGate.hidden = emotionGate.inert || !scene.spoiler;
  emotionGate.setAttribute('aria-expanded', String(scene.spoiler && showSpoiler));
  emotionGate.textContent = showSpoiler ? '후반 대사 접기' : '후반 대사 펼치기 · 스포일러';
  $('#line-count').textContent = (index + 1) + ' / ' + emotionScenes.length;
  $('#next-label').textContent = index === emotionScenes.length - 1 ? '처음부터 ↺' : '대사 진행 ▾';
  emotionButtons.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.line) === index)));
  if (!reduce.matches) {
    const note = $('#line-note').closest('.investigation-note');
    note.getAnimations().forEach(animation => animation.cancel());
    note.animate([{opacity:.75,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],{duration:220,easing:'ease'});
    dialogue.getAnimations().forEach(animation => animation.cancel());
    dialogue.animate([{opacity:.1,transform:'translateY(4px)'},{opacity:1,transform:'translateY(0)'}],{duration:220});
  }
}

export function selectRecordEmotion(index, reveal) {
  selectedEmotion = index;
  showSpoiler = reveal;
  setLine(index, true);
}

function selectEmotion(index) {
  selectedEmotion = index;
  if (!emotionScenes[index].spoiler) showSpoiler = false;
  setLine(index);
}

$('#dialogue-next').onclick = () => selectEmotion((currentEmotion + 1) % emotionScenes.length);
emotionGate.onclick = () => {
  selectedEmotion = currentEmotion;
  showSpoiler = !showSpoiler;
  setLine(currentEmotion, true);
};
emotionButtons.forEach(button => {
  const index = Number(button.dataset.line);
  button.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') setLine(index);
  });
  button.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') setLine(selectedEmotion);
  });
  button.addEventListener('focus', () => {
    if (button.matches(':focus-visible')) setLine(index);
  });
  button.addEventListener('blur', () => setLine(selectedEmotion));
  button.addEventListener('click', () => selectEmotion(index));
});
setLine(0);
const times=['손잡이와 액자 조사 후 화면 복귀 흐름 구성.','선택지와 씬 구분을 위한 스크립트 정리 양식 제작.','팀 회의 후 역할 조정. 세계관·인물·기반 사건·핵심 아이템 보완 및 시나리오 VER.2 정리.','오프닝, 스테이지 1~3 및 엔딩 스크립트 수록.'];let tp=-1;function showTime(i){$('#time-note').textContent=i<0?'초기 탐색 프로토타입에서 오프닝·스테이지 1~3·엔딩 스크립트로.':times[i];$$('[data-time]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.time===i)));}$$('[data-time]').forEach(b=>{let i=+b.dataset.time;b.onmouseenter=()=>showTime(i);b.onmouseleave=()=>showTime(tp);b.onfocus=()=>showTime(i);b.onblur=()=>showTime(tp);b.onclick=()=>{tp=tp===i?-1:i;showTime(tp)}});
const clues=['당장 파악할 수 있는 시간과 장소부터 공개합니다. 첫 단계의 두 객실은 조사 순서를 선택할 수 있습니다.','어떤 사건이 어떤 수단으로 일어나는지 접근합니다. 두 번째 단계의 두 객실 역시 조사 순서를 선택할 수 있습니다.','WHY에서 동기를 확인한 뒤 WHO에서 정체를 마주합니다. 마지막에는 지배인의 행동을 판단합니다.'];let cp=0;function clue(i){$('#clue-note').textContent=clues[i];renderRooms(i);$$('[data-clue]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.clue===i)));}$$('[data-clue]').forEach(b=>{let i=+b.dataset.clue;b.onmouseenter=()=>clue(i);b.onmouseleave=()=>clue(cp);b.onfocus=()=>clue(i);b.onblur=()=>clue(cp);b.onclick=()=>{cp=i;clue(i)}});
const rooms=[['room_lv1_When','WHEN · 시간','room_lv2_Where','WHERE · 장소'],['room_lv3_What','WHAT · 사건','room_lv4_How','HOW · 수단'],['room_lv5_Why','WHY · 동기','room_lv6_Who','WHO · 정체']];function renderRooms(i){let r=rooms[i];for(let j=0;j<2;j++){let key=j?'b':'a';let img=$('#room-'+key);img.src='assets/who-exhibit/'+r[j*2]+'.webp';img.alt=r[j*2+1]+' 객실 원본';$('#room-'+key+'-label').textContent=r[j*2+1];}$('#room-pair').dataset.sensitive=String(i>0&&!spoilers);}
const records = $$('#who-design [data-case]');
const recordTriggers = $$('#who-design [data-case-trigger]');
const seal = $('#spoiler-toggle');
const ending = $('#spoiler-detail');
const endingImage = ending.querySelector('img');
let spoilers = false;
const finalChoiceRecord = 2;
let pinnedRecord = finalChoiceRecord;

function setSealed(open) {
  spoilers = open;
  ending.hidden = !open;
  seal.setAttribute('aria-expanded', String(open));
  seal.textContent = open ? '봉인된 기록 접기 ×' : '⌕ 봉인된 결말 기록 · 스포일러';
  if (open) endingImage.src = endingImage.dataset.src;
  else endingImage.removeAttribute('src');
  renderRooms(cp);
}

function showRecord(index) {
  records.forEach((record, i) => {
    const selected = i === index;
    record.classList.toggle('selected', selected);
    record.querySelector('.case-body').hidden = !selected;
    recordTriggers[i].setAttribute('aria-expanded', String(selected));
  });
}

recordTriggers.forEach((button, index) => {
  button.addEventListener('pointermove', event => {
    if (event.pointerType === 'mouse' && !records[index].classList.contains('selected')) showRecord(index);
  });
  button.addEventListener('focus', () => showRecord(index));
  button.addEventListener('click', () => {
    if (index !== 2 && spoilers) setSealed(false);
    const wasPinned = pinnedRecord === index;
    pinnedRecord = wasPinned ? -1 : index;
    if (pinnedRecord < 0 && spoilers) setSealed(false);
    showRecord(pinnedRecord);
  });
  records[index].addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse' && !records[index].contains(document.activeElement)) showRecord(pinnedRecord);
  });
  records[index].addEventListener('focusout', event => {
    if (!records[index].contains(event.relatedTarget) && !records[index].matches(':hover')) showRecord(pinnedRecord);
  });
});
const inspectPhoto = $('#inspect-photo');
inspectPhoto.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse') showRecord(finalChoiceRecord);
});
inspectPhoto.addEventListener('pointerleave', () => {
  if (!inspectPhoto.matches(':focus-visible')) showRecord(pinnedRecord);
});
inspectPhoto.addEventListener('focus', () => showRecord(finalChoiceRecord));
inspectPhoto.addEventListener('blur', () => showRecord(pinnedRecord));
inspectPhoto.addEventListener('click', () => {
  if (spoilers) setSealed(false);
  pinnedRecord = finalChoiceRecord;
  showRecord(finalChoiceRecord);
});
seal.addEventListener('click', () => {
  pinnedRecord = 2;
  const closing = spoilers;
  setSealed(!closing);
  if (closing) {
    const headerBottom = $('.site-head').getBoundingClientRect().bottom;
    const bounds = seal.getBoundingClientRect();
    const nextStage = $('#cats').getBoundingClientRect();
    if (bounds.top < headerBottom || bounds.bottom > innerHeight - 72 ||
        nextStage.top <= innerHeight * .38) {
      seal.scrollIntoView({behavior:'instant', block:'center'});
    }
  }
});
showRecord(finalChoiceRecord);
const media={opening:['실제 오프닝 플레이','opening-actual.mp4','원본 녹화 00:20–00:50 · 무음 편집본 · 실제 실행 영상'],investigation:['실제 조사 플레이','investigation-actual.mp4','원본 녹화 01:55–02:20 · 무음 편집본 · 실제 실행 영상']};const modal=$('#who-video-modal'),clip=$('#clip');let trigger=null;$$('.who-stage [data-video]').forEach(b=>b.onclick=()=>{trigger=b;let v=media[b.dataset.video];$('#video-title').textContent=v[0];$('#video-caption').textContent=v[2];clip.src='assets/who-exhibit/'+v[1];modal.showModal();clip.play().catch(() => {});$('#video-close').focus();});$('#video-close').onclick=()=>modal.close();modal.addEventListener('close',()=>{clip.pause();clip.removeAttribute('src');clip.load();trigger?.focus({preventScroll:true});trigger=null;});modal.addEventListener('cancel',e=>{e.preventDefault();modal.close();});

document.addEventListener('portfolio:stage-leave', ({detail}) => {
  if (detail === 'who' && modal.open) modal.close();
});
