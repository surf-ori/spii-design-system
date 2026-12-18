# SPII design system

One look for the SPII sites (Strategic Plan for Integrated Infrastructure): tokens, type, the logo, a hexagon with a pictogram per deliverable, and the shared top bar with the site menu and the theme choice. A thin layer on top of [oat](https://oat.ink) (`@knadh/oat@1.0.0`, MIT), modelled on the [DURF design system](https://durf-project.github.io/durf-design-system/).

Documentation with examples: https://surf-ori.github.io/spii-design-system/

## Use in a site

Put this in the head of every page, in this order. Load `spii-nav.js` without `defer`, so the theme is set before anything paints.

    <link rel="stylesheet" href="https://surf-ori.github.io/spii-design-system/lib/oat.min.css">
    <link rel="stylesheet" href="https://surf-ori.github.io/spii-design-system/spii.css">
    <script src="https://surf-ori.github.io/spii-design-system/spii-nav.js"></script>
    <script src="https://surf-ori.github.io/spii-design-system/lib/oat.min.js" defer></script>

The top bar goes first in the body, or at `<div id="spii-topbar"></div>`. A floating **Feedback** button sits at the bottom right (as on the DURF sites): it opens a short dialog and then the issue form `.github/ISSUE_TEMPLATE/feedback.yml` of the repo the page lives in, with the text filled in. On `<html>`: `data-feedback-field` names the form field that gets the text (default `feedback`), `data-feedback-repo` overrides the repo, `data-feedback-email` also offers e-mail. `data-feedback="off"` on the script tag leaves the button out. `data-topbar="off"` on the script tag keeps only the theme and `window.SPII`. `?embed` in the URL hides the bar, page head and footer.

**Contents:** `SPII.toc({ root, levels, filter })` adds a floating *Contents* button (bottom left, as in the Principles Alignment Self-Assessment Tool) with a drawer of the page's headings (`levels`, default `"h2,h3"`; a third level is indented further) and marks the one in view. Call it after the content is built; a static page can put `data-spii-toc="h2,h3"` on the element that holds its headings instead. Headings without an id get one.

**The same footer everywhere:** `<footer class="spii-footer" data-spii-footer>…</footer>` gets the shared footer text: which deliverable the page belongs to (from `data-accent` on `<html>`, or the attribute's own value), how to give feedback with a link to its issue tracker, the way of working, the SPII overview, and the AI note. What the element holds stays as a fallback without the script. `SPII.footerHtml(id)` gives the same text for pages that build themselves later.

Optionally give a site the colour of its deliverable: `<html data-accent="2a">` (`1a` … `3b`).

## Files

- `spii.css`: tokens (brand green, the six deliverable colours, oat recoloured, Outfit type), top bar, page head, hexagon, card, tag, callout, colour strip, footer.
- `spii-nav.js`: top bar with the site menu, the floating feedback button, theme choice (system, light, dark; stored as `spii-theme` in localStorage and shared by all SPII sites), favicon, and `window.SPII` (`deliverables`, `deliverable(id)`, `assets`, `theme()`, `setTheme(t)`, event `spii:theme`).
- `spii-deliverables.json`: the six deliverables (id, kind, title, short label, summary, URL, repo, colour, pictogram). The single source for the menu.
- `assets/spii-logo.svg`: the hexagon diagram of the overview page, as the logo (follows the system's light/dark mode). `assets/spii-logo-pictograms.svg`: large version with the pictograms, each hexagon a link. `assets/favicon.svg`: square crop for browser tabs.
- `assets/icons/activities/<slug>.svg`: the twelve research-activity icons (research life cycle and research administration), 20 × 20 stroke drawings. In a page: `<span class="spii-activity" data-activity="Discover">`; in a script: `SPII.activities`, `SPII.activity(name)`, `SPII.activityIcon(name, size, colour)`. The drawings live in `spii-deliverables.json` under `activities`.
- `assets/icons/research-objects/<slug>.svg`: the six research object types of the [SPII 2A taxonomy](https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/) (publication, data, software, semantic-object, collection, project), 20 × 20 stroke drawings. In a page: `<span class="spii-research-object" data-research-object="software">`; in a script: `SPII.researchObjects`, `SPII.researchObject(slug)` (with `concept`, the taxonomy URI), `SPII.researchObjectIcon(slug, size, colour)`. The drawings live in `spii-deliverables.json` under `researchObjects`.
- Vocabularies: the six vocabularies (tool classes and practices) under the lifecycles of the [SPII 2A taxonomy](https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/), each with an icon (24 × 24): open science practices, PRISM tool categories, tool functions, survey activities, SPII activities, EOSC service classes. Files: `assets/icons/vocabularies/<slug>.svg`; in a page `<span class="spii-vocabulary" data-vocabulary="prism">`; in a script `SPII.vocabularies`, `SPII.vocabulary(slug or scheme)` and `SPII.vocabularyIcon(slug, size, colour)`. The data live in `spii-deliverables.json` under `vocabularies`.
- Deliverables and GORC: each deliverable has its primary and secondary GORC elements in `spii-deliverables.json` (`deliverables[].gorc`, a SPII draft): since 16 December 2026 (feedback of Jason Maassen and Maurits van der Graaf) values and principles (1A, 1B) ↔ governance, engagement (researcher-centric), human capacity, rules of participation and sustainability; landscape (2A, 2B) ↔ services & tools, ICT (compute, storage, AAI) and research objects; interoperability (3A, 3B) ↔ interoperability & standards, with research objects (Part B of the guidelines), services & tools and ICT as secondary. The same three are the three steps of the providers' route (describe, align, assess). In a script `SPII.deliverableGorc(id)`; `SPII.gorcHoneycomb({ lit, half })` shows primary elements in full colour and secondary ones light. Used on the overview page, in the matrix on the index page and in the GORC minimap of the 2A and 3A explainers.
- GORC essential elements: the ten elements of the [GORC International Model v1.1](https://doi.org/10.15497/RDA00119) (RDA, 2024, CC BY 4.0) as a honeycomb after the GORC IG Typology figure, with line icons from the [DURF GORC profile](https://github.com/durf-project/gorc-profile) (CC BY 4.0). Files: `assets/gorc-honeycomb.svg` (standalone, light colours) and `assets/icons/gorc/<id>.svg` (24 × 24). In a page: `<span class="spii-gorc-icon" data-gorc="engagement">`; in a script: `SPII.gorc` (id, title, figure label, group, cell, icon path, a quote from the model), `SPII.gorcElement(id)`, `SPII.gorcIcon(id, size, colour)` and `SPII.gorcHoneycomb({ lit, labels, icons, focusable, credit })`, styled by the `.spii-gorc` rules in `spii.css` (tokens `--spii-gorc-navy`, `--spii-gorc-blue`, `--spii-gorc-lit`). The data live in `spii-deliverables.json` under `gorc`.
- The research landscape taxonomy (MaLDReTH extended, SKOS JSON-LD) lives in SPII 2A: [taxonomy](https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/). `taxonomy/` here only redirects there.
- `assets/hex/<id>.svg`: each deliverable's hexagon with its pictogram; `assets/hex/hex.svg`: the plain shape (for masks).
- `fonts/`: Outfit (SIL Open Font License). `lib/`: oat 1.0.0 (MIT).
- `index.html`: the documentation page, with the interactive six-hexagon figure.
- Journey bar (`spii-journey.js`, `SPIIJourney`): one infrastructure (as a service) through the three steps of the providers' route: Describe (and place on the landscape) in [2B](https://surf-ori.github.io/spii-2b-infrastructure-mapping/), Principles in [1B](https://surf-ori.github.io/spii-1b-principles-alignment-tool/), Interoperability in [3B](https://surf-ori.github.io/spii-3b-toolbox-shared-tools/). The bar stays in view under the top bar while scrolling (sticky; its height in `--spii-journey-h` for a tool's own sticky bar) and offers the next step not done yet. The state lives in this browser (`localStorage` "spii-journey.v1", shared by the SPII pages): the service (its catalogue id, so each tool finds the same infrastructure again) and which steps are done. The order is free, each tool keeps its own saving (1B its Word report) and its own overview; a tool adds its own actions to the bar. Styles in `spii.css` (`.spii-journey`).
- Export and import (`spii-export.js`, `SPIIExport`), one for every tool, after those of SPII 1B: Word (.docx, written in the browser, no library), Print / save as PDF (the browser's own, from a hidden frame), JSON and Markdown, the export menu and the import dialog with a drop zone (styles `.spii-menu`, `.spii-import` in `spii.css`). A document is a list of blocks (title, meta, h2, h3, p, note, table, pagebreak) from which all formats are made; `SPIIExport.word` gives the parts to a tool that writes its own Word body (1B). It also makes the **joint summary** of one infrastructure (as a service): its description and place on the landscape (2B), its principles (1B) and its interoperability (3B). Each tool keeps its own part; the summary reads the shared formats (the catalogue's service bundle, the 3B report) and the principles part that 1B writes, and the answers of 3B's assessment form (a person's answer per recommendation, next to 3B's automatic verdict, in part 4). Exported as JSON, it can be imported in any of the three tools: each part goes back to its tool (1B only fills what is still empty). All text is escaped in every format, links only http(s).
- Research landscape wheel (`spii-wheel.js`, `SPIIWheel`): the wheel of the [2A research landscape](https://surf-ori.github.io/spii-2a-landscape-researcher-journey/explore/), drawn from the 2A taxonomy: research object types, a ring with the GORC icon of each stage, the MaLDReTH stages plus Assessment, the research phases as chevrons, and (in 2A and 3A) lifecycle shells. Put `SPIIWheel.draw(model, opts)` in `<svg class="spii-wheel">`, styled by the `.spii-wheel` rules in `spii.css`. For tools, `opts.blocks` fills each stage with graded blocks (one per principle or guideline, coloured by level on `opts.scale`, worst to best), to show compliance per stage; `SPIIWheel.scaleLegend(scale)` gives the legend and `SPIIWheel.fromSegments(list)` draws other segments than the stages; `opts.blockCols` sets blocks side by side when a segment holds many. `SPIIWheel.recentre(model, crosswalk)` swaps the main circle: another lifecycle in the middle, the MaLDReTH stages round it as the shell `maldreth`. `opts.badges` shows per segment an icon and a count for each vocabulary; segments can carry their own `colour`; a shell with `style: "chevron"` is drawn as curved chevrons (as the research phases), and shell arcs over exactly the same segments share that range side by side. The 2A and 3A explainers load it from here.

## The six deliverables

| Id | Kind | Title | Colour |
| --- | --- | --- | --- |
| 1A | Reference model | Values and Principles | #7B3FB0 |
| 1B | Tool | Principles Alignment Self-Assessment Tool | #52247D |
| 2A | Reference model | Landscape of Open Science infrastructures | #E8702A |
| 2B | Tool | Mapping of Infrastructures & Infrastructure development projects | #B04A12 |
| 3A | Reference model | Practical Interoperability Guidelines | #1F86C1 |
| 3B | Tool | Interoperability Assessment Tool | #145F8C |

Each pair shares a hue: the reference model is the lighter tone, its tool the deeper one. In CSS: `--spii-<id>`, `--spii-<id>-ink`, `--spii-<id>-tint`, `--spii-<id>-on`, or `data-deliverable="<id>"` on an element for `--deliv-color`, `--deliv-ink`, `--deliv-tint`, `--deliv-on`.

## Changing the menu, colours or pictograms

Edit `spii-deliverables.json` (and the pictograms in `tools/build-assets.py`), then run

    python3 tools/build-assets.py

It rewrites every SVG in `assets/` and copies the data and the inline logo into `spii-nav.js`. Keep the colours in `spii.css` in step with the JSON.

## Licence

EUPL-1.2, as the DURF design system it is based on. oat: MIT (`lib/oat.LICENSE`). Outfit: SIL Open Font License.
