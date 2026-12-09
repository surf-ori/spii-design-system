/* SPII research landscape wheel: a component of the SPII design system (spii-wheel.js).
   Reads the SPII 2A taxonomy (SKOS JSON-LD) and draws it as a wheel in SVG.
   Used by the 2A landscape explainer and the 3A guidelines explainer; tools can use it to show compliance
   per stage with graded blocks (opts.blocks, opts.scale; see blocks()).
     SPIIWheel.fromSegments(list)       -> a model from plain segments [{ id, label, notation, icon, kind }], without the taxonomy
     SPIIWheel.scaleLegend(scale)       -> HTML legend for a grading scale
     SPIIWheel.recentre(model, crosswalk) -> a model with that lifecycle as the main circle and the stages as shell "maldreth"
     SPIIWheel.load(url)                -> Promise of a model
     SPIIWheel.draw(model, opts)        -> SVG markup (a <g>) of the wheel
     SPIIWheel.shellOuter(model, ids, opts) -> outer radius of the shells
     SPIIWheel.geometry(model, opts)    -> { angle(id), point(id, r), polar(frac, r), arc(i, r0, r1) }
     SPIIWheel.shells(model, ids, opts) -> SVG markup of other lifecycles laid over the stages as outer arcs
   The wheel, from the centre out: the hub with the research object types; a ring of GORC icons; the MaLDReTH stages
   plus Assessment; shells; the research phases (before, during, after) as chevrons. Tool classes per stage come from four vocabularies (PRISM, Scholarly Communication Lifecycle (Bosman&Kramer), SPII activities, EOSC).
   Colours come from CSS custom properties on the page: --land-m, --land-cycle, --land-spii.
   No dependencies. */
(function () {
  "use strict";
  var TAX = "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape.jsonld";
  var val = function (x) { return x && typeof x === "object" ? x["@value"] : x; };
  var arr = function (x) { return Array.isArray(x) ? x : x ? [x] : []; };
  var short = function (id) { return String(id).split("#").pop(); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  function parse(doc) {
    var g = doc["@graph"], byId = {};
    g.forEach(function (n) { byId[n["@id"]] = n; });
    var scheme = g.filter(function (n) { return n["@type"] === "skos:ConceptScheme" && /\/research-landscape$/.test(n["@id"]); })[0];
    var base = scheme["@id"];
    var list = function (s) { var c = byId[base + "/" + s]; return c && c["skos:memberList"] ? c["skos:memberList"]["@list"].map(function (m) { return short(m["@id"]); }) : []; };
    var colLabel = function (s) { var c = byId[base + "/" + s]; return c ? val(c["skos:prefLabel"]) : s; };
    var m = list("maldreth-lifecycle"), beyond = list("beyond-the-data-lifecycle"), cycle = list("repeating-cycle");
    var concepts = {};
    g.filter(function (n) { return n["@type"] === "skos:Concept" && (n["skos:inScheme"] || {})["@id"] === base; }).forEach(function (n) {
      var id = short(n["@id"]);
      concepts[id] = { id: id, label: val(n["skos:prefLabel"]), notation: n["skos:notation"] || "", def: val(n["skos:definition"]) || "",
        original: val(n["spii:maldrethDefinition"]) || "", scope: val(n["skos:scopeNote"]) || "", icon: n["spii:iconSvg"] || "",
        audience: arr(n["dct:audience"]).map(function (a) { return short(a["@id"]); }), ori: n["spii:oriTraceability"] || "", oriNote: val(n["spii:oriNote"]) || "",
        role: n["spii:role"] || (n["dct:identifier"] ? "prism" : ""), examples: arr(n["skos:example"]).map(val),
        broader: arr(n["skos:broader"]).map(function (x) { return short(x["@id"]); }),
        narrower: arr(n["skos:narrower"]).map(function (x) { return short(x["@id"]); }),
        replacedBy: arr(n["dct:isReplacedBy"]).map(function (x) { return short(x["@id"]); }),
        deprecated: !!n["owl:deprecated"] };
    });
    var order = m.concat(beyond);
    var up = function (id, d) { d = d || 0; if (order.indexOf(id) >= 0) return [id]; var c = concepts[id]; if (!c || d > 4) return []; return (c.replacedBy.length ? c.replacedBy : c.broader).reduce(function (a, x) { return a.concat(up(x, d + 1)); }, []); };
    // tool classes: PRISM categories (skos:narrower) and the SPII activities and EOSC service classes (skos:narrowMatch)
    var VOCAB = { "kramer-bosman-workflow": "Scholarly Communication Lifecycle (Bosman&Kramer): research activities", "spii-activities": "SPII research activities", "eosc-service-classification": "EOSC service classification", "kramer-bosman-tool-functions": "Scholarly Communication Lifecycle (Bosman&Kramer): tool functions", "open-science-practices": "Open science practices (Bosman et al., 2026)" };
    var tc = function (n) { return n ? { id: short(n["@id"]), uri: n["@id"], label: val(n["skos:prefLabel"]), def: val(n["skos:definition"]) || val(n["skos:note"]) || "", examples: arr(n["skos:example"]).map(val), use: val(n["skos:scopeNote"]) || "", icon: n["spii:iconSvg"] || "", audience: arr(n["dct:audience"]).map(function (a) { return short(a["@id"]); }), ori: n["spii:oriTraceability"] || "", oriNote: val(n["spii:oriNote"]) || "" } : null; };
    var slices = order.map(function (id) {
      var c = concepts[id], node = byId[base + "#" + id], nm = arr(node["skos:narrowMatch"]).map(function (x) { return byId[x["@id"]]; }).filter(Boolean);
      var classes = [{ vocab: "prism", label: "PRISM tool categories (MaLDReTH II)", items: c.narrower.map(function (x) { return concepts[x]; }).filter(function (k) { return k && k.role === "prism"; }).map(function (k) { return { id: k.id, label: k.label, def: k.def, examples: k.examples, audience: k.audience, ori: k.ori, oriNote: k.oriNote }; }) }];
      Object.keys(VOCAB).forEach(function (v) { classes.push({ vocab: v, label: VOCAB[v], items: nm.filter(function (n) { return n["@id"].indexOf(base + "/" + v + "#") === 0; }).map(tc) }); });
      return Object.assign({}, c, { kind: cycle.indexOf(id) >= 0 ? "cycle" : m.indexOf(id) >= 0 ? "m" : "spii", classes: classes,
        subs: [], cats: classes[0].items });
    });
    var phaseCol = byId[base + "/research-phases"];
    var phases = phaseCol ? phaseCol["skos:memberList"]["@list"].map(function (x) { var c = byId[x["@id"]]; return { id: x["@id"].split("/").pop(), label: val(c["skos:prefLabel"]), items: c["skos:memberList"]["@list"].map(function (y) { return short(y["@id"]); }) }; }) : [];
    // research object types
    var otId = base + "/research-object-type", ot = byId[otId];
    var objects = g.filter(function (n) { return (n["skos:inScheme"] || {})["@id"] === otId; }).map(function (n) {
      return { id: short(n["@id"]), uri: n["@id"], label: val(n["skos:prefLabel"]), def: val(n["skos:definition"]), note: val(n["skos:note"]) || "",
        lifecycle: n["spii:lifecycleModel"] ? n["spii:lifecycleModel"]["@id"].replace(base + "/", "") : null, icon: n["spii:iconSvg"] || "" };
    });
    // crosswalks: every other concept scheme under the base whose concepts have skos mappings to the landscape
    var REL = ["exactMatch", "closeMatch", "broadMatch", "narrowMatch", "relatedMatch"];
    var crosswalks = {};
    ["kramer-bosman-workflow", "research-software-lifecycle", "eosc-service-classification"].forEach(function (k) {
      var sid = base + "/" + k, s = byId[sid]; if (!s) return;
      var col = byId[sid + "/order"];
      // the phases or classes of the other model: its top concepts (narrower ones, such as the activities of the Scholarly Communication Lifecycle, are tool classes)
      var items = g.filter(function (n) { return n["@type"] === "skos:Concept" && (n["skos:inScheme"] || {})["@id"] === sid && n["skos:topConceptOf"]; });
      if (col) { var ord = col["skos:memberList"]["@list"].map(function (x) { return x["@id"]; }); items.sort(function (a, b) { return ord.indexOf(a["@id"]) - ord.indexOf(b["@id"]); }); }
      crosswalks[k] = { id: k, label: val(s["skos:prefLabel"]), description: val(s["dct:description"]), note: val(s["skos:editorialNote"]),
        sources: arr(s["dct:source"]).map(function (x) { return x["@id"]; }),
        items: items.map(function (n) {
          var rel = {}; REL.forEach(function (r) { rel[r] = arr(n["skos:" + r]).map(function (x) { return short(x["@id"]); }).filter(function (x) { return concepts[x]; }); });
          var main = rel.exactMatch.concat(rel.closeMatch, rel.broadMatch, rel.narrowMatch);
          return { id: short(n["@id"]), label: val(n["skos:prefLabel"]), def: val(n["skos:definition"]) || "", note: val(n["skos:note"]) || "",
            scope: val(n["skos:scopeNote"]) || "", examples: arr(n["skos:example"]).map(val), group: n["spii:lifecycleCycle"] || "", rel: rel,
            quality: n["spii:matchQuality"] || "", why: val(n["spii:matchNote"]) || "", shell: n["spii:shellLabel"] || "",
            // the slices it lands on: main matches strongly, related ones weakly (narrower activities fold into their stage)
            strong: uniq(main.reduce(function (a, x) { return a.concat(up(x)); }, [])),
            weak: uniq(rel.relatedMatch.reduce(function (a, x) { return a.concat(up(x)); }, [])) };
        }) };
    });
    var persp = {};
    var perspIcons = {};
    g.filter(function (n) { return /\/gorc-perspective#/.test(n["@id"]); }).forEach(function (n) { persp[short(n["@id"])] = val(n["skos:prefLabel"]); perspIcons[short(n["@id"])] = { svg: n["spii:iconSvg"] || "", viewBox: n["spii:iconViewBox"] || "0 0 20 20" }; });
    return { base: base, version: scheme["owl:versionInfo"], groups: [{ id: "m", label: colLabel("maldreth-lifecycle"), items: m }, { id: "spii", label: colLabel("beyond-the-data-lifecycle"), items: beyond }],
      cycle: cycle, phases: phases, phasesNote: phaseCol ? val(phaseCol["skos:scopeNote"]) : "", slices: slices, byId: concepts, objects: objects, objectScheme: ot ? { label: val(ot["skos:prefLabel"]), description: val(ot["dct:description"]), note: val(ot["skos:editorialNote"]) } : null,
      crosswalks: crosswalks, perspectives: persp, perspIcons: perspIcons, up: up };
  }
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }

  function load(url) {
    return fetch(url || TAX).then(function (r) { if (!r.ok) throw new Error("taxonomy " + r.status); return r.json(); }).then(parse);
  }

  // ---------- geometry ----------
  function geometry(model, o) {
    o = Object.assign({ cx: 0, cy: 0, r0: 120, r1: 330 }, o || {});
    var n = model.slices.length, idx = {};
    model.slices.forEach(function (s, i) { idx[s.id] = i; });
    var polar = function (frac, r) { var a = frac * 2 * Math.PI - Math.PI / 2; return [o.cx + r * Math.cos(a), o.cy + r * Math.sin(a)]; };
    return {
      o: o, n: n, polar: polar,
      angle: function (id) { return (idx[id] + 0.5) / n; },
      point: function (id, r) { return polar((idx[id] + 0.5) / n, r); },
      arc: function (i, r0, r1, pad) {
        pad = pad == null ? 0.0035 : pad;
        var a0 = i / n + pad, a1 = (i + 1) / n - pad, p = [polar(a0, r1), polar(a1, r1), polar(a1, r0), polar(a0, r0)];
        return "M" + f(p[0]) + "A" + r1 + "," + r1 + " 0 0 1 " + f(p[1]) + "L" + f(p[2]) + "A" + r0 + "," + r0 + " 0 0 0 " + f(p[3]) + "Z";
      },
      index: function (id) { return idx[id]; }
    };
  }
  function f(p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }
  function icon(svg, x, y, size, colour) {
    return '<svg x="' + (x - size / 2).toFixed(1) + '" y="' + (y - size / 2).toFixed(1) + '" width="' + size + '" height="' + size + '" viewBox="0 0 20 20" fill="none" stroke="' + colour + '" stroke-width="1.6" aria-hidden="true">' + svg + "</svg>";
  }
  var COLOUR = { m: "var(--land-m, var(--spii-land-m))", cycle: "var(--land-cycle, var(--spii-land-cycle))", spii: "var(--land-spii, var(--spii-land-spii))" };
  var ON = "var(--w-on-band, var(--spii-wheel-on-band, #fff))";

  /* The wheel, from the centre out (each layer a <g> with a class, so a page can show, hide or dim it with CSS):
     .w-centre   the hub, with the research object types
     .w-persp    a ring of GORC icons per stage: Services & Tools (researcher-facing), Compute, Storage, Network, AAI (enabling)
     .w-slices   one <g class="w-slice" data-id data-kind> per stage: band, code (inner end), icon with its name under it (outer end)
     .w-phases   the research phases (before, during, after) as curved chevrons; opts.phaseR sets their inner radius
                 (default just outside the stages; a page with shells puts them outside the shells: SPIIWheel.shellOuter)
     .w-chips    empty: pages put crosswalk tags here with SPIIWheel.chips() */
  function draw(model, opts) {
    var G = geometry(model, opts), o = G.o, s = '<g class="w-wheel">';
    // the hub with the research object types
    var hubR = o.r0 - 40;
    s += '<g class="w-centre"><circle cx="' + o.cx + '" cy="' + o.cy + '" r="' + hubR + '" class="w-hub"/>';
    s += '<text class="w-hub-title" x="' + o.cx + '" y="' + (o.cy - 4) + '" text-anchor="middle">Research</text><text class="w-hub-title" x="' + o.cx + '" y="' + (o.cy + 20) + '" text-anchor="middle">objects</text>';
    s += '<g class="w-objects">';
    model.objects.forEach(function (ob, k) {
      var rr = hubR - 32, a = k / model.objects.length - 0.5 / model.objects.length, p = [o.cx + rr * Math.cos(a * 2 * Math.PI - Math.PI / 2), o.cy + rr * Math.sin(a * 2 * Math.PI - Math.PI / 2)];
      var ic = ob.icon || (window.SPII && SPII.researchObject && SPII.researchObject(ob.id) ? SPII.researchObject(ob.id).svg : "");
      s += '<g class="w-object" data-object="' + ob.id + '" tabindex="0" role="button" aria-label="' + esc(ob.label) + '"><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="21"/>' + icon(ic, p[0], p[1], 24, "currentColor") + "<title>" + esc(ob.label) + "</title></g>";
    });
    s += "</g></g>";
    // GORC perspective: a ring between the hub and the stages, with the GORC icon(s) of each stage
    s += '<g class="w-persp">';
    model.slices.forEach(function (sl, i) {
      var ks = ["researcher-facing", "enabling"].filter(function (k) { return sl.audience.indexOf(k) >= 0; }), mid = (i + 0.5) / G.n, span = 1 / G.n, rr = (hubR + o.r0) / 2;
      s += '<g class="p-cell" data-id="' + sl.id + '" data-audience="' + ks.join(" ") + '"><path class="p-seg" d="' + G.arc(i, hubR + 4, o.r0 - 3) + '"/>';
      ks.forEach(function (k, j) {
        var ic = model.perspIcons && model.perspIcons[k]; if (!ic || !ic.svg) return;
        var off = ks.length > 1 ? (j ? 0.2 : -0.2) * span : 0, pt = G.polar(mid + off, rr), sz = 24;
        s += '<svg class="p-icon p-icon-' + k + '" x="' + (pt[0] - sz / 2).toFixed(1) + '" y="' + (pt[1] - sz / 2).toFixed(1) + '" width="' + sz + '" height="' + sz + '" viewBox="' + ic.viewBox + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><title>' + esc(model.perspectives[k] || k) + "</title>" + ic.svg + "</svg>";
      });
      s += "</g>";
    });
    s += "</g>";
    // the stages: code at the inner end, icon with its name under it at the outer end
    s += '<g class="w-slices">';
    model.slices.forEach(function (sl, i) {
      var c = sl.colour || COLOUR[sl.kind], mid = (i + 0.5) / G.n, cc = G.polar(mid, o.r1 - 58), ip = [cc[0], cc[1] - 12], lp = [cc[0], cc[1] + 22], cp = G.polar(mid, o.r0 + 17);
      var amp = sl.label.indexOf(" & ") > 0, words = amp ? sl.label.split(" & ") : wrap2(sl.label), bl = o.blocks && o.blocks[sl.id], fg = o.blocks ? c : ON;
      s += '<g class="w-slice' + (o.blocks ? " has-blocks" : "") + '" data-id="' + sl.id + '" data-kind="' + sl.kind + '" tabindex="0" role="button" aria-label="' + esc(sl.label + (o.blocks ? blockSummary(bl, o) : "")) + '">';
      s += '<path class="w-band" d="' + G.arc(i, o.r0, o.r1) + '" fill="' + c + '"' + (o.blocks ? ' fill-opacity="0.07"' : "") + "/>";
      s += '<path class="w-hit" d="' + G.arc(i, o.r0, o.r1, 0) + '" fill="transparent"/>';
      if (o.blocks) s += blocks(G, i, sl, bl, c, o);
      if (o.badges && o.badges[sl.id]) s += badges(G, i, o.badges[sl.id], o);
      s += icon(sl.icon, ip[0], ip[1], 34, fg);
      s += '<text class="w-label" x="' + lp[0].toFixed(1) + '" y="' + (lp[1] + 5 - (words.length - 1) * 8).toFixed(1) + '" text-anchor="middle" fill="' + fg + '">' +
        words.map(function (w, k) { return '<tspan x="' + lp[0].toFixed(1) + '" dy="' + (k ? 16 : 0) + '">' + esc(w + (amp && k < words.length - 1 ? " &" : "")) + "</tspan>"; }).join("") + "</text>";
      s += '<text class="w-code" x="' + cp[0].toFixed(1) + '" y="' + (cp[1] + 4).toFixed(1) + '" text-anchor="middle"' + (o.blocks ? ' style="fill:' + c + '"' : "") + ">" + esc(sl.notation) + "</text>";
      s += "</g>";
    });
    s += "</g>";
    // the research phases: curved chevrons that fall into each other
    if (o.phases !== false && model.phases.length) {
      var pr0 = o.phaseR || o.r1 + 4, pr1 = pr0 + 28;
      s += '<g class="w-phases">';
      model.phases.forEach(function (ph, k) {
        var i0 = G.index(ph.items[0]), i1 = G.index(ph.items[ph.items.length - 1]);
        if (i0 == null || i1 == null) return;
        s += '<path class="w-phase" data-phase="' + ph.id + '" d="' + chevron(G, i0 / G.n, (i1 + 1) / G.n, pr0, pr1) + '"><title>' + esc(ph.label) + "</title></path>";
        var tip = 16 / ((pr0 + pr1) / 2) / (2 * Math.PI);
        s += arcText(G, "w-ph-" + (o.idp || "") + k, i0 / G.n + tip, (i1 + 1) / G.n, (pr0 + pr1) / 2, ph.label, "w-phase-label");
      });
      s += "</g>";
    }
    s += '<g class="w-chips"></g></g>';
    return s;
  }
  /* Graded blocks, for tools that show compliance per stage (for example the principles in 1B, or the interoperability
     guidelines in 3B). opts.blocks: { <stage id>: [ block, ... ] }, a block being a level id, or { level, label }.
     The blocks of a stage stack from the inner end out, between the code and the icon. opts.scale: the levels from
     worst to best, [{ id, label, colour? }]; without colours a level is drawn in the stage's colour, stronger for a
     better level. A block whose level is not on the scale (such as "na") or is null is drawn as a dashed outline. Each
     block is <path class="w-block" data-id data-block data-level> with a <title>, so a page can hook clicks and tooltips. */
  var SCALE = [{ id: "no", label: "Not aligned" }, { id: "partly", label: "Partly aligned" }, { id: "largely", label: "Largely aligned" }, { id: "fully", label: "Fully aligned" }];
  function blockLevel(b) { return b && typeof b === "object" ? b.level : b; }
  function strength(scale, j) { return 0.3 + 0.7 * (j / Math.max(1, scale.length - 1)); }
  function blocks(G, i, sl, list, c, o) {
    list = list || []; if (!list.length) return "";
    // opts.blockCols: blocks side by side in that many columns per stage (default 1: one stack from the inner end out)
    var cols = Math.max(1, o.blockCols || 1), rows = Math.ceil(list.length / cols);
    var scale = o.scale || SCALE, ra = o.r0 + 30, rb = o.r1 - 112, h = (rb - ra) / rows, gap = Math.min(3, h * 0.15), s = '<g class="w-blocks">';
    var f0 = i / G.n + 0.012, fw = (1 / G.n - 0.024) / cols, fg = Math.min(0.0025, fw * 0.12);
    list.forEach(function (b, k) {
      var lv = blockLevel(b), at = -1; scale.forEach(function (x, j) { if (x.id === lv) at = j; });
      var lvl = scale[at], fill = at < 0 ? "none" : lvl.colour || c, op = at < 0 || lvl.colour ? 1 : strength(scale, at);
      var lab = (b && b.label ? b.label + ": " : "") + (lvl ? lvl.label : lv == null ? "Not answered" : lv === "na" ? "Not applicable" : lv);
      s += '<path class="w-block' + (at < 0 ? " is-open" : "") + '" data-id="' + sl.id + '" data-block="' + k + '" data-level="' + esc(lv == null ? "" : lv) + '" d="' + arcF(G, f0 + (k % cols) * fw + (cols > 1 ? fg / 2 : 0), f0 + (k % cols + 1) * fw - (cols > 1 ? fg / 2 : 0), ra + Math.floor(k / cols) * h, ra + (Math.floor(k / cols) + 1) * h - gap) + '" fill="' + fill + '" fill-opacity="' + op.toFixed(2) + '"' + (at < 0 ? ' stroke="' + c + '" stroke-dasharray="3 3" stroke-width="1.5"' : "") + "><title>" + esc(lab) + "</title></path>";
    });
    return s + "</g>";
  }
  /* Badges: per segment, an icon and a count for each vocabulary shown (opts.badges: { <segment id>: [{ svg, viewBox, count, label }] }).
     They sit between the code and the icon of the segment, two to a row when there are more than three. */
  function badges(G, i, list, o) {
    // centred in the middle band of the segment, stacked upright (two columns when there are more than three)
    var mid = (i + 0.5) / G.n, two = list.length > 3, rows = two ? Math.ceil(list.length / 2) : list.length, c = G.polar(mid, (o.r0 + 30 + o.r1 - 95) / 2), s = '<g class="w-badges">';
    list.forEach(function (b, k) {
      var row = two ? Math.floor(k / 2) : k, col = two ? k % 2 : 0, w = 50, x = c[0] - (two ? (col ? -2 : w + 2) : w / 2), y = c[1] - rows * 11 + row * 22;
      s += '<g class="w-badge" data-vocab="' + esc(b.id || "") + '"><title>' + esc(b.label + ": " + b.count) + '</title><rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w + '" height="20" rx="10"/>' +
        '<svg x="' + (x + 5).toFixed(1) + '" y="' + (y + 3).toFixed(1) + '" width="14" height="14" viewBox="' + (b.viewBox || "0 0 24 24") + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + b.svg + "</svg>" +
        '<text x="' + (x + 33).toFixed(1) + '" y="' + (y + 14.5).toFixed(1) + '" text-anchor="middle">' + b.count + "</text></g>";
    });
    return s + "</g>";
  }
  function arcF(G, a0, a1, r0, r1) {
    var p = [G.polar(a0, r1), G.polar(a1, r1), G.polar(a1, r0), G.polar(a0, r0)];
    return "M" + f(p[0]) + "A" + r1 + "," + r1 + " 0 0 1 " + f(p[1]) + "L" + f(p[2]) + "A" + r0 + "," + r0 + " 0 0 0 " + f(p[3]) + "Z";
  }
  /* Swap the main circle: put another lifecycle in the middle and lay the MaLDReTH stages round it as a shell.
     cw: a crosswalk of the model (model.crosswalks[id]) or any { id, label, items: [{ id, label, strong: [stage ids], weak: [stage ids], kind? }] }.
     Returns a model for draw() and shells(); its shell "maldreth" holds the stages, each over the segments it maps from,
     so shells(model2, ["maldreth"], opts) draws them; the arcs carry the stage ids in data-items. */
  function recentre(model, cw) {
    var segs = cw.items.map(function (it, k) { return { id: it.id, label: it.label, notation: it.notation || String(k + 1), icon: it.icon || "", kind: it.kind || "m", colour: it.colour || cw.colour || "" }; });
    var stages = { id: "maldreth", label: "MaLDReTH stages (+ Assessment)", items: model.slices.map(function (s) {
      return { id: s.id, label: s.label, quality: "", why: "", shell: "", rel: {},
        strong: cw.items.filter(function (it) { return (it.strong || []).indexOf(s.id) >= 0; }).map(function (it) { return it.id; }),
        weak: cw.items.filter(function (it) { return (it.weak || []).indexOf(s.id) >= 0; }).map(function (it) { return it.id; }) };
    }) };
    return fromSegments(segs, { objects: model.objects, crosswalks: { maldreth: stages }, centre: cw.id || "", source: model });
  }
  function blockSummary(list, o) {
    if (!list || !list.length) return ", not assessed";
    var scale = o.scale || SCALE;
    return ": " + scale.map(function (x) { var n = list.filter(function (b) { return blockLevel(b) === x.id; }).length; return n ? n + " " + x.label.toLowerCase() : ""; }).filter(Boolean).join(", ");
  }
  function scaleLegend(scale, colour) {
    scale = scale || SCALE; colour = colour || COLOUR.m;
    return '<ul class="spii-wheel-scale">' + scale.map(function (x, j) { return '<li><svg width="14" height="14" aria-hidden="true"><rect width="14" height="14" rx="3" fill="' + (x.colour || colour) + '" fill-opacity="' + (x.colour ? 1 : strength(scale, j)).toFixed(2) + '"/></svg>' + esc(x.label) + "</li>"; }).join("") +
      '<li><svg width="14" height="14" aria-hidden="true"><rect x="1" y="1" width="12" height="12" rx="3" fill="none" stroke="' + colour + '" stroke-dasharray="3 2"/></svg>Not answered or not applicable</li></ul>';
  }
  // a model from plain segments, for a wheel that is not the taxonomy (no phases, objects or perspectives unless given)
  function fromSegments(list, extra) {
    return Object.assign({ slices: list.map(function (x) { return { id: x.id, label: x.label, notation: x.notation || "", icon: x.icon || "", kind: x.kind || "m", colour: x.colour || "", audience: x.audience || [] }; }),
      phases: [], objects: [], perspIcons: {}, perspectives: {}, crosswalks: {} }, extra || {});
  }

  // a curved chevron from fraction f0 to f1 between radii r0 and r1: a notch at the start, a point at the end
  // a long label on two lines, broken at the space nearest the middle
  function wrap2(s) {
    if (s.length <= 14 || s.indexOf(" ") < 0) return [s];
    var best = -1; for (var i = 0; i < s.length; i++) if (s[i] === " " && (best < 0 || Math.abs(i - s.length / 2) < Math.abs(best - s.length / 2))) best = i;
    return [s.slice(0, best), s.slice(best + 1)];
  }
  function chevron(G, f0, f1, r0, r1) {
    var rm = (r0 + r1) / 2, t = 16 / rm / (2 * Math.PI), a0 = f0 + 0.0025, a1 = f1 - 0.0025, large = a1 - a0 > 0.5 ? 1 : 0;
    var p = [G.polar(a0, r1), G.polar(a1, r1), G.polar(a1 + t, rm), G.polar(a1, r0), G.polar(a0, r0), G.polar(a0 + t, rm)];
    return "M" + f(p[0]) + "A" + r1 + "," + r1 + " 0 " + large + " 1 " + f(p[1]) + "L" + f(p[2]) + "L" + f(p[3]) + "A" + r0 + "," + r0 + " 0 " + large + " 0 " + f(p[4]) + "L" + f(p[5]) + "Z";
  }

  // a band from fraction f0 to f1 between radii r0 and r1 (slice indexes i0..i1)
  function band(G, i0, i1, r0, r1) {
    var a0 = i0 / G.n + 0.002, a1 = i1 / G.n - 0.002, large = a1 - a0 > 0.5 ? 1 : 0, p = [G.polar(a0, r1), G.polar(a1, r1), G.polar(a1, r0), G.polar(a0, r0)];
    return "M" + f(p[0]) + "A" + r1 + "," + r1 + " 0 " + large + " 1 " + f(p[1]) + "L" + f(p[2]) + "A" + r0 + "," + r0 + " 0 " + large + " 0 " + f(p[3]) + "Z";
  }
  // text along an arc (readable: flipped on the lower half of the wheel)
  function arcText(G, id, f0, f1, r, text, cls) {
    var mid = (f0 + f1) / 2 % 1, lower = mid > 0.25 && mid < 0.75, a = G.polar(f0 + 0.003, r), b = G.polar(f1 - 0.003, r), large = f1 - f0 > 0.5 ? 1 : 0;
    var d = lower ? "M" + f(b) + "A" + r + "," + r + " 0 " + large + " 0 " + f(a) : "M" + f(a) + "A" + r + "," + r + " 0 " + large + " 1 " + f(b);
    return '<path id="' + id + '" d="' + d + '" fill="none" stroke="none"/><text class="' + cls + '" dy="' + (lower ? "0.75em" : "-0.2em") + '"><textPath href="#' + id + '" startOffset="50%" text-anchor="middle">' + esc(text) + "</textPath></text>";
  }
  /* Other lifecycles as shells round the wheel, after the SPII landscape model of Maurits van der Graaf:
     each phase is an arc over the stage(s) it maps to (exact, close or broad matches), labelled along the arc.
     Phases with the same shell label (spii:shellLabel) share one arc. ids: crosswalk ids, innermost first. */
  var SH = { gap: 5, band: 26, lane: 29, between: 3 };
  // the outer radius of the shells for these crosswalks (pages put the research phases just outside it)
  function shellOuter(model, ids, opts) {
    shells(model, ids, opts); return shells.last;
  }
  function shells(model, ids, opts) {
    var G = geometry(model, opts), o = G.o, s = '<g class="w-shells">', r = o.r1 + SH.gap;
    ids.forEach(function (cid, ci) {
      var cw = model.crosswalks[cid]; if (!cw) return;
      // group items into arcs: contiguous runs of stages; items with the same shell label share an arc
      var arcs = [];
      cw.items.forEach(function (it) {
        var idx = it.strong.map(function (x) { return G.index(x); }).filter(function (x) { return x != null; }).sort(function (a, b) { return a - b; });
        var runs = []; idx.forEach(function (x) { var last = runs[runs.length - 1]; if (last && x === last[1] + 1) last[1] = x; else runs.push([x, x]); });
        runs.forEach(function (rn) {
          var key = (it.shell || it.id) + "@" + rn[0] + "-" + rn[1], ex = arcs.filter(function (a) { return a.key === key; })[0];
          if (ex) ex.items.push(it); else arcs.push({ key: key, i0: rn[0], i1: rn[1], label: it.shell || it.label, items: [it] });
        });
      });
      // arcs over exactly the same segments share that range side by side (when the shell is finer than the main circle)
      var same = {};
      arcs.forEach(function (a) { a.s = a.i0; a.e = a.i1 + 1; (same[a.i0 + "-" + a.i1] = same[a.i0 + "-" + a.i1] || []).push(a); });
      Object.keys(same).forEach(function (k) { var grp = same[k], w = (grp[0].e - grp[0].s) / grp.length, s0 = grp[0].s; if (grp.length > 1) grp.forEach(function (a, j) { a.s = s0 + j * w; a.e = s0 + (j + 1) * w; }); });
      // lanes: an arc goes in the first lane where it does not overlap another
      var lanes = [];
      arcs.sort(function (a, b) { return a.s - b.s || (b.e - b.s) - (a.e - a.s); }).forEach(function (a) {
        var l = 0; while (lanes[l] && lanes[l].some(function (b) { return a.s < b.e - 1e-9 && b.s < a.e - 1e-9; })) l++;
        (lanes[l] = lanes[l] || []).push(a); a.lane = l;
      });
      s += '<g class="w-shell" data-cw="' + cid + '">';
      arcs.forEach(function (a, k) {
        var r0 = r + a.lane * SH.lane, r1 = r0 + SH.band, q = a.items.map(function (it) { return it.quality; }).filter(Boolean)[0] || "";
        // cw.style "chevron": curved chevrons that fall into each other (as the research phases), else bands
        var chev = cw.style === "chevron", tip = chev ? 16 / ((r0 + r1) / 2) / (2 * Math.PI) : 0;
        s += '<g class="w-shell-arc' + (chev ? " is-chevron" : "") + '" data-cw="' + cid + '" data-items="' + a.items.map(function (it) { return it.id; }).join(" ") + '" data-quality="' + esc(q.toLowerCase()) + '" tabindex="0" role="button" aria-label="' + esc(a.label + " (" + cw.label + ")") + '"><path d="' + (chev ? chevron(G, a.s / G.n, a.e / G.n, r0, r1) : band(G, a.s, a.e, r0, r1)) + '"/>' +
          arcText(G, "w-sh-" + (o.idp || "") + cid + "-" + k, a.s / G.n + tip, a.e / G.n, (r0 + r1) / 2, a.label, "w-shell-label") + "<title>" + esc(a.items.map(function (it) { return it.label + (it.quality ? " (" + it.quality + ")" : ""); }).join(", ")) + "</title></g>";
      });
      s += "</g>";
      r += (lanes.length || 1) * SH.lane + SH.between;
    });
    shells.last = r - SH.between;
    return s + "</g>";
  }

  /* Badges on the wheel for one crosswalk: each item of the other model gets a number (its position in that
     model) and a badge on each slice it lands on: solid for a main match, dashed for a related one.
     Returns SVG markup for .w-chips; legend(cw) gives the numbered list. */
  function chips(model, cw, opts) {
    var G = geometry(model, opts), o = G.o, per = {}, s = "";
    cw.items.forEach(function (it, n) {
      it.strong.forEach(function (id) { (per[id] = per[id] || []).push({ n: n + 1, it: it, strong: true }); });
      it.weak.forEach(function (id) { if (it.strong.indexOf(id) < 0) (per[id] = per[id] || []).push({ n: n + 1, it: it, strong: false }); });
    });
    Object.keys(per).forEach(function (id) {
      var list = per[id].sort(function (a, b) { return b.strong - a.strong || a.n - b.n; });
      var mid = G.angle(id), span = 1 / G.n;
      list.forEach(function (c, k) {
        // two columns across the slice, rows outwards from the hub
        var row = Math.floor(k / 2), col = list.length === 1 ? 0 : (k % 2 ? 0.22 : -0.22);
        var p = G.polar(mid + col * span, o.r0 + 40 + row * 32);
        s += '<g class="w-chip' + (c.strong ? "" : " weak") + '" data-slice="' + id + '" data-item="' + c.it.id + '"><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="13"/><text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4.5).toFixed(1) + '" text-anchor="middle">' + c.n + "</text><title>" + esc(c.n + ". " + c.it.label + (c.strong ? "" : " (related)")) + "</title></g>";
      });
    });
    return s;
  }
  function legend(model, cw) {
    return '<ol class="w-legend">' + cw.items.map(function (it) {
      var on = it.strong.map(function (x) { return model.byId[x].label; }), rel = it.weak.filter(function (x) { return it.strong.indexOf(x) < 0; }).map(function (x) { return model.byId[x].label; });
      return "<li><b>" + esc(it.label) + "</b> → " + (on.length ? esc(on.join(", ")) : "") + (it.quality ? ' <span class="w-q">' + esc(it.quality) + "</span>" : "") + (rel.length ? ' <span class="w-rel">' + (on.length ? "related: " : "related to ") + esc(rel.join(", ")) + "</span>" : "") + (!on.length && !rel.length ? '<span class="w-rel">no place on the wheel</span>' : "") + "</li>";
    }).join("") + "</ol>";
  }

  window.SPIIWheel = { TAX: TAX, load: load, parse: parse, draw: draw, shells: shells, shellOuter: shellOuter, fromSegments: fromSegments, recentre: recentre, scaleLegend: scaleLegend, SCALE: SCALE, chips: chips, legend: legend, geometry: geometry, esc: esc };
})();
