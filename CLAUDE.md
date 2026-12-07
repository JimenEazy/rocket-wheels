# Rocket Wheels

A 2D stunt-driving game a parent is building with Claude for their 4–5 year old son, played on a Galaxy Tab A9+ in landscape. Read `docs/DESIGN.md` first: it holds the vision, rules, parts, tracks and roadmap, plus notes from watching him play.

## Rules for every change

- **No reading required.** Icons, pictures, bars, sound. Short text is only for the parent.
- **Touch first.** Targets at least 44px (most are 64px+). Test at 1280×800 landscape.
- **Never stuck, never punished.** Keep checkpoints, the 3-tries skip-ahead, and the rule that nothing he earned is taken away.
- **Parts must change physics**, not just looks, and show it in the garage stat bars.
- **Keep saves compatible.** The save is in `localStorage` key `rocket-wheels-v2`. When the shape changes, migrate old saves; never wipe his progress.
- **Original art only.** Draw everything in code; don't copy other games' characters or art.

## Layout

- `index.html`: page shell and HUD buttons.
- `src/game.js`: the game (catalog, tracks, drawing, scenes, driving rules). Ported from the demo; split into modules as it grows.
- `src/physics.js`: planck.js world: ground, crates, the car (body + sprung wheels), crash break-up.
- `src/audio.js`: all sounds, generated live.
- Add `?debug` to the address to expose `window.__rw` for automated driving tests.
- `src/style.css`: HUD and panel styles.
- `src/main.js`: entry point; registers the service worker (offline + auto-update).
- `public/icons/`: app icons.
- `reference/demo.html`: the original single-file demo, kept for reference.

## Commands

- `npm run dev`: local dev server (also reachable from the tablet on the same Wi-Fi via the Network URL).
- `npm run build`: production build into `dist/`.
- Pushing to `main` deploys to https://jimeneazy.github.io/rocket-wheels/ through `.github/workflows/deploy.yml`.

## Working with the parent

They are not a programmer. Explain in plain words, one step at a time, and do the technical steps for them.
