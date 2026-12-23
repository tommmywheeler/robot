# Robot

A real-time 3D robot in a workshop, seen through a number-tile filter. Each experiment is its own page, with tabs along the top.

| Page | What it does |
|---|---|
| `index.html` | **Keyboard.** Arrow keys move the hand, W/S reach, A/D turn, Space grips, 1/2/3 pick the arm |
| `watch.html` | **Watches you.** He looks, turns and reaches toward the cursor, then drifts off when it stops |
| `touch.html` | **Touches the cursor.** A fingertip follows the cursor anywhere on screen; he steps and leans to get there |

Press **F** on any page to turn the filter off.

## Running it

The pages load files, so they need a server (GitHub Pages is fine). Locally: `npm start`, then open http://localhost:8000.

## Where things are

- `shared/` the robot model, workshop, filter, font and tab bar, used by every page
- `keyboard/`, `watch/`, `touch/` one folder per experiment: `app.js` is the behaviour, `scene.js` is built from `src/`
- `src/` the 3D scene source for each experiment, and `src/model/build.py`, which sculpts the robot

After changing anything in `src/`: `npm install`, then `npm run build`.

## Adding an experiment

Copy a page and its folder, then add one line to the list in `shared/tabs.js`.
