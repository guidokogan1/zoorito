# Zoorito: variety plan for levels 11 to 70 (findings 4, 5, 14)

N3 and levels 11 to 20 are built. The rest is a plan.
Paths are under /home/user/zoorito/look-test. Numbers marked (tune) are estimates that the robot has to confirm.

## What is wrong, in numbers
- 36 of 60 levels open on bare grass. Ten share one empty 14x10 lot (13, 14, 21, 24, 27, 31, 33, 36, 41, 42) and ten share one empty 16x11 lot (23, 38, 44, 46, 51, 52, 53, 56, 57, 58).
- The door is always bottom centre, so the main path is always the same line.
- The last part is "N visitors at once" in 51 of 60 levels.
- The bosses' first crowd goal goes 64, 60, 34, 130, 62, 66, 62, 190, 88, 140, 130, 120. Level 25 asks for half of what level 15 asked.
- The 14 islands are one oval with the same five pens and the same path; only colour and props change.

## What the engine has today
| Need | State |
|---|---|
| Start with pens, animals, paths, floors | Yes: helpers `pen`, `herd`, `avenue`, `lane`, `care` in content/levels.js:14-34 |
| Things that block a pen until removed | Yes: `S.deco` with `where:'out'` or a stall. index.html:813 `penBlocker`, level 5 does it. Trees (`where:'any'`) do not block |
| An old pen worth reusing, moving or tearing down | Yes: a starting pen refunds at most $150, index.html:871 `penWorth` |
| Limited drinkers or water cells | Yes: `limits`, index.html:790-792 |
| Buying land, upkeep, night, noise, heat | Yes: `land`, `upkeep`, `night`, `loud`, `wx` |
| Fixed rock, big tree or ruin nobody can remove | **New code**. `habitat.landmarkAt` is decoration generated inside pens, not a map obstacle |
| River or pond outside a pen | **New code**. The rules see it (index.html:585 `wetAt`) but only pen floors are drawn (index.html:614 `surveyFloor`) |
| Hill outside a pen | **New code, not recommended**: index.html:371 `pruneHgt` deletes it |
| Lots that are not rectangles | Partly: `S.landCells` adds cells (land.js:3) and the grid follows, but the border only does so with `land` (index.html:705) |
| Door in another place | **New code**: land.js:31 and :37 fix it at bottom centre, and index.html:218, 740 and 1005 depend on it |
| Last part with budget, photo, light, height, birth, rating, comfort | **New code, small**: content/stages.js:96 `buildStage` knows animals, crowd, beauty, well. The goal builders exist in content/levels.js:6-143 |

## New pieces, in this order
**N1. `fixed` cells on the level** (medium, about a day with art). `fixed: [{ kind: "roca" | "arbolviejo" | "ruina" | "rio", cells }]`, read from the level and never saved.
It blocks: the pen plan (`penBlocker`), paths (`pathArea`, and route finding in path-net.js), decorations, the eraser, keeper and escape routes (index.html:1974, 1835), and `roomForPen` (:2169). One message when touched: "Esto no se puede mover." Drawing: one instanced mesh per kind, and the river reuses the water material. A river is crossed only on `bridge` cells, which count as path.
One twist that makes it a decision: a pen that touches the river gets drinking water for free. It is one extra test in `statsOf` (index.html:377).

**N2. `door: "left" | "right" | "center"`** (medium). Shift `thresholdCells` and `entranceCells` by an offset, and pass it everywhere they are called. Default is today's position, so no level changes by itself. The arch, both booths, the crowd's gate point and the camera frame move with it.

**N3. Stage kind `goal`** (small). `{ kind: "goal", make: (tools) => photoGoal("tigre") }`. It passes `t`, `ok` and `prog` through and needs a guide action and an intro row per kind. A budget for one part needs `S.partSpent`, reset when the part starts.

**N4. Two island tables** (small). See the last section.

## What changed when batch 1 was built
Where a pen stands changes nothing in this game: not income, not crowd, not happiness. So "near the door", "distance" and "one loop or two dead ends" were not decisions, and levels 12, 15, 17, 18, 19 and 20 got others. docs/levels.md has the ones that were built. The same trap waits in batches 2 to 6: a decision has to cost money, tiles, water, beauty or comfort.
Level 14 asks for camels with 9/10, because comfortable foxes were already its third star.

## Fixed terrain, as built
A level lists `fixed: [{ kind, at: [[c, r, w, h]] }]`. Kinds: `rio`, `laguna`, `risco`, `bosque`, and `puente` over water. `look-test/fixed-cells.js` answers what is there and what a pen gets from touching it; `look-test/fixed-scene.js` draws it.
- A fixed cell is not part of the lot, so pens, paths, stands, the guide and the free-room check refuse it through `inPlot` and `lotCells`. Routes for keepers, guests and escapes also avoid it. That is how a lot stops being a rectangle.
- Nothing is stored in the save except the paths over a bridge, and nothing counts as painted water.
- Touching water replaces the drinker. Touching a cliff or a grove gives shade; a grove also counts as trees.
- Cells may lie outside the lot, so a river comes from the hills.
- **The door does not move.** `thresholdCells`, `entranceCells`, the arch, the booths, the crowd gate and the border all assume the bottom centre. Moving it means passing a side through all of them, in the same lines the free-mode land work is rewriting. `view: 1` turns the camera a quarter instead: the door is on the other side of the screen and no rule changes.

## The smallest test of N1: a river on level 24
One river, one level, plain water tiles, no new art.
**Level:** `fixed: [{ kind: "rio", cells }]`, two columns wide (c 3 and 4, r 0 to 9), and `bridge` cells at r 5. `rev: 1`. The door path stays on c 6 and 7, so the first 5x4 pen still fits on the right bank.
**Files and functions**
| File | Function | Change |
|---|---|---|
| look-test/fixed-cells.js (new) | `fixedAt(level, c, r)`, `bridgeAt`, `touchesRiver(level, pen)` | Pure, with its own test |
| look-test/index.html | `penBlocker` | Fixed cells block a pen. Placing, moving and growing all pass through `sitePlan` |
| look-test/index.html | `pathArea`, and the `canPave` given to `reconnect` | No path on water. Bridge cells count as path |
| look-test/index.html | `placeDeco`, `groundFree`, `roomForPen` | Refuse fixed cells |
| look-test/index.html | `eraseAt`, `removePath` | A river or a bridge does not go away. One message: "Esto no se puede mover." |
| look-test/index.html | `escapeRoute` and the keeper's route | Not over water, except on the bridge |
| look-test/index.html | `surveyFloor` | Draw fixed water cells outside pens with the pen water material |
| look-test/index.html | `statsOf` | A pen that touches the river has water: the twist that makes it a decision |
| tools/robot/play.cjs | `placeOut`, `reaches` | Skip fixed cells |
**What can break**
- `lagoonLeft` and `limits` count `S.terr`. The river must stay out of `S.terr`, or it eats the water limit and gets saved.
- `S.landCells` moves the plot when land is bought. Level 24 has no `land`, so the test does not cover that. Levels 18 and 30 would.
- `reaches` has to treat the bridge as path, or the pen on the far bank never gets visitors.
- An animal that swims can enter the river when it escapes. The tiger swims.
- `goal-help.js` asks for a drinker when the pen has no water. It must read the same `statsOf`.
- Undo and old saves: nothing is stored, so only `rev` matters.
**It passes if** the robot wins with the tiger on the river (no drinker, a bridge walk) and on the near bank (drinker, short path), and `sofi.cjs` never stays stuck on the far bank. If one side always wins, the river is scenery and gets cut.

## Rules for every change
- Two workable answers with different costs. If the robot wins only one way, the obstacle is decoration with extra steps and gets cut.
- The first pen must still fit in the first minute: never less than one free 5x4 rectangle next to the door path.
- No level gets more than one new idea. Teaching levels keep the lot quiet.
- **Saves:** each changed level adds 1 to `rev`. An old half-played level restarts (guide-steps.js:51 `staleSave`) and the stars stay (index.html:1580 and `healProg`). Do not reorder levels, do not change keys, and keep the number of parts.
- **Robots:** `spot()` asks the real pen plan, so N1 works by itself for pens. `P.path` and the lamp helper need to avoid `fixed`. The `reaches` helper assumes the door at `W/2`, so N2 needs one change there. Builds with `tiles` over 20 are the ones likely to fail.

## Level by level
Last part "=" means unchanged. Columns: the lot, the decision it creates, the last part.

### Batch 1: 11 to 20 (no new engine code except N3)
| # | Lot | Decision | Last part |
|---|---|---|---|
| 11 | Ruined 4x3 pen with sand, too small for three camels | Tear it down for $150 or grow it | = |
| 12 | The camels' pen sits in the middle, with a free strip on each side | Goats near the door (more visits) or at the back (cheaper path) | = |
| 13 | Two dry fountains (removable, refund) in the best spots | Clear them, or keep the beauty and build smaller | crowd 40 = |
| 14 | Three old pens, already placed, each too small for one species | Which species goes in which | Foxes comfortable (goal) |
| 15 | Camels in the centre, blocking the straight path | Go around, or move the pen | = beauty 45 |
| 16 | Zebra pen touches the only path | Grow it over the path and rebuild, or start the second pen elsewhere | = |
| 17 | Path in L, built, ends at the zebras | Giraffes at the corner (seen by all) or at the end (cheaper) | Photo of a giraffe |
| 18 | Unchanged: it already teaches buying land | Which side to buy | = beauty 45 |
| 19 | Zebras in the centre | Lions left or right: distance or path length | = |
| 20 | Two herds at opposite corners | Join them with one loop or with two dead ends | = well. First crowd goal 60 becomes 70 (tune) |

### Batch 2: 21 to 30 (needs N1, river)
| # | Lot | Decision | Last part |
|---|---|---|---|
| 21 | River across the left third, one bridge | Pen on the river: free water, longer path | Hippos comfortable |
| 22 | The existing three pens, plus puddles as rock cells | Which stall goes in the only dry corner | crowd 42 = |
| 23 | River in the top right corner | Bear by the river (free water) or by the door | Photo of the bear |
| 24 | River down the middle, two bridges | Tiger and tapir each on one bank | Tiger comfortable |
| 25 | River in L, two bridges | The four big animals fight for three river spots | well, min 9. First crowd goal goes: 7 animals with 7/10 instead |
| 26 | Old noisy stall beside the sheep | Remove it or put the baboons there | crowd 36 = |
| 27 | One big rock in the centre | A 32-cell pen fits left, or right with a path removed | Rhino comfortable |
| 28 | = (three pens, stalls to fix) | Price against queue | Rating 80% |
| 29 | Royal clearing: four old trees (fixed) around the best spot | Deer inside the clearing (beauty) or outside (space) | Photo with beauty 60 |
| 30 | Bamboo wood: a 2x3 block of fixed trees, and land for sale | Buy land or build around the wood | = well. Crowd 130 stays |

### Batch 3: 31 to 40 (N1)
| # | Lot | Decision | Last part |
|---|---|---|---|
| 31 | Pond of 6 cells in the middle | Pen around part of the pond, or a painted lagoon | Capybaras comfortable |
| 32 | Pond of 4 cells at each side | One species per pond, or pay for water | crowd 42 = |
| 33 | Two fixed trees that count as the tapir's | A pen that includes them saves $ and costs space | Budget for this part |
| 34 | The river splits goats from capybaras | Bridge or a second entrance path | = crowd 44 |
| 35 | River in S, three bridges, land for sale | Four wet species, room for three on the bank | well min 9; first crowd goal goes, 10 animals with 7/10 |
| 36 | Ice blocks (rock) make two rooms | Reindeer in the big room, or the small one plus land | Reindeer comfortable |
| 37 | Reindeer in the centre, rock wall on one side | The wall lets wolves live close; without it, distance | Photo of a wolf |
| 38 | Frozen lake of 8 cells at the back | Free water far away, or paid water near | = crowd 30 |
| 39 | Two pens and a dead stall | Shade for all, or move one herd | Budget for this part |
| 40 | Glacier: three rock groups, land for sale | Four species, three natural rooms | = well-based: 80% with 8/10. First crowd goal goes: 4 species comfortable |

### Batch 4: 41 to 50 (N1 and N2)
| # | Lot | Decision | Last part |
|---|---|---|---|
| 41 | Door on the left; jungle rows of fixed trees | Clear view or cheap path | Jaguar comfortable |
| 42 | Door on the left; one giant tree in the centre | Two medium pens, or one around the tree | Photo of a gorilla |
| 43 | Pens glued to the path | Move them, or better fences: escapes cost visits | No escapes for one day (new check) |
| 44 | Trees shade half of the lot | Tiger in the shade, or pay for shade | Beauty 75 |
| 45 | Ruined temple 3x3 in the centre, land for sale | Path around it (beauty) or cut across one side | well min 9; first crowd goal goes, 10 with 7/10 |
| 46 | Door on the right, three small old pens of three biomes | Reuse for small species or tear down | 7 species happy |
| 47 | = | Price | Rating 85% |
| 48 | Two paths from the door, one unfinished | Finish it, or put everything on one | = crowd 54 |
| 49 | Central fountain (removable) and a ring path | Keep the ring or use its space | Photo with beauty 85. Rename it "La gran gala": 10 and 50 are openings too |
| 50 | The largest lot, two old pens, land for sale | Which side to grow first | = crowd 196, the peak of the game |

### Batch 5: 51 to 60 (N1 and N2)
| # | Lot | Decision | Last part |
|---|---|---|---|
| 51 | Coast on the left side | Turtles on the beach or inland with paid sand | Turtles comfortable |
| 52 | Two tidal pools | Flamingos in one, ostriches between them | Photo of a flamingo |
| 53 | Rock cliff at the back with water at its foot | Penguins far and cool, or near and with shade | = crowd 36 |
| 54 | Two rocky islets and one bridge each | Two predators, each alone | Budget for this part |
| 55 | Lighthouse 2x2 (fixed) in the centre, coast on both sides | Six species, four beaches | well min 9; first crowd goal goes, 6 species happy |
| 56 | Dark lane already built, long | Light it all or shorten it | 95% lit |
| 57 | Door on the right, tall tree rows | Pandas under the trees (quiet) or by the path (seen) | Red pandas comfortable |
| 58 | Eucalyptus group (fixed) that koalas like | Koalas inside the wood, raccoons outside | Koalas comfortable |
| 59 | Ring path with half its lamps | Fill the ring or cut it | Rating 80% |
| 60 | Two avenues, land for sale | One lit avenue or two half-lit | Whole path lit. First crowd goal goes: 14 animals with 7/10 |

### Batch 6: 61 to 70 (N1 only; short, dense lots)
| # | Lot | Decision | Last part |
|---|---|---|---|
| 61 | Rock ridge along one side | Pen against it, or a free one | Ibex with 10/10 |
| 62 | Ridge in the centre | One tall pen or two low ones | Photo of the leopard |
| 63 | = It already starts tight | Which herd grows | = crowd 50 |
| 64 | Ledge with one bridge | Leopard beyond the bridge, or ibex | Rating 80% |
| 65 | Three terraces made by two ridges | Six species, three terraces | 12 animals with 9/10. First crowd goal goes: 5 species comfortable |
| 66 | Old noisy stall by the only shade | Move the stall or the pangolins | Pangolins comfortable |
| 67 | Fixed wood at the back | Okapis there with a long path, or near and quiet | Photo of an okapi |
| 68 | Two warrens (rock) | Rabbits between the lynxes and the noise, or apart | Two births |
| 69 | = The noise is the puzzle, now visible at the start | What to remove | = crowd 44 |
| 70 | Old ruined pens in the four corners | Three quiet corners for three pairs, gorillas in the middle | = crowd 138 kept as the farewell visit |

Last parts after this: crowd in 12 levels (13, 22, 26, 32, 34, 38, 48, 50, 53, 63, 69, 70), down from 51. No two neighbours repeat the same last goal except where a table says "=".

## The bosses' crowd curve
Visitors today are about `(4 + 5 x happy animals) x (0.6 + 0.8 x beauty/100)` (index.html:2150), so a crowd goal is an animal count in disguise. Raising all twelve would only ask for more animals. Better: crowd is asked first only where the story is about crowds, and there it only rises.

| Boss | Today | Proposal | Happy animals needed at beauty 60 |
|---|---|---|---|
| 15 | 64 | 64 | 11 (goal already asks 12) |
| 20 | 60 | 70 | 12 to 13 (goal asks 12) |
| 25, 35, 40, 45, 55, 60, 65 | 34, 62, 66, 62, 88, 140, 130 | none: quality, comfort, light or species | - |
| 30 | 130 | 130 | 23 (goal asks 20, so beauty near 80) |
| 50 | 190 | 190 | 34 (goal asks 30) |
| 70 | 120 | 120, and 138 in the last part | the only one that falls, on purpose: a small, quiet refuge |

Any level that keeps a crowd part stays under its chapter boss.

## The 14 islands
All of them use `PEN_SPOTS` (island-layout.js:4), `LANDMARK_SPOT` (:12) and one cylinder (map-islands.js:185). Change to one table per biome: `{ outline: [scaleX, scaleZ, lobes, depth], pens: [5 points], landmark }`. The outline becomes an extruded `Shape`, built once per island. `decorSpots` takes the pens as an argument. The map field (map-islands.js:262) and the camera frame stay.
Limits to test: pens at least 5.2 apart, all inside the outline by 2.8, z always falling so the route reads from bottom to top, tap targets at least 44 px at 390 wide.

| Island | Outline | Five pens |
|---|---|---|
| 1 pradera | today's oval | today's zigzag |
| 2 zoo | rounded square | square ring around the arch |
| 3 desierto | long dune, narrow | soft S |
| 4 sabana | wide, flat | wide zigzag |
| 5 rio | two halves and a river | three on one bank, two on the other |
| 6 selva | five lobes | spiral to the centre |
| 7 pantano | broken edge, two ponds | around the ponds |
| 8 polo | angular, few sides | straight climb |
| 9 jungla | tall, narrow | ladder left and right |
| 10 granzoo | near circle | star, the boss in the centre |
| 11 islas | three small islands with bridges | 2, 2, 1 |
| 12 noche | crescent | along the curve |
| 13 montana | three steps of height | up the steps |
| 14 refugio | heart-like, two lobes | two quiet sides, the boss at the end |

Cost: about a day. No risk for saves: the map only reads level indexes. Order of value: 5, 10, 11, 13 first; they change the most.

## Batches
1. N3, then levels 11 to 20. Smallest risk, removes 5 empty lots.
2. N1 with rock and river, then 21 to 30. The biggest engine change: test it alone on 24 before the other nine.
3. 31 to 40. Content only.
4. N2, then 41 to 50.
5. 51 to 60. Content, plus the two islet lots.
6. 61 to 70, and the 14 islands (independent, can go in parallel from batch 2).
Per batch: play.cjs wins all ten, a second build in tools/robot/builds.js wins by the other answer in at least five, one person plays two levels on a phone, and `levels.md` is updated.

## Risks, worst first
1. A fixed obstacle makes a level impossible after a clumsy start. Mitigation: a test that the biggest pen the level asks for fits with the starting paths kept.
2. N2 touches the crowd, camera, tutorial arrow and land purchases. If it takes over two days, drop it: N1 alone gives most of the variety.
3. More goal kinds mean more guide texts. Each kind needs its "what to do now" line before any level uses it.
4. `rev` restarts half-played levels. Put it in the news of the release.
