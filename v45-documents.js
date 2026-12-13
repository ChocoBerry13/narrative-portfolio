const id = name => document.getElementById(name);
const {documents} = JSON.parse(id('v44-data').textContent);
const keys = new Map(Object.entries(documents).map(([key, doc]) => [doc.url, key]));
const reader = id('pdf-reader');
const thumbs = id('pdf-thumbs');
const viewport = id('pdf-viewport');
const image = id('pdf-page');
const number = id('pdf-number');
const save = id('pdf-download');
let state;
let opener;
let returnScroll;

function pageUrl(meta, page, thumbnail = false) {
  return meta.preview.base + (thumbnail ? 'thumb-' : '') + String(page).padStart(3, '0') + '.webp';
}

function fitPage() {
  if (!state || !image.naturalWidth) return;
  const styles = getComputedStyle(viewport);
  const width = viewport.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight);
  const height = viewport.clientHeight - parseFloat(styles.paddingTop) - parseFloat(styles.paddingBottom);
  const fitted = state.fit === "width" ? width : Math.min(width, height * image.naturalWidth / image.naturalHeight);
  image.style.width = Math.max(1, Math.round(fitted * state.zoom)) + 'px';
  id('pdf-zoom').textContent = Math.round(state.zoom * 100) + '%';
  id('pdf-fit').setAttribute('aria-pressed', String(state.fit === 'page'));
  id('pdf-fit-width').setAttribute('aria-pressed', String(state.fit === 'width'));
}

function setPage(value) {
  if (!state) return;
  const pages = state.meta.preview.pages;
  state.page = Math.min(pages, Math.max(1, Math.round(Number(value) || 1)));
  const page = state.page;
  image.src = pageUrl(state.meta, page);
  image.alt = state.meta.title + ' ' + page + '쪽';
  number.value = page;
  id('pdf-prev').disabled = page === 1;
  id('pdf-next').disabled = page === pages;
  viewport.scrollTo({top:0,left:0});
  for (const button of thumbs.children) {
    button.setAttribute('aria-current', String(Number(button.dataset.page) === page));
  }
  const outer = thumbs.getBoundingClientRect();
  const selected = thumbs.children[page - 1].getBoundingClientRect();
  if (selected.left < outer.left || selected.right > outer.right) thumbs.scrollLeft += selected.left - outer.left;
  if (selected.top < outer.top || selected.bottom > outer.bottom) thumbs.scrollTop += selected.top - outer.top;
  if (image.complete) fitPage();
}

export function openPdf(key, trigger) {
  const meta = documents[key];
  opener = trigger;
  returnScroll = scrollY;
  state = {meta, page:1, zoom:1, fit:"width"};
  id('pdf-title').textContent = meta.title;
  id('pdf-notice').textContent = '최신 지정본 · 원본 PDF';
  id('pdf-total').textContent = '/ ' + meta.preview.pages;
  number.max = meta.preview.pages;
  const pages = document.createDocumentFragment();
  for (let page = 1; page <= meta.preview.pages; page++) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.page = page;
    button.setAttribute('aria-label', page + '쪽 보기');
    const thumb = document.createElement('img');
    thumb.alt = '';
    thumb.loading = 'lazy';
    thumb.src = pageUrl(meta, page, true);
    const caption = document.createElement('small');
    caption.textContent = page;
    button.append(thumb, caption);
    pages.append(button);
  }
  thumbs.replaceChildren(pages);
  id('pdf-native').href = meta.preview.base + 'source.pdf';
  save.href = id('pdf-native').href;
  save.download = meta.title + '.pdf';
  reader.showModal();
  setPage(1);
  id('pdf-close').focus({preventScroll:true});
}

function dressLinks(dialog) {
  for (const link of dialog.querySelectorAll('a[href^="https:"]')) {
    const key = keys.get(link.getAttribute('href'));
    const meta = documents[key];
    if (!meta?.preview) continue;
    link.dataset.pdf = key;
    link.href = meta.preview.base + 'source.pdf';
    link.classList.add('doc-chip');
    if (!key.endsWith('-original')) link.classList.add('doc-primary');
    const icon = document.createElement('img');
    icon.className = 'ui-icon';
    icon.alt = '';
    icon.src = 'assets/ui-pdf.svg';
    link.title = meta.title;
    link.setAttribute('aria-label', meta.title);
    link.replaceChildren(icon, key.endsWith('-original') ? '원안' : '기획서');
  }
}
for (const dialog of document.querySelectorAll('dialog:not(#pdf-reader)')) {
  new MutationObserver(() => dressLinks(dialog)).observe(dialog, {childList:true, subtree:true});
}

document.addEventListener('click', event => {
  const link = event.target.closest('a[data-pdf], dialog a[href^="https:"]');
  if (!link || link.closest('#archive') || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  const key = link.dataset.pdf || keys.get(link.getAttribute('href'));
  if (!documents[key]?.preview) return;
  event.preventDefault();
  openPdf(key, link);
});
thumbs.addEventListener('click', event => {
  const button = event.target.closest('[data-page]');
  if (button) setPage(button.dataset.page);
});
image.addEventListener('load', fitPage);
id('pdf-close').onclick = () => reader.close();
id('pdf-prev').onclick = () => state && setPage(state.page - 1);
id('pdf-next').onclick = () => state && setPage(state.page + 1);
number.onchange = () => setPage(number.value);
number.addEventListener('keydown', event => {
  if (event.key !== 'Enter') return;
  setPage(number.value);
  viewport.focus({preventScroll:true});
});
function zoom(value) {
  if (!state) return;
  state.zoom = Math.min(2.5, Math.max(.75, value));
  fitPage();
}
id('pdf-fit').onclick = () => { if(state){state.fit='page';zoom(1);} };
id('pdf-fit-width').onclick = () => { if(state){state.fit='width';zoom(1);} };
id('pdf-minus').onclick = () => state && zoom(state.zoom - .25);
id('pdf-plus').onclick = () => state && zoom(state.zoom + .25);
reader.addEventListener('keydown', event => {
  if (!state || event.target.matches('input') || !['ArrowRight', 'ArrowLeft'].includes(event.key)) return;
  event.preventDefault();
  setPage(state.page + (event.key === 'ArrowRight' ? 1 : -1));
});
save.addEventListener('click', async event => {
  event.preventDefault();
  if (save.getAttribute('aria-disabled') === 'true') return;
  const notice = id('pdf-notice');
  const name = save.download;
  save.setAttribute('aria-disabled', 'true');
  try {
    const response = await fetch(save.href);
    if (!response.ok) throw new Error('PDF unavailable');
    const blob = URL.createObjectURL(await response.blob());
    const download = document.createElement('a');
    download.href = blob;
    download.download = name;
    download.click();
    setTimeout(() => URL.revokeObjectURL(blob), 60000);
  } catch {
    notice.textContent = '저장을 완료하지 못했습니다. 원본 열기에서 다시 시도하세요.';
  } finally {
    save.removeAttribute('aria-disabled');
  }
});
reader.addEventListener('close', () => {
  state = null;
  image.removeAttribute('src');
  thumbs.replaceChildren();
  opener?.focus({preventScroll:true});
  window.scrollTo({top:returnScroll,behavior:'instant'});
  opener = null;
});
new ResizeObserver(fitPage).observe(viewport);
