const v1Hash = /^#p(?:1[01]|[1-9])(?:-[a-z0-9]+)?$/;
function openLegacyLocation() {
  if (v1Hash.test(location.hash)) {
    location.replace(new URL('./v1/' + location.hash, location.href));
  }
}

window.addEventListener('hashchange', openLegacyLocation);
openLegacyLocation();

const mobile = matchMedia('(max-width: 700px)');
const menu = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  navigation.hidden = mobile.matches && !open;
}

function updateLayout() {
  menu.hidden = !mobile.matches;
  setMenu(false);
}

menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navigation.addEventListener('click', event => {
  const link = event.target.closest('a');
  if (mobile.matches && link) {
    setMenu(false);
    const section = document.querySelector(link.hash);
    section.setAttribute('tabindex', '-1');
    section.focus({ preventScroll: true });
  }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
mobile.addEventListener('change', updateLayout);
updateLayout();
