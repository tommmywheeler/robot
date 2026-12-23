/* Marks every page with a fingerprint of the files it loads, so a fresh deploy never mixes with an old cached copy. Runs as part of the build. */
const fs = require('fs'), crypto = require('crypto');
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(d + '/' + f.name) : [d + '/' + f.name]);
const h = crypto.createHash('sha1');
for (const f of ['shared', 'panel', 'keyboard', 'watch', 'touch', 'icons', 'button', 'styles'].flatMap(walk).sort()) h.update(f).update(fs.readFileSync(f));
const v = h.digest('hex').slice(0, 8);
for (const f of fs.readdirSync('.').filter(f => f.endsWith('.html'))) {
  let s = fs.readFileSync(f, 'utf8');
  s = s.replace(/<script>window\.V=.*?<\/script>\n?/, '').replace(/(src|href)="((?:shared|panel|keyboard|watch|touch|icons|button|styles)\/[^"?]+\.(?:js|css))(?:\?v=\w+)?"/g, `$1="$2?v=${v}"`);
  s = s.replace('<script ', `<script>window.V='?v=${v}'</script>\n<script `);
  fs.writeFileSync(f, s);
}
console.log('stamped', v);
