# Robot

A real-time 3D robot in a workshop, seen through a number-tile filter. Each experiment is its own page, with tabs along the top.

| Page | What it does |
|---|---|
| `index.html` | **Control panel.** The robot follows the cursor, with every part of the filter adjustable: pixels, colour, numbers, tracking, surface and scene. Looks can be shuffled, shared as a link, and saved as PNG or video |
| `icons.html` | **Icons.** The robot in flat colour with an icon for every tone, on the pixels or instead of them. Thirty looks (18 of them squares with a plus of adjustable thickness or a dot), a short control panel, and the Sign up button as a switch |
| `ultra.html` | **Ultra.** Twelve purple and light blue palettes across the live robot, seven films and sixteen stills, with a tracked skeleton in a highlight colour you can change. One big picture, a wall of 24 mixes, or thumbnails at three pixel sizes |
| `brand.html` | **Brand visuals.** S02, S03, S04, S16, S19, S25 and S31 from the first SCALE identity, in the new colours. S03 and S04 stay as plain photographs and type; the rest are rebuilt on one even pixel grid. T01 is the live 3D robot, pressing the Sign up button; T02 is the same robot with the logo across him. Each keeps its own palette, words, pixel sizes and separate skeleton colours, and saves as a PNG or a film |
| `colour.html` | **Colour.** Fifty colourways for S02 in five groups, all playing the same moment. Keep the good ones, open any of them large, change the label colour or turn every colour at once |
| `full.html` | **Full colour.** Fifty more for S02, each with its own rule for where colour goes: echoes, patches, time, panels, labels, direction, print and play |
| `more.html` | **Round two.** 85 looks that take the picked full colour ideas further, read through `full/calm.js` so nothing flickers |
| `three.html` | **Round three.** 60 looks: dots on top of pixels, further heat trails, and the shapes of a labelling tool. Shared helpers are in `full/kit.js` |
| `four.html` | **Round four.** 50 looks: boxes in space, measuring, grids, brackets, heat trails, and heat with dots. Drawing tools shared with round three are in `full/draw.js` |
| `five.html` | **Data layer.** 50 looks where data is part of the picture: charts, bars, scans, tables and links, with no words or numbers |
| `six.html` | **Simple systems.** 60 looks with one flat ground, a few colours and one rule each, on the film or the robot |
| `seven.html` | **Multicolour.** 58 full colour looks with one simple data element each. Building blocks shared with Simple systems are in `full/simple.js` |
| `night.html` | **250.** Twenty five directions with ten experiments in each, numbered 001 to 250 |
| `next.html` | **251 to 500.** Fifty new techniques with five experiments in each. Colour and picture helpers shared with 001 to 250 are in `full/night.js` |
| `picks.html` | **Picks.** Variations on the looks that were chosen: S15, L17, 40 Parade, T02 and the lilac and lime screenshot |
| `picks2.html` | **Picks 2.** SS.3 with quieter labels and movement, 246 taken further, and new colour worlds after 181. Pixel labels and the logo are in `full/label.js` |
| `marks.html` | **Marks.** Fourteen ways to fill a pixel on the live robot, each showing something real about the picture. Eight palettes to try on all of them |
| `logo.html` | **Logo.** Four simple one-colour pixel animations for the logo, each with a way in and a way out. T02 on Brand visuals can use any of them |
| `shape.html` | **Triangle.** Twenty-four experiments with the doubling triangle icon: moving, as a pattern, and on the films |
| `styles.html` | **Style tests.** The style on video, project imagery, research thumbnails, a colour system and photography, with one bar that changes them all. Colours and prompts are in `styles/data.js` and `styles/pix.js` |
| `experiments.html` | **Experiments.** Hundreds of small visual tests on one even pixel grid, grouped by subject. Start here is a shortlist; hearts keep favourites in your browser. How to add one is in `experiments/README.md` |
| `keyboard.html` | **Keyboard.** Arrow keys move the hand, W/S reach, A/D turn, Space grips, 1/2/3 pick the arm |
| `watch.html` | **Watches you.** He looks, turns and reaches toward the cursor, then drifts off when it stops |
| `button.html` | **Sign up button.** The same robot with SCALE's pixel button in the middle. It warms near his fingertip and dissolves to orange when pressed |
| `touch.html` | **Touches the cursor.** A fingertip follows the cursor anywhere on screen; he steps and leans to get there. Left click taps, right click grabs |

Press **F** to turn the filter off (not on Icons). On the control panel and Icons, **H** hides the panel and **R** shuffles.

## Running it

The pages load files, so they need a server (GitHub Pages is fine). Locally: `npm start`, then open http://localhost:8000.

## Where things are

- `shared/` the robot model, workshop, filter, font and tab bar, used by every page
- `panel/` the control panel and its filter engine (`tiles.js`). It uses the scene and `motion.js` from `touch/`
- `ultra/` `looks.js` the palettes, films and wall, `engine.js` the layers, `tracks.js` points followed through each film, `stills.js` the structure of each still, `media/` the films. `landing.mp4` is SCALE's landing page film with its printed-on markers removed
- `icons/` the icon filter: `engine.js` draws the icons, `looks.js` holds the colours (add a look there), `thumbs/` the panel pictures. It also uses the scene and `motion.js` from `touch/`
- `keyboard/`, `watch/`, `touch/` one folder per experiment: `app.js` is the behaviour, `scene.js` is built from `src/`
- `src/` the 3D scene source for each experiment, and `src/model/build.py`, which sculpts the robot

After any change: `npm install` once, then `npm run build`. It rebuilds the scenes and stamps the pages so browsers pick up the new files.

## Publishing

GitHub Pages serves `main`, so every push goes live by itself.

## Adding an experiment

Copy a page and its folder, then add one line to the list in `shared/tabs.js`.
