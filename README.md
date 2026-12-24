# Santa in Darmstadt

A pixel-art Christmas greeting that turns into an endless flying game. Plain HTML, CSS and
JavaScript modules; all graphics are drawn on a canvas.

Play it online: <https://minhh.systems/santa-in-darmstadt/>

## Run

```bash
python3 -m http.server 3000
```

Then open `http://localhost:3000`. Opening `index.html` directly does not work, because browsers
block JavaScript modules on `file://`.

## Test and deploy

```bash
npm test
```

Needs Node 22 or newer and no packages. On every push and pull request, GitHub Actions
(`.github/workflows/ci-cd.yml`) checks the syntax and runs the tests. A push to `main` that passes
is deployed to GitHub Pages.

## Controls

- Hold mouse, touch, Space, Up or Enter to fly; release to fall.
- `M` mutes the music and the sound effects.
- `P` or `Esc` pauses. The game also pauses when the window loses focus.
- Click during the greeting to skip to the game.

## Phones

Serve on the computer, then open `http://<computer-ip>:3000` on a phone in the same Wi-Fi
(macOS: `ipconfig getifaddr en0` prints the IP). Held upright, the game is drawn sideways: turn
the phone to landscape, or keep rotation lock on and just hold it sideways.

## Rules

- Speed rises and the gaps between obstacles shrink with distance.
- New animals: snow owl (120 m), penguin (300 m), wild geese (500 m), polar bear (800 m).
- Rockets start at 40 m and explode on contact. From 450 m they can arrive together with other hazards.
- Tram, S-Bahn, RE, RB and buses H, K, L drive along the road: fly over them. A `!` warns before they come.
- From 30 m, one to three homeless people sometimes run along the road asking for 2 euros: fly over them.
- From 60 m, equations sometimes fly in. Fly into a correct one (`24÷6=4`) for 5 gifts and an extra life; dodge a
  wrong one (`24÷6=5`), because touching it counts as a hit.
- You drive Santa's reindeer sleigh. A collected sleigh bell absorbs one hit, and so does
  each extra life. Extra lives add up; the bell is used first.

## Layout

| File | Content |
| --- | --- |
| `js/config.js` | Tuning values |
| `js/game.js` | Run state and rules (no DOM) |
| `js/game-view.js` | Drawing of the run and HUD |
| `js/intro.js` | Christmas greeting sequence |
| `js/sfx.js` | Synthesised sound effects for obstacles and hits |
| `js/music.js` | Synthesised carols: Jingle Bells, We Wish You a Merry Christmas, Deck the Halls |
| `js/scenery.js` | Sky, land and snow |
| `js/landmarks.js` | Darmstadt: Mathildenhöhe, TU Darmstadt S2\|02, ULB and Schloss libraries, Mensa, döner shop, Luisenplatz, shop fronts (simplified drawings) |
| `js/sprites.js`, `js/font.js`, `js/draw.js` | Pixel art, bitmap font, canvas helpers |
| `js/main.js` | Screens, input and frame loop |

## Limitations

The music starts with the first click, and touch screens have no mute button. The best score is stored only in this browser. There is no upright (portrait) layout; a
narrow desktop window shows the game letterboxed. No pause button on touch screens.
