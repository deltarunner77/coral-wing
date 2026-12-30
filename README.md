# Coral Wing

A 3D jet dogfight for the browser, written in [Blood](https://github.com/anomalyco/blood) 0.0.26 and compiled to WebAssembly.

## What is in Blood and what is not

- `game/`: the whole game, in Blood. The flight model, enemy pilots, guns, missiles, flares, waves, score, islands, and a software renderer that works out every pixel of the 3D picture.
- `web/page.html`: the page around it, in HTML, CSS and JavaScript. It passes in keys and touches, copies the finished picture to a canvas, and adds the text, menus and sounds.

## Build

You need Blood 0.0.26, Clang 16 or newer with `wasm-ld`, and Python 3.

```sh
sh build.sh
```

Open `dist/index.html` in a browser. It is one file and needs no server.

## Test

```sh
cd game && blood test            # the flight model
cd tests && npm install && npm test   # the page, with simulated keys and touches
node tests/warn_test.mjs         # how long before enemy guns fire the warning starts
node tests/lock_test.mjs         # that auto lock picks the nearest enemy ahead and does not flicker
node tests/bot.mjs               # a stand-in pilot flies 6 games
```

## Play

| Key | Does |
|---|---|
| Arrows or WASD | Turn, climb, dive |
| Space | Guns |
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

## The physics

Every jet, enemy ones too, follows the same model in `game/flight.blood`: lift grows with angle of attack until the wing stalls at about 23 to 31 degrees, turning costs speed, air thins with height, drag jumps near the speed of sound, and the controls go soft when slow. It pulls up to 9 g, rolls once in about 1.3 seconds and turns half way round in about 9. The numbers are for an invented light fighter of 9,300 kg.
