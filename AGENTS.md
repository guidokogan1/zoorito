# Zoorito

3D zoo management game. Plain HTML, ES modules and Three.js in `look-test/`, no build step. The repo is Spanish for players and docs; code identifiers mix both.

## Run and check

- Play: `python3 tools/serve.py` (port 3000, sends `Cache-Control: no-store`; plain `http.server` lets the browser keep stale ES modules and the game hangs on "Abriendo el zoo" after an edit), open `http://127.0.0.1:3000/` (`?demo` for a sample zoo, `?carta=escape` forces an event card, `system.html` for the component playground, `gen.html` for the animal lab).
- Smoke: `node tools/smoke.cjs` with the server running. It needs `npm install --no-save --package-lock=false playwright`; if it says the browser executable is missing, run `npx playwright install chromium` (the cache holds older builds).
- Unit: `node --test tools/*.test.mjs`.
- Tokens: `node tools/tokens.mjs` regenerates `ui/tokens.css`; `--check` fails on drift, undefined `var(--x)` and hex/rgb in CSS.
- Design-system ratchet: `node tools/ds-check.mjs`. It fails when any count rises above `tools/ds-baseline.json` (raw buttons, font sizes, radii, color literals, px literals, inline styles, inline svgs, `.onclick`). After you reduce a count, run `--ratchet` to lock it in. Never raise the baseline.
- Copy: `node tools/copy-check.mjs` fails on forbidden words (slang like pelado/bosta, wrong verbs). New user-facing strings go in `look-test/content/strings.js`; do not add inline copy in new code.
- The pre-commit hook in `.githooks/` runs all four. Enable it with `git config core.hooksPath .githooks`.
- Commit locally on your own branch. Publishing, pushing or deploying is a person's decision.

## Where things live

| You want to change | Go to |
|---|---|
| A color, font, size, radius | `look-test/ui/tokens.js` (source), then `node tools/tokens.mjs`. Never edit `tokens.css` |
| A space, radius, font size, duration, easing, z-index or lip shadow | Same file, groups `space`, `radius`, `font-size`, `duration`, `easing`, `z-index`, `box-shadow` (`lip-s/m/l`, `float`). Use `var(--space-3)`, `var(--radius-m)`, `var(--text-s)`, `var(--layer-modal)` |
| Accounts, cloud saves, versions of a zoo | `look-test/account.js` (Firebase), `cloud-save.js` (sync), `versions.js` (history), `tools/firebase/firestore.rules`. How it works, security and how to test it: `docs/infraestructura.md` |
| Which device is running | `look-test/ui/device.js`: `<html data-device="compact|medium|expanded" data-input="touch|pointer">`. New CSS keys off these attributes, not raw `@media` widths |
| A button, icon button, price, speed control, placement bar | `look-test/ui/components.js` (`Button`, `IconButton`, `Price`, `ButtonGroup`, `SpeedControl`, `PlacementBar`) and `components.css` |
| A modal, confirm, result or sheet | `look-test/ui/dialog.js` (`Dialog`) and `dialog.css`. Playbook: `docs/system/playbooks.md` 3b. No new `.dlg`, `.rib` or `.df` markup |
| A game surface (modal, tile, tabs, meter, level node, win/fail card) | `look-test/ui/game.js` and `game.css` |
| The 3D stars of the win dialog | `look-test/ui/win-stars.js` (`mountWinStars`: extruded star, own small renderer, pop + sparkle, `reduced` skips motion) and `ui/win.css`. `showWin` in `index.html` mounts it into `#winStars` and disposes it through `onModalClose`, which runs on `hideModal` and on the next `showModal` |
| A player notice (something happened, something needs attention) | `look-test/notifications.js` (`createInbox`) and `notify(text, tier, key)` in `index.html`. Never use `say()` for game events: `say()` is only transient feedback for the action in hand. The bell (`#bellB`) shows live attention groups plus unread notices |
| An icon | `look-test/ui/icons.js`: registries `ICON` and `GI`, render with `svgI(name, size)` |
| Prices, needs, levels, events, objects | `look-test/content/*.js` (`economy`, `care`, `levels`, `events`, `objects`) |
| Escapes: species traits, routes, jump/climb, catch | `look-test/movement.js` (`MOVE` per species, set it for every new animal), `locomotion.js` (A* over tiles, pens and gates), `escape-run.js` (burst/rest, hop, climb, tap), `pens.js` (gates, fence runs) |
| Welfare and happiness rules | `look-test/welfare.js`, `animal-catalog.js` (per species needs and flags) |
| World scale, tile size, pen limits, camera span | `look-test/scale.js` (`TILE_M` = 6 m, so `TILE_M2` = 36 m² per tile: game scale, not real scale, chosen on 21/12/2026 because 2 m tiles made everything small and cold; derive sizes from it, never hardcode meters). Species space in real m² lives in `animal-catalog.js` (`area`, `minAreaM2`, sources in `AREA_SOURCES`); levels in `content/levels.js` are authored in 6 m tiles (`W`, `H`, `land` and every `start`); `downscaleState` with `FINE_GRID` (3) only converts saves made during the 2 m period (save v3 and v4). Prices live in `content/economy.js` (`penCost`, `growCost`, `fixPrice`); `tools/levels-economy.test.mjs` keeps a cheapest winning build per level and fails if start money or a budget no longer covers it |
| Endless land in free mode, huge zoos | `look-test/frontier.js` (reach, lot sizes, groves), `big-save.js` (save format 6, only past the old limits), `land-view.js`, `far-view.js`, `herd-pace.js`, `yard.js`. Playbook: `docs/system/playbooks.md` 3d |
| Buying land, lots, pens over paths | `look-test/land.js` (lots of `LOT_SIDE` 12 × 12 tiles anchored at 0,0 and clipped to `limits`, `lotPrice` per m² rising with what was bought; still stored tile by tile in `landCells`), `look-test/path-net.js` (`penSite`: only unowned land, other pens and non-`any` deco block a pen; `reconnect`: paves the fewest tiles so every cut path still reaches the outer ring). New pen, Agrandar, edge drag and Mover corral all go through `sitePlan` in `index.html` with the pen itself skipped, so all four may cover paths with the same preview and undo. UI is the Terreno tool in the dock, `renderLand` in `index.html`. Playbook: `docs/system/playbooks.md` 3d |
| Pen gates: default side, Mover puerta, second gate, keeper and escape open/close | `look-test/pens.js` (`penGates`, `gateSlots`, `fitSecondGate`, `canAddGate`), `LARGE_PEN_M2` in `scale.js`, `SECOND_GATE_PRICE` in `content/economy.js`; in `index.html` `syncGates`, `gateMesh`/`gatesTick`, `startGate`/`gateTap`, keeper phases in `nextPhase`. Playbook: `docs/system/playbooks.md` 3e |
| Save versions and migrations | `look-test/save-schema.js` (`migrateSave`, v3 moves old saves to real scale and grows crowded pens), tests in `tools/save-schema.test.mjs` |
| Mesh, colors and traits of a species | `look-test/fauna*.js` (one function per species), `anatomy.js`, `clay.js`, `pelt.js`, `gait.js`, `menagerie.js`; people and crew in `people.js`; keeping bodies apart, waiting for room and passing through in a full pen in `spread-out.js`, who lives with whom in `company.js`, visitors in `families.js`; new animal: `docs/new-animal.md` |
| World generation (vegetation, water, fences) | `look-test/habitat.js` |
| Game loop, input, save | `look-test/index.html` (large; search by function name) |
| Money back when removing, all of it within 5 s | `look-test/grace.js` (`createGrace`), used by `decoBack`, `objBack`, `animalBack` and `penBack` in `index.html` |
| Where a bench sits, turning things (R, long press, placement bar) | `look-test/bench.js`; `turned` and `turnThing` in `index.html`, `careAngle` in `care-view.js` |
| Speed: quality steps, programs compiled before a level shows | `look-test/post.js` (`TIERS`, `pace`), `look-test/warm.js` (`whenCompiled`) |
| Phone layout | `look-test/mobile.css` and `docs/mobile.md` |

## Rules for UI code

1. Before writing UI, search `ui/components.js`, `ui/game.js` and `system.html` for an existing piece. Build a new one only if none fits, and add it to the playground with a playbook entry.
2. Do not write a new raw `<button>`. Use `Button` / `IconButton`. One button language per surface: do not mix sizes or styles inside the same modal footer.
3. No hex, rgb, raw px font sizes, radii or spacing in CSS that are not tokens. Add the token first.
4. Icons come from the registries. Do not paste inline `<svg>`.
5. Do not restyle a design-system element with game CSS; add a variant to the component.
6. Prefer an icon or a check over a word ("Hecho" is a check). Show a fact once. No game slang in copy; keep it short, es-AR neutral.
7. One platform contract: layout reacts to device class and input mode, not to scattered `PHONE.matches` or width queries.
8. Zero inline comments in code you add unless a hidden invariant needs one.
9. CSS cascade: `ui/layers.css` declares `@layer legacy, v3`. New work goes in a `v3` file imported there; a v3 rule beats any legacy rule regardless of specificity. An unlayered stylesheet beats both, so never add unlayered CSS (it silently overrode legacy `display:none` rules once). A v3 button rule can also un-hide elements that legacy hid on phones: re-assert the hide in a `[data-device="compact"]` rule. The v3 rule for classless `<button>` also beats legacy controls built on plain buttons (toggles, menu rows): give such a control its own class and v3 style (`zu-switch`, `zu-menu-row`).
10. The token guard rejects raw `rgba()` and hex in CSS: add a color token first. `ds-check` fails when a metric rises; inline `style=` strings and `px` in CSS count, so set dynamic geometry from JS (`el.style.x`) and size from tokens.
11. A helper used by a module-level function must live at module scope, not inside another function (a `ReferenceError` only shows when the modal opens). `tools/smoke.cjs` opens the notices modal for this reason; extend it when adding a modal.
12. Care is hiring, never tapping: there are no refill or clean buttons. Needs show in the pen sheet and the bell and point to Equipo.

## Docs

- `docs/system/README.md` migration plan and target architecture.
- `docs/system/implemented.md` what exists today and how to edit it.
- `docs/system/playbooks.md` component contracts. Proposed APIs are marked as such.
- `docs/system/coverage.md` what is migrated.
- Audit and 0-to-100 plan (18/12/2026): `~/Documents/claude-code-guido/projects/personal/zoorito/audit-2026-12-18/plan.md`.
