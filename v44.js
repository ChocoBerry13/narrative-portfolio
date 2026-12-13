import { mountPhilosophy, mountWorks } from './editorial-03.js';
import { philosophyEssayHeads } from './editorial-03-data.js';
import { mountEditorialIdentity } from './editorial-identity.js';

const identity = document.querySelector('.v44-identity');
const philosophy = document.querySelector('.v44-philosophy');
const {identity: profile, essays} = JSON.parse(document.querySelector('#v44-data').textContent);
const reader = philosophy.querySelector('.reader');
const readerBody = reader.querySelector('.reader-body');
const essaySteps = [...reader.querySelectorAll('[data-essay-step]')];

let essayIndex = 0, returnFocus = null, returnScroll = 0;
const readerHome = reader.parentElement;
const essayHeader = reader.querySelector('.reader-top');
const essayKicker = essayHeader.querySelector('span');
const essayClose = essayHeader.querySelector('button');
const essayCloseLabel = essayClose.textContent;
const essayFooter = reader.querySelector('.reader-bottom');
const scrollSheet = document.createElement('div');
scrollSheet.className = 'rev21-scroll-sheet';
const scrollTabs = document.createElement('nav');
scrollTabs.className = 'rev21-essay-chapters';
scrollTabs.setAttribute('aria-label', '자기소개서 챕터');
const scrollTitle = document.createElement('strong');
scrollTitle.id = 'editorial-essay-title';
const scrollTabButtons = essays.map(({title}, index) => {
  const button = document.createElement('button');
  button.className = 'rev21-label';
  button.type = 'button';
  button.textContent = title;
  button.setAttribute('aria-controls', 'editorial-essay-body');
  button.addEventListener('click', () => displayEssay(index, button));
  scrollTabs.append(button);
  return button;
});

function roll(side) {
  const element = document.createElement('div');
  element.className = `rev21-scroll-roll rev21-scroll-${side}`;
  element.setAttribute('aria-hidden', 'true');
  return element;
}
const scrollTopRoll = roll('top');
const scrollBottomRoll = roll('bottom');

function applyEssayScroll() {
  reader.classList.add('is-scroll');
  reader.setAttribute('aria-labelledby', scrollTitle.id);
  readerBody.id = 'editorial-essay-body';
  essayKicker.replaceWith(scrollTitle);
  essayClose.classList.add('rev21-label');
  essayClose.textContent = '닫기 ×';
  essaySteps.forEach(button => button.classList.add('rev21-label'));
  scrollSheet.append(essayHeader, scrollTabs, readerBody, essayFooter);
  reader.append(scrollTopRoll, scrollSheet, scrollBottomRoll);
}

function removeEssayScroll() {
  reader.classList.remove('is-scroll');
  reader.removeAttribute('aria-labelledby');
  readerBody.removeAttribute('id');
  scrollTitle.replaceWith(essayKicker);
  essayClose.classList.remove('rev21-label');
  essayClose.textContent = essayCloseLabel;
  essaySteps.forEach(button => button.classList.remove('rev21-label'));
  reader.replaceChildren(essayHeader, readerBody, essayFooter);
}

const essayEmphasis = [[1,3],[1,4],[6],[4]];

function displayEssay(index, control) {
  essayIndex = index;
  const essay = essays[index];
  const title = document.createElement('h2');
  title.textContent = essay.title;
  const scrollMode = reader.classList.contains('is-scroll');
  // V5.3: 원문 앞에 자기소개서의 주제부(주제·캐치프레이즈·강조 문장)를 함께 표시
  const head = philosophyEssayHeads[index];
  const lead = [];
  if (head) {
    const box = document.createElement('header');
    box.className = 'essay-head';
    const topic = document.createElement('p'); topic.className = 'essay-topic'; topic.textContent = `0${index + 1} · ${head.topic}`;
    const line = document.createElement('h3'); line.className = 'essay-headline'; line.textContent = head.headline;
    const note = document.createElement('p'); note.className = 'essay-lead'; note.textContent = head.lead;
    box.append(topic, line, note);
    lead.push(box);
  }
  readerBody.replaceChildren(...(scrollMode ? [] : [title]), ...lead, ...essay.paragraphs.map((paragraph, paragraphIndex) => {
    const node = document.createElement('p');
    node.textContent = paragraph;
    if (essayEmphasis[index].includes(paragraphIndex)) node.classList.add('essay-emphasis');
    return node;
  }));
  if (scrollMode) {
    scrollTitle.textContent = essay.title;
    scrollTabButtons.forEach((button, number) => button.setAttribute('aria-pressed', String(number === index)));
  }
  if (!reader.open) reader.showModal();
  readerBody.scrollTop = 0;
  reader.querySelector('.reader-bottom span').textContent = `${index + 1} / ${essays.length}`;
  essaySteps.forEach(button => {
    const next = index + Number(button.dataset.essayStep);
    button.disabled = next < 0 || next >= essays.length;
  });
  const focus = scrollMode && control
    ? (control.disabled ? scrollTabButtons[index] : control)
    : readerBody;
  focus.focus({preventScroll:true});
}

reader.addEventListener('close', () => {
  if (reader.classList.contains('is-scroll')) {
    removeEssayScroll();
    if (reader.parentElement !== readerHome) readerHome.append(reader);
  }
  returnFocus?.focus({preventScroll:true});
  window.scrollTo({top:returnScroll,behavior:'instant'});
  returnFocus = null;
});

essaySteps.forEach(button => button.addEventListener('click',() => displayEssay(essayIndex + Number(button.dataset.essayStep), button)));
reader.querySelector('.close-reader').addEventListener('click',() => reader.close());

function openScroll(scene, index, trigger) {
  if (reader.open) return;
  returnFocus = trigger;
  returnScroll = scrollY;
  if (reader.parentElement !== scene) scene.append(reader);
  applyEssayScroll();
  displayEssay(index);
}

document.addEventListener('portfolio:stage-leave', event => {
  if (reader.open && reader.parentElement.id === event.detail) reader.close();
});

document.addEventListener('portfolio:opening-route', event => {
  const {key, index} = event.detail;
  if (key === 'philosophy' && index >= 5) {
    const essay = Math.min(index - 5, essays.length - 1);
    const trigger = philosophy.querySelector(`[data-essay-chapter="${essay}"]`);
    openScroll(philosophy, essay, trigger);
  }
});

window.addEventListener('DOMContentLoaded', () => {
  mountEditorialIdentity(identity, profile, trigger => openScroll(identity, 0, trigger));
  mountPhilosophy(philosophy, (index, trigger) => openScroll(philosophy, index, trigger));
  mountWorks(document.querySelector('#works'));
});
