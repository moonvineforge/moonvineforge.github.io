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

## Assets

- `assets/fonts`: IM Fell English, EB Garamond and IBM Plex Mono (SIL Open Font License 1.1, licence
  texts next to the files), subset to Latin and converted to WOFF2; Clerk of Boston from the game
  (bnb-godot `theme/font`).
- `assets/img`: act maps, card back, stamp ring, wax seal and paper from bnb-godot, and in
  `assets/img/card` the layers of a paper card (paper, form, stamps, title rule, seal); fight backgrounds
  made from public-domain paintings (Luke Fildes, Étienne Trouvelot); a screenshot of the game.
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
