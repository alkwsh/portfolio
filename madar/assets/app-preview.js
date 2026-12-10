const demo = document.querySelector('[data-demo]');
const turns = [...demo.querySelectorAll('.turn')];
const buttons = [...document.querySelectorAll('[data-example]')];
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const bubbleTexts = turns.map(turn => turn.querySelector('.bubble').textContent);
const answers = turns.map(turn => turn.querySelector('.answer').textContent);
let current = 0;
let frame = 0;
let animations = [];
let userHasPlayed = false;

function reveal(element) {
  if (!element.animate || motion.matches) return;
  const animation = element.animate(
    [{ opacity: 0, transform: 'translateY(4px)' }, { opacity: 1, transform: 'translateY(0)' }],
    { duration: 220, easing: 'cubic-bezier(.19,.78,.24,1)' }
  );
  animations.push(animation);
}

function showExample(index, animate, announce) {
  cancelAnimationFrame(frame);
  animations.forEach(animation => animation.cancel());
  animations = [];
  current = index;
  turns.forEach((turn, i) => { turn.hidden = i !== index; });
  buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  demo.querySelector('[data-count]').textContent = String(index + 1).padStart(2, '0');
  demo.querySelector('.thread').scrollTop = 0;
  const turn = turns[index];
  const question = turn.querySelector('.bubble');
  const response = turn.querySelector('.response');
  const answer = turn.querySelector('.answer');
  const source = turn.querySelector('.source-stack');
  const byline = turn.querySelector('.byline');
  const status = demo.querySelector('[data-status]');
  const originalName = demo.querySelector('.screen-head').textContent.trim();
  const finish = () => {
    question.textContent = bubbleTexts[index];
    answer.textContent = answers[index];
    byline.lastChild.textContent = originalName;
    response.hidden = false;
    source.hidden = false;
    turn.removeAttribute('aria-busy');
    status.textContent = announce ? demo.dataset.answered : '';
  };
  if (!animate || motion.matches) { finish(); return; }
  turn.setAttribute('aria-busy', 'true');
  status.textContent = '';
  question.textContent = '';
  response.hidden = true;
  source.hidden = true;
  answer.textContent = '';
  byline.lastChild.textContent = demo.dataset.search;
  const promptWords = bubbleTexts[index].split(/\s+/);
  const answerWords = answers[index].split(/\s+/);
  let opened = false;
  let answering = false;
  let questionLength = -1;
  let answerLength = -1;
  const start = performance.now();
  function step(now) {
    const elapsed = now - start;
    const q = Math.min(promptWords.length, 1 + Math.floor(elapsed / 45));
    if (q !== questionLength) { question.textContent = promptWords.slice(0, q).join(' '); questionLength = q; }
    const wait = elapsed - promptWords.length * 45;
    if (wait >= 0 && !opened) { response.hidden = false; reveal(response); opened = true; }
    if (wait >= 340) {
      if (!answering) { byline.lastChild.textContent = originalName; answering = true; }
      const n = Math.min(answerWords.length, 3 + 3 * Math.floor((wait - 340) / 54));
      if (n !== answerLength) { answer.textContent = answerWords.slice(0,n).join(' '); answerLength = n; }
      if (n === answerWords.length) { finish(); reveal(source); return; }
    }
    frame = requestAnimationFrame(step);
  }
  frame = requestAnimationFrame(step);
}

function choose(index) { userHasPlayed = true; showExample(index, true, true); }
buttons.forEach((button, index) => button.addEventListener('click', () => choose(index)));
demo.querySelector('[data-next]').addEventListener('click', () => choose((current + 1) % turns.length));
document.querySelector('[data-replay]').addEventListener('click', () => choose(current));
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      observer.disconnect();
      if (!userHasPlayed) showExample(current, true, false);
    }
  }, {threshold:.35});
  observer.observe(demo);
}
motion.addEventListener('change', () => { if (motion.matches) showExample(current, false, false); });
document.addEventListener('visibilitychange', () => { if (document.hidden) showExample(current, false, false); });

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
  tabs.forEach((tab,index) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', event => {
      const forward = document.dir === 'rtl' ? -1 : 1;
      const positions = {ArrowRight:index+forward, ArrowLeft:index-forward, Home:0, End:tabs.length-1};
      if (!(event.key in positions)) return;
      event.preventDefault();
      const next = tabs[(positions[event.key]+tabs.length)%tabs.length];
      select(next);
      next.focus();
    });
  });
  select(tabs[0]);
  group.setAttribute('data-ready','');
}
const language = document.querySelector('[data-language]');
function updateLanguageLink() { language.hash = location.hash; }
window.addEventListener('hashchange', updateLanguageLink);
updateLanguageLink();
document.documentElement.classList.add('enhanced');
