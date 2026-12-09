# moonvineforge.com

The website of Moonvine Forge Studios, served by GitHub Pages at https://moonvineforge.com.
It is a static site without a build step: `index.html`, `style.css` and `assets/site.js`, plus the
legal notice (`impressum.html`), the privacy policy (`datenschutz.html`) and `404.html`.

The page introduces Moonvine Forge and its two projects: Bureaucrats & Broomsticks, and
[RogueDeck Core](https://github.com/Paranoidgrinch/RogueDeck-Core), the engine it runs on.
Email addresses are written as `name (at) moonvineforge.com`, without mailto links.

## The cards

Part I shows five cards per character, built in HTML from the game's paper form
(bnb-godot `assets/cards/form/layout.json`): paper, printed form, cost stamp, title ink by rarity,
the Clerk of Boston hand, and the improved version with struck numbers and a wax seal. The card
data comes from the game's content document:

```bash
python3 tools/make-cards.py            # reads ../bnb-godot/content/game.roguedeck.json
```

It writes `assets/cards.js` (names, costs, rarity, kind, rules and improved rules, and the glossary
explanation of every term in them). The chosen cards are listed at the top of the script. The card
pictures are not done yet, so the picture box carries an "Illustration pending" stamp.

## The itch.io widget

The game section shows a widget for the itch.io page (game 5044391). While that page is
password-protected, itch answers its embed with "Not found", so `index.html` draws the widget itself
(`.itch-box`, cover in `assets/img/itch-cover.webp`) and loads nothing from itch.io. When the itch page is
public, set `data-itch-embed="on"` on `.itch-box`: `assets/site.js` then puts itch's own iframe in its place.
The itch.io section of `datenschutz.html` is prepared as an HTML comment and must be switched on with it.

## The paper

Part I is set on the same rag paper as the cards. `tools/make-paper-tile.py` (numpy, Pillow) writes
`assets/img/paper-tile.webp`, a seamless 1024 px tile made with the layers of the game's card paper
(bnb-godot `assets/cards/paper/make_paper.py`): base tone, soft clouds, fibre, grain and foxing.

## Assets

- `assets/fonts`: IM Fell English, EB Garamond and IBM Plex Mono (SIL Open Font License 1.1, licence
  texts next to the files), subset to Latin and converted to WOFF2; Clerk of Boston from the game
  (bnb-godot `theme/font`).
- `assets/img`: card back, stamp ring, wax seal and paper from bnb-godot; in `assets/img/card` the layers
  of a paper card (paper, form, stamps, title rule, seal); in `assets/img/rooms` the map's room tokens;
  `map-act-3-rooms.webp`, the whole Act III map of one run with its 57 rooms, rendered by the game's
  MapView at twice its size; fight backgrounds made from public-domain paintings (Luke Fildes, Étienne
  Trouvelot).
  Credits for third-party material are in the colophon at the end of `index.html`.
- `assets/count.js`: a local copy of the GoatCounter client (ISC licence). Statistics go to
  moonvineforge.goatcounter.com; outbound links carry `data-goatcounter-click`.
- Visitor counter: `.github/workflows/update-visitor-count.yml` reads the GoatCounter total every hour
  and commits it to `visitor-count.json`, which `assets/visitor-counter.js` shows in the footer.

## Local preview

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.
