/* Only adds one decorative grid sibling. No reparenting; no router/scene changes. */
(()=>{
 function mount(){
  const b=document.body;if(!b?.matches('.book-study.book-v51'))return;
  const main=b.querySelector(':scope > #main'),rail=b.querySelector(':scope > .book-index'),footer=b.querySelector(':scope > .journey'),top=b.querySelector(':scope > .top');
  if(!main||!rail||!footer||!top){console.warn('[V5.1 shell] DOM contract mismatch; no changes.');return;}
  if(!b.querySelector(':scope > .v51-shell-frame')){
   const frame=document.createElement('div');frame.className='v51-shell-frame';frame.setAttribute('aria-hidden','true');main.before(frame);
  }
  b.classList.add('v51-shell-repair');
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
