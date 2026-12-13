/* Phone-only secondary route links; existing router owns destinations/state. No cloned handlers. */
const phone = matchMedia('(min-width:301px) and (max-width:600px)');
const groups = [
 [['works','대표작'],['who','Who Am I'],['cats','야옹이는 못말려!'],['dawn','황금의 유산'],['dungeon','던전밥']],
 [['tarot','타로 창작'],['bot','콘셉트 봇'],['story','창작 캐릭터']],
 [['player','게임 분석'],['player-social','레이드·TRPG']]
];
function mountVideoEditorial(){
 const railLabels=['지도','소개','관점','작품','창작','실무','경험','서재'];
 for(const link of document.querySelectorAll('.book-index .book-tab[data-book-group]')){
  if(link.querySelector('.video-rail-label'))continue;
  const short=document.createElement('span');short.className='video-rail-label';short.setAttribute('aria-hidden','true');short.textContent=railLabels[Number(link.dataset.bookGroup)];link.append(short);
 }
 for (const group of groups) for(const [id] of group){
  const scene=document.getElementById(id);if(!scene)continue;
  const shadow=scene.querySelector('.folio-host')?.shadowRoot;
  const root=shadow?.querySelector('.folio')||scene;
  if(root.querySelector('.video-scene-nav'))continue;
  const nav=document.createElement('nav');nav.className='video-scene-nav';nav.setAttribute('aria-label','장 내 전시 이동');
  for(const [route,label] of group){const a=document.createElement('a');a.href='#'+route;a.textContent=label;if(route===id)a.setAttribute('aria-current','page');nav.append(a)}
  const band=root.querySelector(shadow?'.top':'.v51-titleband');
  if(band)band.after(nav);else root.prepend(nav);
 }
 const map=document.querySelector('#map');const band=map?.querySelector('.v51-titleband');
 if(band&&!map.querySelector('.video-map-quick')){const a=document.createElement('a');a.className='video-map-quick';a.href='#works';a.textContent='대표작 4편 바로 보기 →';(map.querySelector('#map-title')||band).after(a)}
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountVideoEditorial);else mountVideoEditorial();
// Closed shadow roots are not touched; no global click interception of document/PDF/video controls.
