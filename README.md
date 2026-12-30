# Coral Wing

A 3D jet dogfight for the browser, written in [Blood](https://github.com/anomalyco/blood) 0.0.26 and compiled to WebAssembly.

![An F-15 over low-poly islands](preview.jpg)

**Play:** https://deltarunner77.github.io/coral-wing/

It runs in the browser on a phone or a computer. To play offline, download `index.html` from this repo and open it. It is one file and needs no server.

The game keeps your aircraft, best score and settings in your own browser and sends them nowhere. The only thing the page loads from elsewhere is its fonts, from Google Fonts.

To get the whole repo, use GitHub's **Download ZIP**, or clone it with Git 2.30 or newer. It uses Git's SHA-256 format, which older Git and some Git apps can't read.

## What is in Blood and what is not

- `game/`: the whole game, in Blood. The flight model, enemy pilots, guns, missiles, flares, waves, score, islands, and a software renderer that works out every pixel of the 3D picture.
- `web/page.html`: the page around it, in HTML, CSS and JavaScript. It passes in keys and touches, copies the finished picture to a canvas, and adds the text, menus and sounds.

## Build

You need Blood 0.0.26, Clang 16 or newer with `wasm-ld`, and Python 3. Blood's own page lists the systems it runs on. This installs the version the game was built with:

```sh
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.26
export PATH="$HOME/.blood/bin:$PATH"
```

Then build:

```sh
sh build.sh
```

The result is `dist/index.html`, which is also copied to `index.html`, the page that people play. After a push to `main`, `.github/workflows/pages.yml` puts it online.

## Test

Build first. The tests need Node 22.2 or newer. Run these from the top folder:

```sh
(cd game && blood test)          # the flight model
(cd tests && npm install && npm test)   # the page, with simulated keys and touches, takes a few minutes
node tests/warn_test.mjs         # how long before enemy guns fire the warning starts
node tests/lock_test.mjs         # that auto lock picks the nearest enemy ahead and does not flicker
node tests/fleet_test.mjs       # a stand-in pilot flies 8 games in each aircraft
node tests/last_test.mjs        # how long the last enemy of a wave lasts
node tests/bot.mjs               # a stand-in pilot flies 6 games
```

## The autopilot

`film/film.mjs` runs the real page without a browser, picks the F-15 and flies it through the touch controls. It gets no help that a player doesn't get. `film/paint.mjs` draws the page's text and buttons over the game's picture, because there is no browser to do it.

```sh
cd film && npm install
node film.mjs 9                    # fly fight number 9 and print what happened
sh get-fonts.sh                    # once, before filming
node film.mjs 9 fight.mp4 60       # film about 60 seconds, with sound (needs ffmpeg)
```

Each number is a different fight, and the same number always gives the same one. On Linux the sound library also needs PipeWire's client library (`libpipewire-0.3`).

## Play

| Key | Does |
|---|---|
| Arrows or WASD | Turn, climb, dive |
| Space | Guns, or missiles in the B-2 |
| X | Missile, once the ring turns green |
| C | Flares |
| Shift, Z | Afterburner, slow down |
| Q, E | Rudder |
| P, M | Pause, sound |

On a phone, drag on the left to steer and use the buttons on the right.

## Reading the fight

- **Red box or red arrow:** the enemy you are locked to, on screen or off it, with its altitude, how far above or below you it is, and its distance. The lock goes to the nearest enemy ahead by itself.
- **Double amber arrow and a low double beep:** an enemy has its gun on you. It starts at least 0.65 seconds before the first round.
- **Red rings and a fast high beep:** a missile is coming.

## The last enemy of a wave

Alone, an enemy no longer drifts off. It keeps to your height, turns back hard from far away, and still shoots. Hard turning and being chased wear it out, so it slows and dodges less. After 18 seconds alone it is short of fuel and only weaves gently. The numbers are at the top of the enemy pilot in `game/game.blood`.

## The physics

Every jet, enemy ones too, follows the same model in `game/flight.blood`: lift grows with angle of attack until the wing stalls, turning costs speed, air thins with height, drag jumps near the speed of sound, and the controls go soft when slow.

## The aircraft

Each one is a row of numbers in `game/jets.blood`, a shape in `game/models.blood`, and an entry in `FLEET` in `web/page.html`. To add another, such as the F-18, add one of each.

| | Roll once | Half turn, stick held right and up | Top speed at 1,500 m | Best climb | Enemies need to lock on | Missiles |
|---|---|---|---|---|---|---|
| F-22 | 1.3 s | 5.9 s | 390 m/s | 304 m/s | 2 s | 4 |
| F-15 | 1.3 s | 6.9 s | 422 m/s | 326 m/s | 0.8 s | 6 |
| F-35 | 1.3 s | 7.9 s | 380 m/s | 233 m/s | 4 s | 4 |
| Su-57 | 1.0 s | 6.0 s | 373 m/s | 271 m/s | 1.5 s | 4 |
| B-2 | 3.9 s | 20.1 s | 230 m/s | 40 m/s | 7 s | 8, no gun |
| Enemy fighter (invented) | 1.3 s | 7.0 s | 406 m/s | 293 m/s | | |

`blood test` prints these. Wing area, weight and thrust start from public figures: aerospaceweb.org for the F-22, F-15 and B-2, the maker's March 2021 fact sheet for the F-35, aerocorner.com and globalsecurity.org for the Su-57, and northropgrumman.com for the B-2.

Where the game departs from them:

- Every thrust is raised by 15 percent.
- Roll rates, stall angles and the seconds an enemy needs to lock on are chosen for play. Nobody publishes them.
- The B-2 pulls 3.2 g where the real one is limited to about 2, flies at 110 t, and fires missiles at other aircraft, which the real one does not carry.
- The F-15 is the best climber here, though some published climb figures for the Su-57 are higher.

## License

[MIT](LICENSE). The built page also contains parts of Blood's standard library and the maths code it is based on, listed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). The Barlow fonts are not in this repo. The page and `film/get-fonts.sh` load them from Google Fonts, under the SIL Open Font License.
