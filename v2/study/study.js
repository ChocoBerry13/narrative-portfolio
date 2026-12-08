const backLink = document.querySelector('[data-back]');
try {
  const previousPage = new URL(document.referrer);
  const home = new URL('../', location.href);
  const id = previousPage.origin === home.origin
    && (previousPage.pathname === home.pathname || previousPage.pathname === home.pathname + 'index.html')
    && sessionStorage.getItem('narrative-v2:return');
  if (id && /^(identity|philosophy|works|creative|professional|player|archive)$/.test(id)) backLink.href = '../#' + id;
} catch {}

const imageDialog = document.querySelector('.study-dialog');
const enlarged = imageDialog.querySelector('img');
let imageTrigger = null;
document.addEventListener('click', event => {
  const button = event.target.closest('[data-zoom]');
  if (!button) return;
  const source = button.closest('figure').querySelector('img');
  enlarged.src = source.currentSrc || source.src;
  enlarged.alt = source.alt;
  imageTrigger = button;
  imageDialog.showModal();
});
imageDialog.querySelector('[data-close]').addEventListener('click', () => imageDialog.close());
imageDialog.addEventListener('close', () => imageTrigger?.focus({ preventScroll: true }));

for (const widget of document.querySelectorAll('[data-hotspots]')) {
  const buttons = [...widget.querySelectorAll('[data-point]')];
  const notes = [...widget.querySelectorAll('[data-point-text]')];
  for (const [i,button] of buttons.entries()) {
    button.addEventListener('click', () => {
      buttons.forEach((item,index) => item.setAttribute('aria-pressed', String(i === index)));
      notes.forEach((note,index) => note.hidden = index !== i);
    });
  }
}

const query = document.querySelector('#game-query');
if (query) {
  const genre = document.querySelector('#game-genre');
  const total = document.querySelector('#game-total');
  const empty = document.querySelector('#game-empty');
  const rows = [...document.querySelectorAll('.game-table tbody tr')];
  function filterGames() {
    const word = query.value.trim().toLocaleLowerCase('ko');
    let matches = 0;
    for (const row of rows) {
      const [name, category, record] = [...row.cells].map(cell => cell.textContent);
      const match = (!genre.value || genre.value === category)
        && (!word || (name + ' ' + record).toLocaleLowerCase('ko').includes(word));
      row.hidden = !match;
      if (match) matches++;
    }
    total.textContent = matches + '건';
    empty.hidden = matches !== 0;
  }
  query.addEventListener('input', filterGames);
  genre.addEventListener('change', filterGames);
  filterGames();
}
