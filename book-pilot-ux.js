// V5.3 사용성 보정 (사용자 요청 2026-12-13)
// 1) 대표작 목차: 제목 버튼뿐 아니라 행 전체를 눌러도 오른쪽 전시가 바뀌게 함
// 2) 위 내용과 겹치는 '원본 기록' 접기 영역 숨김(삭제가 아니라 숨김, 내용은 DOM에 유지)
(() => {
  const HIDE = ['초기 콘셉트와 최종 콘셉트 원본 기록', '제작 단계별 원본 기록', '날짜별 원본 기록'];

  document.addEventListener('click', event => {
    const row = event.target.closest('#works article');
    if (!row || event.target.closest('a, button')) return;
    const pick = row.querySelector(':scope button');
    if (pick) pick.click();
  });

  const hideDup = () => {
    document.querySelectorAll('#cats details.record-original, #who details.record-original').forEach(d => {
      const t = d.querySelector('summary')?.textContent.trim() || '';
      if (HIDE.some(h => t.includes(h))) d.hidden = true;
    });
  };
  let q = 0;
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; hideDup(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  hideDup();
})();

// 3) 하단 버튼: 왼쪽 = 방금 보던 페이지로 돌아가기, 오른쪽 = 다음 큰 장(대목차)으로 이동
(() => {
  const NAMES = { '#map': '월드맵', '#identity': '자기소개', '#philosophy': '기획 관점', '#works': '대표작', '#tarot': '창작 경험', '#professional': '실무 경험', '#player': '게임 경험', '#archive': '모아보기' };
  const trail = [];
  const here = () => location.hash || '#map';
  trail.push(here());
  addEventListener('hashchange', () => { if (trail[trail.length - 1] !== here()) trail.push(here()); if (trail.length > 60) trail.shift(); });
  const tabs = () => [...document.querySelectorAll('nav[aria-label="책갈피"] a.book-tab')];
  const nextChapter = () => {
    const t = tabs(); const i = t.findIndex(a => a.classList.contains('active'));
    return i >= 0 && i < t.length - 1 ? t[i + 1].getAttribute('href') : null;
  };
  const set = (el, txt) => { if (el && el.textContent !== txt) el.textContent = txt; };
  const label = () => {
    const nx = document.getElementById('next'), pv = document.getElementById('prev');
    const n = nextChapter();
    if (nx && n) { set(nx.querySelector('span'), '다음 장'); set(nx.querySelector('b'), NAMES[n] || nx.querySelector('b').textContent); }
    else if (nx) set(nx.querySelector('span'), '다음 페이지');
    if (trail[trail.length - 1] !== here()) trail.push(here());
    if (pv && trail.length > 1) { set(pv.querySelector('span'), '돌아가기'); set(pv.querySelector('b'), '이전 페이지'); }
    else if (pv) set(pv.querySelector('span'), '이전 페이지');
  };
  document.addEventListener('click', e => {
    const nx = e.target.closest('#next'), pv = e.target.closest('#prev');
    if (nx) { const n = nextChapter(); if (n) { e.preventDefault(); e.stopImmediatePropagation(); location.hash = n; } }
    else if (pv && (trail[trail.length - 1] !== here() && trail.push(here()), trail.length > 1)) { e.preventDefault(); e.stopImmediatePropagation(); trail.pop(); const back = trail.pop(); location.hash = back; }
  }, true);
  let q = 0;
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; label(); }); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  addEventListener('hashchange', () => requestAnimationFrame(label));
})();

// 4) 기획 관점: 세부 사례 화면에 '네 가지 기획 관점으로' 돌아가기 버튼
(() => {
  const add = () => {
    document.querySelectorAll('#philosophy > .s03-case-grid').forEach(p => {
      if (p.querySelector(':scope > .bp-back')) return;
      const a = document.createElement('a'); a.className = 'bp-back'; a.href = '#philosophy'; a.textContent = '← 네 가지 기획 관점으로';
      p.prepend(a);
    });
  };
  let q = 0;
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; add(); }); }).observe(document.documentElement, { childList: true, subtree: true });
  add();
})();
