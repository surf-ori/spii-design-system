#!/usr/bin/env python3
"""Builds every SVG in assets/ from one place, and copies the deliverables data into spii-nav.js.

Run from the repo root:  python3 tools/build-assets.py
Sources: spii-deliverables.json (titles, colours, pictogram names) and the geometry below.
The logo geometry is the hexagon diagram of https://surf-ori.github.io/spii-overview/
(viewBox 0 0 320 260, hexagons 34 x 50, columns at x = 80/160/240, rows at y = 70/180).
"""
import math, html
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = json.loads((ROOT / "spii-deliverables.json").read_text())
ASSETS = ROOT / "assets"

# Brand colours (same as spii.css): light / dark
GREEN, GREEN_DARK = "#1f5c43", "#59b98a"
GREEN_SOFT, GREEN_SOFT_DARK = "#dfe9df", "#1e2c22"
MUTED, MUTED_DARK = "#4d5850", "#9fad9f"
SURFACE, SURFACE_DARK = "#ffffff", "#161c15"
LINE, LINE_DARK = "#d9d4c3", "#2b342a"

COLS = (80, 160, 240)
ROWS = (70, 180)


def hex_points(cx, cy, w=17, h=25, k=12):
    """Pointy-top hexagon as in the overview diagram: half width 17, half height 25, shoulders at +-12."""
    pts = [(cx, cy - h), (cx + w, cy - k), (cx + w, cy + k), (cx, cy + h), (cx - w, cy + k), (cx - w, cy - k)]
    return " ".join(f"{x:g},{y:g}" for x, y in pts)


# Pictograms: white strokes, drawn in a 44 x 44 box around (0, 0).
PICTOGRAMS = {
    # 1a Values and Principles: a balance
    "balance": '<path d="M0 -18V16M-10 16H10M-17 -11H17M-17 -11L-22 3M-17 -11L-12 3M17 -11L12 3M17 -11L22 3"/>'
               '<path d="M-22 3H-12A5 4 0 0 1 -22 3ZM12 3H22A5 4 0 0 1 12 3Z"/><circle cx="0" cy="-18" r="2.2"/>',
    # 1b Principles Alignment Self-Assessment Tool: a gauge
    "gauge": '<path d="M-18 8A18 18 0 0 1 18 8"/><path d="M-12.7 -4.7L-10 -2.6M0 -10V-6.5M12.7 -4.7L10 -2.6"/>'
             '<path d="M0 8L9 -4"/><circle cx="0" cy="8" r="2.6"/>',
    # 2a Landscape of Open Science infrastructures: a route with a destination pin
    "journey": '<path d="M-17 16C-6 16 -14 2 -3 2S6 -8 12 -8" stroke-dasharray="3 4"/><circle cx="-17" cy="16" r="3"/>'
               '<path d="M13 -2C9 -7 7 -10 7 -13A6 6 0 0 1 19 -13C19 -10 17 -7 13 -2Z"/>',
    # 2b Mapping of Infrastructures & Infrastructure development projects: a folded map with a pin
    "map": '<path d="M-19 -12L-7 -17L7 -12L19 -17V12L7 17L-7 12L-19 17Z"/><path d="M-7 -17V12M7 -12V17"/><path d="M0 4C-2.6 1 -3.6 -0.8 -3.6 -2.4A3.6 3.6 0 0 1 3.6 -2.4C3.6 -0.8 2.6 1 0 4Z"/>',
    # 3a Practical Interoperability Guidelines: two linked rings
    "interop": '<circle cx="-6" cy="0" r="11"/><circle cx="6" cy="0" r="11"/>',
    # 3b Interoperability Assessment Tool: a checklist on a clipboard
    "checklist": '<rect x="-14" y="-16" width="28" height="35" rx="3"/><path d="M-6 -16V-20H6V-16"/><path d="M-8 -5L-5 -2L0 -8M4 -5H9M-8 9L-5 12L0 6M4 9H9"/>',
}


def pictogram(name, cx, cy, scale, stroke):
    return (f'<g transform="translate({cx:g} {cy:g}) scale({scale:g})" fill="none" stroke="#fff" '
            f'stroke-width="{stroke / scale:g}" stroke-linecap="round" stroke-linejoin="round">{PICTOGRAMS[name]}</g>')


def dark_style(rules):
    return f'<style>@media (prefers-color-scheme: dark) {{ {rules} }}</style>'


def logo(with_pictograms=False):
    """The six hexagons of the overview page: reference model on top (green), tools below (grey)."""
    lines = "".join(f'<line x1="{x}" y1="{ROWS[0]}" x2="{x}" y2="{ROWS[1]}"/>' for x in COLS)
    lines += f'<line x1="{COLS[0]}" y1="{ROWS[0]}" x2="{COLS[2]}" y2="{ROWS[0]}"/>'
    hexes = []
    for d in DATA["deliverables"]:
        x = COLS[d["pair"] - 1]
        y = ROWS[0] if d["kind"] == "Reference model" else ROWS[1]
        cls = "model" if y == ROWS[0] else "tool"
        if with_pictograms:
            hexes.append(f'<a href="{d["url"]}"><title>{html.escape(d["id"].upper() + " " + d["title"])}</title>'
                         f'<polygon points="{hex_points(x, y)}" fill="{d["colour"]}" stroke="{d["colour"]}" stroke-width="3" stroke-linejoin="round"/>'
                         f'{pictogram(d["pictogram"], x, y, 0.62, 2.2)}</a>')
        else:
            hexes.append(f'<polygon class="{cls}" points="{hex_points(x, y)}"/>')
    style = (f'.lines{{stroke:{LINE}}} .model{{fill:{GREEN_SOFT};stroke:{GREEN}}} .tool{{fill:{SURFACE};stroke:{MUTED}}}'
             + dark_style(f'.lines{{stroke:{LINE_DARK}}} .model{{fill:{GREEN_SOFT_DARK};stroke:{GREEN_DARK}}} .tool{{fill:{SURFACE_DARK};stroke:{MUTED_DARK}}}'))
    style = style.replace("<style>", "").replace("</style>", "")
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 25 240 200" role="img" aria-label="SPII: three reference model parts, each with its tool">'
            f'<style>{style}</style>'
            f'<g class="lines" fill="none" stroke-width="1.5">{lines}</g>'
            f'<g stroke-width="1.5">{"".join(hexes)}</g></svg>\n')


def logo_inline():
    """The logo for the top bar, coloured with the page's tokens so it follows the site's theme choice."""
    lines = "".join(f'<line x1="{x}" y1="{ROWS[0]}" x2="{x}" y2="{ROWS[1]}"/>' for x in COLS)
    lines += f'<line x1="{COLS[0]}" y1="{ROWS[0]}" x2="{COLS[2]}" y2="{ROWS[0]}"/>'
    hexes = "".join(f'<polygon points="{hex_points(x, y)}" fill="var(--{f})" stroke="var(--{s})"/>'
                    for y, f, s in ((ROWS[0], "spii-green-soft", "spii-green"), (ROWS[1], "card", "muted-foreground")) for x in COLS)
    return (f'<svg viewBox="40 25 240 200" aria-hidden="true"><g fill="none" stroke="var(--border)" stroke-width="4">{lines}</g>'
            f'<g stroke-width="5" stroke-linejoin="round">{hexes}</g></svg>')


def favicon():
    """A square crop of the logo (the left two columns), thicker lines so it reads at 16 px, on a dark tile."""
    lines = (f'<line x1="80" y1="70" x2="160" y2="70"/><line x1="80" y1="70" x2="80" y2="180"/>'
             f'<line x1="160" y1="70" x2="160" y2="180"/>')
    hexes = "".join(f'<polygon points="{hex_points(x, y)}" fill="{fill}" stroke="{stroke}"/>'
                    for x in COLS[:2] for y, fill, stroke in ((ROWS[0], "#1e2c22", GREEN_DARK), (ROWS[1], "#161c15", MUTED_DARK)))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="40 45 160 160">'
            f'<rect x="40" y="45" width="160" height="160" rx="28" fill="#10140f"/>'
            f'<g fill="none" stroke="#2b342a" stroke-width="5">{lines}</g>'
            f'<g stroke-width="6" stroke-linejoin="round">{hexes}</g></svg>\n')


def deliverable_hex(d):
    """One deliverable: its hexagon in its colour with a white pictogram. Same proportions as the logo."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -27 40 54" role="img" aria-label="{html.escape(d["id"].upper() + " " + d["title"])}">'
            f'<polygon points="{hex_points(0, 0)}" fill="{d["colour"]}" stroke="{d["colour"]}" stroke-width="3" stroke-linejoin="round"/>'
            f'{pictogram(d["pictogram"], 0, 0, 0.62, 2.2)}</svg>\n')


def blank_hex():
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -27 40 54"><polygon points="{hex_points(0, 0)}" fill="#000" stroke="#000" stroke-width="3" stroke-linejoin="round"/></svg>\n'


def activity_svg(item):
    """One research-activity icon as a file: a 20 x 20 stroke drawing in currentColor (black when used as <img>)."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" '
            f'stroke-width="1.6" role="img" aria-label="{html.escape(item["name"])}">{item["svg"]}</svg>\n')


def activity_css():
    """One .spii-activity[data-activity="…"] rule per activity (the icon as a mask, so it takes the text colour)."""
    rules = []
    for g in DATA["activities"]["groups"]:
        for i in g["items"]:
            rules.append(f'.spii-activity[data-activity="{i["name"]}"] {{ --spii-activity-icon: url("assets/icons/activities/{i["slug"]}.svg"); }}')
    return "\n".join(rules)


def gorc_icon_svg(e):
    """One GORC element icon as a file: a 24 x 24 line drawing in currentColor."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" '
            f'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="{html.escape(e["title"])}"><path d="{e["path"]}"/></svg>\n')


GORC_STYLE = (".spii-gorc-cell polygon{fill:#fff;stroke:#2a2462;stroke-width:3}.spii-gorc-cell text{fill:#2a2462;font:700 15px Outfit,Arial,sans-serif;text-anchor:middle}"
              ".spii-gorc-cell path{fill:none;stroke:#2a2462;stroke-linecap:round;stroke-linejoin:round}"
              ".spii-gorc-cell[data-group=underpinning] polygon{fill:#1b74b9;stroke:#1b74b9}.spii-gorc-cell[data-group=core] polygon{fill:#2a2462;stroke:#2a2462}"
              ".spii-gorc-cell[data-group=underpinning] text,.spii-gorc-cell[data-group=core] text{fill:#fff}.spii-gorc-cell[data-group=underpinning] path,.spii-gorc-cell[data-group=core] path{stroke:#fff}"
              ".spii-gorc-credit{fill:#4d5850;font:400 11px Outfit,Arial,sans-serif;text-anchor:end}")


def gorc_honeycomb():
    """The GORC honeycomb as a standalone SVG (light colours), same geometry as SPII.gorcHoneycomb() in spii-nav.js."""
    R, PAD = 100, 12
    H = math.sqrt(3) * R
    w, h = PAD * 2 + R * 2 + 4 * 1.5 * R, PAD * 2 + H * 3
    pts = lambda l: " ".join(f"{x:.1f},{y:.1f}" for x, y in l)
    out = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" role="img" aria-label="The ten essential elements of a research commons (GORC)"><style>{GORC_STYLE}</style>']
    for e in DATA["gorc"]["elements"]:
        col, row, half = e["cell"]
        cx, cy = PAD + R + col * 1.5 * R, PAD + H / 2 + row * H / 2
        r = R - 5
        lines = e["figure"]
        if half:
            g, sgn, hh = 3, (-1 if half == "top" else 1), math.sqrt(3) * r / 2
            shape = pts([(cx - r + g, cy + sgn * g), (cx - r / 2, cy + sgn * hh), (cx + r / 2, cy + sgn * hh), (cx + r - g, cy + sgn * g)])
            top = half == "top"
            icon = f'<path transform="translate({cx - 11:.1f} {cy - 78 if top else cy + 6:.1f}) scale({22/24:.4f})" d="{e["path"]}" stroke-width="2.4"/>'
            y0 = cy - 40 - (len(lines) - 1) * 16 if top else cy + 42
            text = "".join(f'<text x="{cx:.1f}" y="{y0 + i * 16:.1f}">{html.escape(l)}</text>' for i, l in enumerate(lines))
        else:
            shape = pts([(cx + r * math.cos(math.pi / 3 * k), cy + r * math.sin(math.pi / 3 * k)) for k in range(6)])
            icon = f'<path transform="translate({cx - 17:.1f} {cy - 66:.1f}) scale({34/24:.4f})" d="{e["path"]}" stroke-width="1.6"/>'
            y0 = cy + 6 - (len(lines) - 1) * 9
            text = "".join(f'<text x="{cx:.1f}" y="{y0 + i * 18:.1f}">{html.escape(l)}</text>' for i, l in enumerate(lines))
        out.append(f'<g class="spii-gorc-cell" data-gorc="{e["id"]}" data-group="{e["group"]}"><polygon points="{shape}"/>{icon}{text}<title>{html.escape(e["title"])}</title></g>')
    out.append(f'<text class="spii-gorc-credit" x="{w - PAD:.0f}" y="{h - 2:.0f}">After GORC IM v1.1 (RDA), CC BY 4.0</text></svg>\n')
    return "".join(out)


def gorc_css():
    return "\n".join(f'.spii-gorc-icon[data-gorc="{e["id"]}"] {{ --spii-gorc-icon: url("assets/icons/gorc/{e["id"]}.svg"); }}' for e in DATA["gorc"]["elements"])


def research_object_css():
    """One .spii-research-object[data-research-object="<slug>"] rule per research object type."""
    return "\n".join(f'.spii-research-object[data-research-object="{i["slug"]}"] {{ --spii-research-object-icon: url("assets/icons/research-objects/{i["slug"]}.svg"); }}' for i in DATA["researchObjects"]["items"])


def vocabulary_svg(item):
    """One vocabulary icon as a file: a 24 x 24 stroke drawing in currentColor."""
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" '
            f'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="{html.escape(item["name"])}">{item["svg"]}</svg>\n')


def vocabulary_css():
    """One .spii-vocabulary[data-vocabulary="<slug>"] rule per vocabulary."""
    return "\n".join(f'.spii-vocabulary[data-vocabulary="{i["slug"]}"] {{ --spii-vocabulary-icon: url("assets/icons/vocabularies/{i["slug"]}.svg"); }}' for i in DATA["vocabularies"]["items"])


def main():
    (ASSETS / "hex").mkdir(parents=True, exist_ok=True)
    (ASSETS / "spii-logo.svg").write_text(logo())
    (ASSETS / "spii-logo-pictograms.svg").write_text(logo(with_pictograms=True))
    (ASSETS / "favicon.svg").write_text(favicon())
    (ASSETS / "hex" / "hex.svg").write_text(blank_hex())
    for d in DATA["deliverables"]:
        (ASSETS / "hex" / f'{d["id"]}.svg').write_text(deliverable_hex(d))
    (ASSETS / "icons" / "activities").mkdir(parents=True, exist_ok=True)
    for g in DATA["activities"]["groups"]:
        for i in g["items"]:
            (ASSETS / "icons" / "activities" / f'{i["slug"]}.svg').write_text(activity_svg(i))
    (ASSETS / "icons" / "research-objects").mkdir(parents=True, exist_ok=True)
    for i in DATA["researchObjects"]["items"]:
        (ASSETS / "icons" / "research-objects" / f'{i["slug"]}.svg').write_text(activity_svg(i))
    (ASSETS / "icons" / "vocabularies").mkdir(parents=True, exist_ok=True)
    for i in DATA["vocabularies"]["items"]:
        (ASSETS / "icons" / "vocabularies" / f'{i["slug"]}.svg').write_text(vocabulary_svg(i))
    (ASSETS / "icons" / "gorc").mkdir(parents=True, exist_ok=True)
    for e in DATA["gorc"]["elements"]:
        (ASSETS / "icons" / "gorc" / f'{e["id"]}.svg').write_text(gorc_icon_svg(e))
    (ASSETS / "gorc-honeycomb.svg").write_text(gorc_honeycomb())
    css = ROOT / "spii.css"
    css.write_text(re.sub(r"/\* ACTIVITIES:BEGIN.*?ACTIVITIES:END \*/", lambda m: "/* ACTIVITIES:BEGIN (tools/build-assets.py) */\n" + activity_css() + "\n/* ACTIVITIES:END */", css.read_text(), flags=re.S))
    css.write_text(re.sub(r"/\* GORC:BEGIN.*?GORC:END \*/", lambda m: "/* GORC:BEGIN (tools/build-assets.py) */\n" + gorc_css() + "\n/* GORC:END */", css.read_text(), flags=re.S))
    css.write_text(re.sub(r"/\* RESEARCH-OBJECTS:BEGIN.*?RESEARCH-OBJECTS:END \*/", lambda m: "/* RESEARCH-OBJECTS:BEGIN (tools/build-assets.py) */\n" + research_object_css() + "\n/* RESEARCH-OBJECTS:END */", css.read_text(), flags=re.S))
    css.write_text(re.sub(r"/\* VOCABULARIES:BEGIN.*?VOCABULARIES:END \*/", lambda m: "/* VOCABULARIES:BEGIN (tools/build-assets.py) */\n" + vocabulary_css() + "\n/* VOCABULARIES:END */", css.read_text(), flags=re.S))
    nav = ROOT / "spii-nav.js"
    src = nav.read_text()
    block = "/* DATA:BEGIN (tools/build-assets.py) */ " + json.dumps(DATA, ensure_ascii=False) + " /* DATA:END */"
    src = re.sub(r"/\* DATA:BEGIN.*?DATA:END \*/", lambda m: block, src, flags=re.S)
    logo_block = "/* LOGO:BEGIN */ " + json.dumps(logo_inline()) + " /* LOGO:END */"
    nav.write_text(re.sub(r"/\* LOGO:BEGIN.*?LOGO:END \*/", lambda m: logo_block, src, flags=re.S))
    print("assets and spii-nav.js updated")


if __name__ == "__main__":
    main()
