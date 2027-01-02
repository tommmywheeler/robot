/* Marks every page with a fingerprint of the files it loads, so a fresh deploy never mixes with an old cached copy. Runs as part of the build. */
const fs = require('fs'), crypto = require('crypto');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(d + '/' + f.name) : [d + '/' + f.name]);
/* the experiments page loads every set in experiments/sets */
{ const p = 'experiments.html', l = fs.readdirSync('experiments/sets').filter(f => f.endsWith('.js')).sort(); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/<!--sets-->[\s\S]*<!--\/sets-->/, '<!--sets-->' + l.map(f => `<script src="experiments/sets/${f}"></script>`).join('') + '<!--/sets-->')); }
const h = crypto.createHash('sha1');
for (const f of ['shared', 'panel', 'keyboard', 'watch', 'touch', 'icons', 'button', 'ultra', 'brand', 'logo', 'colour', 'full', 'marks', 'more', 'three', 'four', 'five', 'six', 'seven', 'night', 'next', 'picks', 'picks2', 'shape', 'styles', 'experiments'].flatMap(walk).sort()) h.update(f).update(fs.readFileSync(f));
const v = h.digest('hex').slice(0, 8);
for (const f of fs.readdirSync('.').filter(f => f.endsWith('.html'))) {
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/<script>window\.V=.*?<\/script>\n?/, '').replace(/(src|href)="((?:shared|panel|keyboard|watch|touch|icons|button|ultra|brand|logo|colour|full|marks|more|three|four|five|six|seven|night|next|picks|picks2|shape|styles|experiments)\/[^"?]+\.(?:js|css))(?:\?v=\w+)?"/g, `$1="$2?v=${v}"`);
  s = s.replace('<script ', `<script>window.V='?v=${v}'</script>\n<script `);
  fs.writeFileSync(f, s);
}
console.log('stamped', v);
