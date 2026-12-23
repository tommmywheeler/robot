/* Every experiment is one page. Add a line here and it shows up as a tab on all of them. */
const TABS = [
  ['index.html', 'Control panel'],
  ['keyboard.html', 'Keyboard'],
  ['watch.html', 'Watches you'],
  ['touch.html', 'Touches the cursor'],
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
}
