# Rocket Wheels: design doc

A 2D side-view stunt-driving game for a 4–5 year old, played on a Samsung Galaxy Tab A9+ (11", landscape). He builds and customizes cars and trucks in his garage, launches them off ramps on physics tracks, does flips, earns coins and saves up for upgrades. A pet dog lives at home and rides along.

## Who it's for

- **Age 4–5.** Knows numbers and that bigger means more; no math, no reading. Everything must work from pictures, icons, sounds and bars.
- **Already plays** racing sims (Need for Speed Heat), Trackmania (falls off, quick reset, tries again) and BeamNG (launching cars off mega ramps to watch the physics). Loves Lego, building, crafts, adventure, fast cars and big trucks.
- **Frustration rule:** failing is fine as long as he is making progress. It's never too easy and never stuck: after 3 crashes at a checkpoint the game moves him to the next one.

## Design pillars

1. **Physics is the fun.** Crashes, flips, bounces and flying wheels are a reward in themselves. Crashing still earns coins.
2. **His garage, his cars.** Every part is visible on the car and changes how it drives.
3. **Saving teaches itself.** Coins fill a jar bar toward a goal he chose; bigger items have bigger jars. No numbers needed (the coin count is shown for when he's ready).
4. **No reading.** Icons, bouncing arrows, colours, voice and sound later. Parents can read the small text.
5. **Always progress.** Checkpoints, 3-tries skip-ahead, stars that only go up, nothing taken away.

## Screens

| Screen | What's there | How he gets there |
|---|---|---|
| **Home** | House (night lights toggle), dog with tummy meter and treats, garage with his current car, race gate, "ROCKET WHEELS" title | App start |
| **Garage** | Car on a turntable, 4 stat bars, 9 part tabs, locked parts with mini jar bars | Tap the garage, or the garage button |
| **Track picker** | 5 cards with stars and locks | Tap the race gate, the flag button or Drive in the garage |
| **Track** | Gas, brake, boost, restart, progress bar with checkpoints, 3 try-dots, coin jar | Tap a track card |

## Vehicle and parts (all change physics)

Stats: **speed** (top speed), **boost** (power × fuel), **flip** (air spin rate), **landing** (how far off-angle a landing can be before crashing) and bounce.

| Part | Options (cost in coins) | Effect |
|---|---|---|
| Vehicle | car (0), buggy (0), monster truck (120), rocket car (300) | Car: balanced. Buggy: flips fastest. Truck: soft, bouncy landings, slower. Rocket: fastest, twitchy. |
| Engine | stock, V6 (60), V8 (130), turbo (220) | Speed and acceleration; scoops, blower, exhaust pipes |
| Tires | street, off-road (60), monster (140) | Grip, landing tolerance, bounce, wheel size |
| Booster | small, big (90), mega (180) | Push and fuel tank; orange, blue, purple flames |
| Wings | none, spoiler (40), fins (80), big wing (150) | Flip spin rate |
| Paint | 12 colours (6 free, others 20–30) | Looks |
| Decals | none, stripes, flames (30), stars (30), lightning (40), checker (40) | Looks |
| Rims | 6 colours (35–50) | Looks |
| Underglow | off, cyan, pink, green (30 each) | Looks, best at night |

## Tracks

Tracks are built from segments: flat, hills, rollers, kicker ramp, mega ramp, gap over water, step-up, trampoline, boost pad, crate stacks. Checkpoints every 3 segments.

| # | Track | Theme | Unlock |
|---|---|---|---|
| 1 | Desert | Teal sky, terracotta hills | Always open |
| 2 | Canyon | Sunset orange, gaps and trampolines | Finish desert |
| 3 | Snow | White hills, blue sky | Finish canyon |
| 4 | Night | Neon edges, mega ramps, hardest | Finish snow |
| 5 | Surprise | Random theme and layout every time | Finish desert |

Stars: 3 for 0–1 crashes, 2 for 2–4, 1 for more.

## Controls

- **On the ground:** gas (right, green), brake/reverse (left, red), boost (orange, with fuel bar).
- **In the air:** gas and brake turn purple with spin arrows. Gas spins backwards (backflip), brake spins forwards (frontflip). A pedal held down since take-off does not spin: he lets go and presses again to flip, so just holding gas is safe. Letting go lets the car settle.
- **Crashes:** only when the driver's helmet hits the ground (landing on the roof), the car is stuck upside down, or it falls into a pit. Hard landings on the wheels are fine.
- **Never stuck:** if the car is beached (say, on a crate) with gas held, it hops forward after 1.5 s. Smashed crates break apart a moment after the hit.
- **Restart** (top right) respawns at the last checkpoint and counts as a try.

## Scoring and the savings jar

- Coins on the track (1 each), smashed crates (1 per crate), finish (+20).
- Tricks: backflip/frontflip 5, double 15, triple 30, Big Air (≥1.1 s) and Perfect landing (+3 and a speed boost). Tricks in a row multiply up to ×4; a crash resets the combo.
- The jar bar fills toward the current goal. He picks a goal by tapping any locked part. When the jar is full, a "Jar full!" card lets him take it (never mid-race). The next goal defaults to the cheapest locked item.

## The dog

- Tummy meter (4 segments) slowly drops. 3 treats, which come back slowly.
- Feeding: jump, wag, hearts. Feeding when full gives a dizzy tummy ache ("not too many treats"). Hungry: droopy ears, bouncing arrow over the dog. The dog never gets sick, sad for long, or leaves.

## Roadmap

### v0.1 (now): the demo as an installable app
- The demo game moved into this project, built with Vite, installable on the tablet (home-screen icon, full screen, offline, auto-update), saves kept on the device.

### v0.2: feel
- ✅ Sound (`src/audio.js`, all generated live, no files): engine that revs with speed and has a voice per engine part (turbo whines), boost whoosh by booster size, crash crunch, splash, crate smash, trampoline boing, boost-pad zoom, landing thump, coin ding, trick jingles that grow with doubles and triples, checkpoint chime, finish fanfare, unlock sparkle, dog bark and whimper, button taps. Mute button (saved).
- Voice prompts for the no-reading rule.
- Slow-motion replay of the best jump.

### v0.3: real physics
- ✅ planck.js (`src/physics.js`): body plus two sprung wheels with motors; real ramps, launches, wheelies, landing on one wheel; crates are real boxes; wheels fly off on a crash. Gravity is about 2× Earth for big, floaty jumps. Fixes "glued to the road" and "drops off the end of the ramp and slams".
- ✅ Tested with a robot driver (`?debug` in the address exposes `window.__rw`): every track finishes with gas held the whole way; the starter car can backflip off the mega ramp; buggy + big wing pulls doubles.
- Next: detachable body parts on hard crashes (BeamNG flavour).

### v0.4: more to build
- Several saved cars in the garage (park, pick, rename with a sticker).
- More parts: bumpers, roof lights, horns, exhaust colours, number stickers.
- Pet upgrades: dog house, toys, a second pet.

### Later ideas
- Garage expansion as a long savings goal.
- Piggy bank that grows overnight (saving bonus).
- Daily Surprise track with a bonus.
- Track editor (he places ramps like Lego).
- Parent screen: reset save, reading mode, difficulty.

### Bonus maps
- ✅ Mega Park (gold card with a flame, always open): sunset stunt park with downhill drop-ins, giant ramps with long downhill landings, boost pads and a coin trail through each jump. Two loop-the-loops (+10 coins each): only the wheels touch the ring, and only the part ahead of the car is solid; letting go of gas inside drops the car off safely.

## Notes from watching him play

Add notes here (date, what he did, what he asked for). They decide what's next.

- 2026-12-06: Loved the first demo; asked for backflips, more options, less repetition, upgrades that matter. All went into the second demo.
- 2026-12-06: Parent: physics felt bad (car glued to the road, dropped off the end of ramps and slammed). Rebuilt on real physics (v0.3). Watch whether it now feels too easy; harder tracks can come next.
