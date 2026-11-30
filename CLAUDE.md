# CLAUDE.md

The SPII design system: a static layer on top of oat, published with GitHub Pages (branch `main`, root). See `README.md`.

## Check before you publish (rule, 2026-11-30)

Slips such as a wrong short link in a QR code cost the maintainer's trust, so:

- **Take what the maintainer supplies literally.** A QR code, link, name, ORCID, DOI or other identifier is copied exactly, never retyped. If it has to be converted (for example a supplied QR SVG restyled for the slides), check afterwards that the result matches the original exactly: decode the QR code and compare the text.
- **Open or decode every link and QR code before publishing.** That means fetching each URL and checking it does not return a 404 without a login, and decoding each QR code from the rendered page. In your report, say what you checked and how.
- **Not checked is not done.** Anything you could not check is named explicitly as unchecked, and never reported as working.
## Conventions

- No build step for sites. The only generator is `tools/build-assets.py`: run it after changing `spii-deliverables.json` or a pictogram; it rewrites `assets/*.svg`, `assets/hex/*.svg` and the DATA/LOGO blocks in `spii-nav.js`. Don't hand-edit those generated parts.
- The logo is the hexagon diagram of https://surf-ori.github.io/spii-overview/ (two rows of three, reference model on top, tools below, connected). Keep the 1a↔1b, 2a↔2b, 3a↔3b pairing visible in anything you draw.
- English for all user-facing text. Colours in CSS via the tokens, not hard-coded hex values.
- Check changes by serving the repo (`python3 -m http.server`) and looking at `index.html` in light, dark and at phone width.
