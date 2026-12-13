import {openPdf} from './v45-documents.js';
// The outer page, history and documents remain owned by the portfolio router.
const layout=`<header class="top"><div class="ribbon"></div><div class="memo"></div></header><div class="spread-main"><section aria-label="고정 소개" class="fixed"></section><section aria-label="기록 탐색" class="record-side"><div class="record-label"><strong></strong><span>가름표로 기록 펼치기</span></div><div aria-label="기획 기록" class="tabs" role="tablist"></div><div class="record-paper" id="record" role="tabpanel"><div aria-hidden="true" class="paper-stack"><i></i><i></i><i></i></div><div class="record-inner"></div><div class="record-nav"><button class="record-prev"></button><div class="record-count"></div><button class="record-next"></button></div></div><div aria-live="polite" class="tab-preview record-preview"></div></section></div><dialog><div class="dialog-head"><h3 id="dialog-title"></h3><button class="action close">닫기 ×</button></div><div id="dialog-body"></div></dialog>`;
function bind(scene,setup,index,theme){
 const section=document.getElementById(scene);
 const host=document.createElement('div');
 host.className='folio-host';
 const root=host.attachShadow({mode:'open'});
 root.innerHTML='<link rel="stylesheet" href="folio.css"><link rel="stylesheet" href="'+theme+'.css"><link rel="stylesheet" href="video-editorial-shadow.css"><link rel="stylesheet" href="book-pilot-shadow.css"><div class="folio">'+layout+'</div>';
 splitMemoLines(root.querySelector('.memo'));
 section.append(host);
 const activate=setup(root,index);
 root.addEventListener('keydown',event=>{
   if(event.target.closest('input,select,dialog,.tabs'))event.stopPropagation();
 });
 root.addEventListener('touchstart',event=>{
   if(event.target.closest('button,dialog,input,select,a'))event.stopPropagation();
 },{passive:true});
 root.addEventListener('focusin',event=>{
   const link=event.target.closest('.tab');
   if(link)root.querySelector('.record-preview').setAttribute('aria-live','polite');
 });
 section.classList.add('bound');
 section.setAttribute('aria-label',root.querySelector('h1').textContent);
 section.removeAttribute('aria-labelledby');
 root.addEventListener('click',event=>{
  const a=event.target.closest('a[href^="docs/"]');
  if(!a)return;
  event.preventDefault();
  const key=a.getAttribute('href').split('/')[1];
  openPdf(key,a);
 });
 const sync=()=>activate(section.classList.contains('stage-current'));
 new MutationObserver(sync).observe(section,{attributes:true,attributeFilter:['class']});sync();
}
import setup0 from './creative-notes.js';
['tarot', 'bot', 'story'].forEach((id,i)=>bind(id,setup0,i,'creative-notes'));
import setup1 from './experience-notes.js';
['professional','player','player-social','archive'].forEach((id,i)=>bind(id,setup1,i,'experience-notes'));
// 강조 쪽지 문구를 의미 단위 두 줄로 나눔(문구 불변, 줄 구분 span만 추가)
function splitMemoLines(memo){
 if(!memo)return;
 const run=()=>{const d=memo.querySelector(':scope > div');if(!d||d.dataset.split)return;
  const nodes=[...d.childNodes].filter(n=>n.nodeType===3);const text=nodes.map(n=>n.textContent).join('').trim();const words=text.split(/\s+/);if(words.length<2)return;
  let best=1,score=1e9;for(let i=1;i<words.length;i++){const left=words.slice(0,i).join(' ');const s=Math.abs(left.length-text.length/2)-(/(과|와|을|를|에서|으로|의|·)$/.test(words[i-1])?4:0);if(s<score){score=s;best=i}}
  d.dataset.split='1';nodes.forEach(n=>n.remove());const a=document.createElement('span'),b=document.createElement('span');a.className=b.className='memo-line';a.textContent=words.slice(0,best).join(' ');b.textContent=words.slice(best).join(' ');d.append(a,' ',b)};
 new MutationObserver(run).observe(memo,{childList:true,subtree:true});run();
}
