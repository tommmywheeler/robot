/* Every experiment is one page. Add a line here and it shows up as a tab on all of them. */
const TABS = [
  ['index.html', 'Control panel'],
  ['icons.html', 'Icons'],
  ['ultra.html', 'Ultra'],
  ['brand.html', 'Brand visuals'],
  ['colour.html', 'Colour'],
  ['full.html', 'Full colour'],
  ['more.html', 'Round two'],
  ['three.html', 'Round three'],
  ['four.html', 'Round four'],
  ['five.html', 'Data layer'],
  ['six.html', 'Simple systems'],
  ['seven.html', 'Multicolour'],
  ['night.html', '1–250'],
  ['next.html', '251–500'],
  ['picks.html', 'Picks'],
  ['picks2.html', 'Picks 2'],
  ['marks.html', 'Marks'],
  ['logo.html', 'Logo'],
  ['shape.html', 'Triangle'],
  ['styles.html', 'Style tests'],
  ['experiments.html', 'Experiments'],
  ['keyboard.html', 'Keyboard'],
  ['watch.html', 'Watches you'],
  ['touch.html', 'Touches the cursor'],
  ['button.html', 'Sign up button'],
];
{
  const here = location.pathname.split('/').pop() || 'index.html', nav = document.querySelector('#tabs');
  nav.setAttribute('aria-label', 'Experiments');
  for (const [href, name] of TABS) {
    const a = document.createElement('a');
    a.href = href; a.textContent = name;
    if (href === here || href === here + '.html') a.setAttribute('aria-current', 'page');
    nav.append(a);
  }
  /* on a phone the tabs scroll sideways, so start with the current one in view */
  const on = nav.querySelector('[aria-current]');
  if (on) nav.scrollLeft = on.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
}
/* no 3D available: say so rather than sit on a blank screen */
addEventListener('load', () => {
  const stage = document.querySelector('#stage');
  if (window.BOT || !stage) return;
  const p = document.querySelector('#load') || stage.appendChild(document.createElement('p'));
  stage.classList.add('in');
  p.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;margin:0;padding:24px;text-align:center;color:#f4f2ee;background:#305b6a;font:17px/1.4 Agrandir,Arial,sans-serif';
  p.textContent = "This browser can't show 3D right now. Try an up-to-date Chrome, Edge or Safari with graphics acceleration turned on.";
});
