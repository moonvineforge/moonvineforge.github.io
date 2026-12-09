# moonvineforge.com

The website of Moonvine Forge Studios, served by GitHub Pages at https://moonvineforge.com.
It is a static site without a build step: `index.html`, `style.css` and `assets/site.js`, plus the
legal notice (`impressum.html`), the privacy policy (`datenschutz.html`) and `404.html`.

The page introduces Moonvine Forge and its two projects: Bureaucrats & Broomsticks, and
[RogueDeck Core](https://github.com/Paranoidgrinch/RogueDeck-Core), the engine it runs on.
Email addresses are written as `name (at) moonvineforge.com`, without mailto links.

## Assets

- `assets/fonts`: IM Fell English, EB Garamond and IBM Plex Mono (SIL Open Font License 1.1, licence
  texts next to the files), subset to Latin and converted to WOFF2; Clerk of Boston from the game
  (bnb-godot `theme/font`).
- `assets/img`: act maps, card back, stamp ring, wax seal and paper from bnb-godot; fight backgrounds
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
