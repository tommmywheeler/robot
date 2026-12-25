# Experiments

Small visual tests on one even pixel grid. Open `experiments.html`.

- `sets/` the experiments, a couple of dozen per file. Every file in here is picked up by the build
- `lab.js` the grid, the palettes (`Z.brand`, `Z.researchL` and so on) and the pointer
- `app.js` the page: subjects (`PAGES`), the Start here shortlist (`PICKS`) and the index pictures (`COVERS`)
- `pics.js` the subjects and the points a model would look at
- Pictures and videos are in `styles/media/`

## Adding one

Add a line to a file in `sets/`, or make a new file:

```js
X(716, 'colour', 'Plain name', { pic: 'octopus' }, (g, t, m) => {
  g.each((x, y, light) => g.T(x, y, Z.heat(q(light, 6))));
});
```

- The number must be new. Numbers never change, so they can be used as references
- The second value is the page: a key from `PAGES`
- Options: `pic` the subject (`v:wind` for a video), `more` extra subjects, `across` tiles across, `anim:1` if it moves, `mouse:1` if it follows the pointer, `button:1` for a button, `replay:1` for a fade that restarts on hover, `wide:1` for a page hero
- `g.T(x, y, colour)` fills a tile. `g.G(x, y, 'dot', colour, size)` draws a mark in one

Then run `npm run build` and push.
