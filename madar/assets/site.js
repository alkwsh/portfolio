for (const group of document.querySelectorAll('[data-tabs]')) {
  const tabs = [...group.querySelectorAll('[role="tab"]')];
  function select(tab) {
    for (const item of tabs) {
      const selected = item === tab;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
    }
  }
  for (const [index, tab] of tabs.entries()) {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const forward = document.dir === 'rtl' ? -1 : 1;
      const keys = { ArrowRight:index+forward, ArrowLeft:index-forward, Home:0, End:tabs.length-1 };
      if (!(event.key in keys)) return;
      event.preventDefault();
      const next = tabs[(keys[event.key]+tabs.length)%tabs.length];
      select(next);
      next.focus();
    });
  }
  select(tabs[0]);
  group.setAttribute('data-ready','');
}
const languageLink = document.querySelector('[data-language]');
if (languageLink) {
  const update = () => { languageLink.hash = location.hash; };
  update();
  window.addEventListener('hashchange', update);
}
