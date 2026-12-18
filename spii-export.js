/* SPII export and import, one for every tool (spii-export.js), after those of the SPII 1B Principles Alignment Tool.
   Formats: Word (.docx, written here, no library), Print or save as PDF (the browser's own), JSON and Markdown;
   import from JSON files with a drop zone. Plus the joint summary of one infrastructure (as a service) across the
   tools, the "dossier": its description and place on the landscape (2B), its principles (1B) and its
   interoperability (3B). Each tool keeps its own part in its own format; this file only reads the formats that
   are already shared (the catalogue's service bundle, the 1B report, the 3B report), the principles summary that
   1B writes for it and the answers of 3B's assessment form. No dependencies; uses SPIIJourney (spii-journey.js) and SPIIWheel (spii-wheel.js) when there.

   Documents: a list of blocks, from which Word, the print HTML and Markdown are made:
     { title }, { meta }, { h2 }, { h3 }, { p: runs }, { note }, { table: { widths, head, rows } }, { pagebreak: true }
     runs: a string, or a list of strings and { text, b, color } (color: six hex digits); a table cell is runs.
   SPIIExport.docx(doc)  -> Uint8Array of a .docx      SPIIExport.html(doc) -> a print page (HTML)
   SPIIExport.markdown(doc) -> text                    SPIIExport.print(doc), SPIIExport.download(name, data, type)
   SPIIExport.word = { run, p, table, pageBreak, build }: the parts, for a tool that writes its own Word body (1B)
   SPIIExport.menu(anchor, { scope, items, pick })     the export menu (items: "word", "print", "json", "markdown", or own)
   SPIIExport.importDialog({ title, intro, pick })      the import dialog (drop zone or file choice; JSON files)
   SPIIExport.dossier.collect(service, given) -> Promise of the dossier (service: { id, name, ... }, as SPIIJourney keeps it;
                                        given: parts the tool has at hand, e.g. { interoperability: { source, report, answers } })
   SPIIExport.exportMenu(anchor, service, given, toast) -> the export menu of that service's joint summary
   SPIIExport.dossier.doc(dossier)      -> the document of the joint summary
   SPIIExport.dossier.save(kind, d)     -> downloads or prints it
   SPIIExport.dossier.importFiles(files) -> Promise: dossiers from JSON files; each part goes to its tool
   SPIIExport.dossier.applier(part, fn) -> a tool takes its part ("description", "principles", "interoperability")
   SPIIExport.dossier.writePart(serviceId, part, value) -> a tool keeps its summary for the dossier (1B: principles; 3B: interoperability answers)
   SPIIExport.journeyActions()          -> Export and Import for the journey bar: the same in every tool
   All text is escaped in every format; links only http(s). */
(function () {
  "use strict";
  var SITE = "https://surf-ori.github.io/";
  var CATALOGUE = SITE + "eosc-services-catalog/catalogue.json", MINE_2B = "eosc-catalogue.mine.v1";
  var CHECKS_3B = "spii-3b.browser-checks.v1", INDEX_3B = SITE + "spii-3b-toolbox-shared-tools/reports/index.json";
  var PARTS = "spii-dossier.parts.v1", PENDING = "spii-dossier.pending.v1", FORMAT = "spii-dossier/1";
  var SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9:._-]{0,120}$/;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var xesc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }; // as SPII 1B's Word
  var http = function (u) { return /^https?:\/\/[^\s"'<>]+$/i.test(String(u || "")) ? String(u) : ""; };
  var str = function (x) { return x == null ? "" : String(x); };
  var today = function () { return new Date().toISOString().slice(0, 10); };
  var slugify = function (s) { return String(s || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "infrastructure"; };
  function load(key) { try { return JSON.parse(localStorage.getItem(key)); } catch (e) { return null; } }
  function keep(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch (e) { return false; } }

  // ---------- Word: a stored zip of a few XML files (from SPII 1B) ----------
  var CRC = Array.from({ length: 256 }, function (_, n) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  function crc32(b) { var c = 0xffffffff; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], off = 0;
    var hdr = function (n) { var b = new Uint8Array(n); return [b, new DataView(b.buffer)]; };
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
      var l = hdr(30), lv = l[1]; lv.setUint32(0, 0x04034b50, true); lv.setUint16(4, 20, true); lv.setUint16(6, 0x800, true); lv.setUint16(12, 33, true); lv.setUint32(14, crc, true); lv.setUint32(18, data.length, true); lv.setUint32(22, data.length, true); lv.setUint16(26, name.length, true);
      var c = hdr(46), cv = c[1]; cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x800, true); cv.setUint16(14, 33, true); cv.setUint32(16, crc, true); cv.setUint32(20, data.length, true); cv.setUint32(24, data.length, true); cv.setUint16(28, name.length, true); cv.setUint32(42, off, true);
      parts.push(l[0], name, data); central.push(c[0], name); off += 30 + name.length + data.length;
    });
    var size = central.reduce(function (n, b) { return n + b.length; }, 0);
    var e = hdr(22), ev = e[1]; ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, size, true); ev.setUint32(16, off, true);
    var all = parts.concat(central, [e[0]]), out = new Uint8Array(all.reduce(function (n, b) { return n + b.length; }, 0)), at = 0;
    all.forEach(function (b) { out.set(b, at); at += b.length; });
    return out;
  }
  var W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
  function wRun(text, o) {
    o = o || {};
    var color = /^[0-9A-Fa-f]{6}$/.test(o.color || "") ? o.color : "";
    var pr = (o.b ? "<w:b/>" : "") + (color ? '<w:color w:val="' + color + '"/>' : "") + (o.sz ? '<w:sz w:val="' + (Number(o.sz) || 20) + '"/>' : "");
    var clean = str(text).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "");
    return "<w:r>" + (pr ? "<w:rPr>" + pr + "</w:rPr>" : "") + clean.split(/\r?\n/).map(function (l) { return '<w:t xml:space="preserve">' + xesc(l) + "</w:t>"; }).join("<w:br/>") + "</w:r>";
  }
  function wP(runs, style) { return "<w:p>" + (style ? '<w:pPr><w:pStyle w:val="' + style + '"/></w:pPr>' : "") + [].concat(runs).join("") + "</w:p>"; }
  function wTable(rows, widths) {
    var bd = ["top", "left", "bottom", "right", "insideH", "insideV"].map(function (s) { return "<w:" + s + ' w:val="single" w:sz="4" w:space="0" w:color="D9D4C3"/>'; }).join("");
    return '<w:tbl><w:tblPr><w:tblW w:w="9600" w:type="dxa"/><w:tblBorders>' + bd + "</w:tblBorders></w:tblPr><w:tblGrid>" + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join("") + "</w:tblGrid>" +
      rows.map(function (r, ri) { return "<w:tr>" + r.map(function (c, i) { return '<w:tc><w:tcPr><w:tcW w:w="' + widths[i] + '" w:type="dxa"/>' + (ri === 0 ? '<w:shd w:val="clear" w:color="auto" w:fill="EEEBDF"/>' : "") + "</w:tcPr>" + wP(c) + "</w:tc>"; }).join("") + "</w:tr>"; }).join("") + "</w:tbl>";
  }
  // a bar: { parts: [{ n, color, label }], total }: a thin row of shaded cells, each as wide as its share
  function wBar(bar) {
    var parts = barParts(bar), W0 = 9600, tot = parts.reduce(function (a, x) { return a + x.n; }, 0) || 1, used = 0;
    var cells = parts.map(function (x, i) { var w = i === parts.length - 1 ? W0 - used : Math.max(60, Math.round(W0 * x.n / tot)); used += w; return { w: w, color: x.color }; });
    return '<w:tbl><w:tblPr><w:tblW w:w="' + W0 + '" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="0" w:type="dxa"/><w:right w:w="0" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' +
      cells.map(function (c) { return '<w:gridCol w:w="' + c.w + '"/>'; }).join("") + '</w:tblGrid><w:tr><w:trPr><w:trHeight w:val="170" w:hRule="exact"/></w:trPr>' +
      cells.map(function (c) { return '<w:tc><w:tcPr><w:tcW w:w="' + c.w + '" w:type="dxa"/><w:shd w:val="clear" w:color="auto" w:fill="' + c.color + '"/></w:tcPr><w:p><w:pPr><w:spacing w:after="0"/><w:rPr><w:sz w:val="2"/></w:rPr></w:pPr></w:p></w:tc>'; }).join("") +
      '</w:tr></w:tbl><w:p><w:pPr><w:spacing w:after="60"/><w:rPr><w:sz w:val="8"/></w:rPr></w:pPr></w:p>';
  }
  // the parts with a count, the rest (not done, not answered) in light grey
  function barParts(bar) {
    var parts = (bar.parts || []).filter(function (x) { return x && Number(x.n) > 0; }).map(function (x) { return { n: Number(x.n), color: /^[0-9A-Fa-f]{6}$/.test(x.color || "") ? x.color : "7B847C", label: str(x.label) }; });
    var rest = Math.max(0, Number(bar.total || 0) - parts.reduce(function (a, x) { return a + x.n; }, 0));
    if (rest || !parts.length) parts.push({ n: rest || 1, color: "E4E0D2", label: str(bar.restLabel || "Not done") });
    return parts;
  }
  var wPageBreak = function () { return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'; };
  var heading = function (id, name, lvl, sz) { return '<w:style w:type="paragraph" w:styleId="' + id + '"><w:name w:val="' + name + '"/><w:basedOn w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="60"/><w:outlineLvl w:val="' + lvl + '"/></w:pPr><w:rPr><w:b/><w:sz w:val="' + sz + '"/></w:rPr></w:style>'; };
  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles ' + W + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="20"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:rPr><w:b/><w:color w:val="1F5C43"/><w:sz w:val="40"/></w:rPr></w:style>' +
    heading("Heading1", "heading 1", 0, 30) + heading("Heading2", "heading 2", 1, 24) + heading("Heading3", "heading 3", 2, 22) + "</w:styles>";
  function wBuild(body) {
    var rel = function (id, type, target) { return '<Relationship Id="' + id + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/' + type + '" Target="' + target + '"/>'; };
    var rels = function (x) { return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + x + "</Relationships>"; };
    return zip([
      { name: "[Content_Types].xml", text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
      { name: "_rels/.rels", text: rels(rel("rId1", "officeDocument", "word/document.xml")) },
      { name: "word/_rels/document.xml.rels", text: rels(rel("rId1", "styles", "styles.xml")) },
      { name: "word/document.xml", text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + W + "><w:body>" + body + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>' },
      { name: "word/styles.xml", text: STYLES }
    ]);
  }

  // ---------- one document, three formats ----------
  var runsOf = function (r) { return (Array.isArray(r) ? r : [r]).filter(function (x) { return x != null && x !== ""; }).map(function (x) { return typeof x === "object" ? x : { text: str(x) }; }); };
  function docx(doc) {
    var body = "";
    doc.forEach(function (b) {
      if (b.title != null) body += wP(wRun(b.title), "Title");
      else if (b.meta != null) body += wP(wRun(b.meta, { color: "4D5850", sz: 18 }));
      else if (b.h2 != null) body += wP(wRun(b.h2), "Heading1");
      else if (b.h3 != null) body += wP(wRun(b.h3), "Heading2");
      else if (b.h4 != null) body += wP(runsOf(b.h4).map(function (x) { return wRun(x.text, x); }), "Heading3");
      else if (b.note != null) body += wP(wRun(b.note, { color: "7B847C", sz: 18 }));
      else if (b.p != null) body += wP(runsOf(b.p).map(function (x) { return wRun(x.text, x); }));
      else if (b.table) body += wTable([b.table.head.map(function (h) { return wRun(h, { b: true }); })].concat(b.table.rows.map(function (r) { return r.map(function (c) { return runsOf(c).map(function (x) { return wRun(x.text, x); }).join("") || wRun(""); }); })), b.table.widths);
      else if (b.bar) body += wBar(b.bar);
      else if (b.pagebreak) body += wPageBreak();
    });
    return wBuild(body);
  }
  function htmlRuns(r) { return runsOf(r).map(function (x) { var t = esc(x.text).replace(/\n/g, "<br>"), c = /^[0-9A-Fa-f]{6}$/.test(x.color || "") ? ' style="color:#' + x.color + '"' : ""; return x.b ? "<b" + c + ">" + t + "</b>" : c ? "<span" + c + ">" + t + "</span>" : t; }).join(""); }
  function html(doc, title) {
    var body = doc.map(function (b) {
      if (b.title != null) return "<h1>" + esc(b.title) + "</h1>";
      if (b.meta != null) return '<p class="meta">' + esc(b.meta) + "</p>";
      if (b.h2 != null) return "<h2>" + esc(b.h2) + "</h2>";
      if (b.h3 != null) return "<h3>" + esc(b.h3) + "</h3>";
      if (b.h4 != null) return "<h4>" + htmlRuns(b.h4) + "</h4>";
      if (b.note != null) return '<p class="note">' + esc(b.note) + "</p>";
      if (b.p != null) return "<p>" + htmlRuns(b.p) + "</p>";
      if (b.table) { var tot = b.table.widths.reduce(function (a, w) { return a + w; }, 0);
        return "<table><tr>" + b.table.head.map(function (h, i) { return '<th style="width:' + (100 * b.table.widths[i] / tot).toFixed(0) + '%">' + esc(h) + "</th>"; }).join("") + "</tr>" + b.table.rows.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + htmlRuns(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>"; }
      if (b.bar) { var ps = barParts(b.bar), t = ps.reduce(function (a, x) { return a + x.n; }, 0) || 1;
        return '<div class="bar" role="img" aria-label="' + esc(ps.map(function (x) { return x.n + " " + x.label; }).join(", ")) + '">' + ps.map(function (x) { return '<span style="width:' + (100 * x.n / t).toFixed(2) + "%;background:#" + x.color + '"></span>'; }).join("") + "</div>"; }
      if (b.pagebreak) return '<div class="pb"></div>';
      return "";
    }).join("\n");
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + esc(title || "Report") + '</title><style>' +
      '@page{size:A4;margin:16mm}body{font:10pt/1.4 Calibri,"Segoe UI",system-ui,sans-serif;color:#161f18;margin:0}h1{font-size:20pt;color:#1f5c43;margin:0 0 4pt}' +
      'h2{font-size:15pt;margin:16pt 0 4pt;break-after:avoid}h3{font-size:12pt;margin:12pt 0 4pt;break-after:avoid}h4{font-size:10.5pt;margin:10pt 0 3pt;break-after:avoid}p{margin:0 0 5pt}.meta{color:#4d5850;font-size:9pt}.note{color:#7b847c;font-size:9pt}' +
      'table{border-collapse:collapse;width:100%;margin:2pt 0 8pt;font-size:9pt}th,td{border:1px solid #d9d4c3;padding:3pt 5pt;text-align:left;vertical-align:top;overflow-wrap:anywhere}th{background:#eeebdf}tr{break-inside:avoid}.pb{break-after:page}' +
      '.bar{display:flex;height:7pt;margin:2pt 0 8pt;border-radius:2pt;overflow:hidden;-webkit-print-color-adjust:exact;print-color-adjust:exact}.bar span{display:block;height:100%}' +
      "</style></head><body>" + body + "</body></html>";
  }
  function md(s) { return str(s).replace(/([\\`*_{}\[\]<>#|])/g, "\\$1").replace(/\r?\n/g, " "); }
  function mdRuns(r) { return runsOf(r).map(function (x) { return x.b ? "**" + md(x.text) + "**" : md(x.text); }).join(""); }
  function markdown(doc) {
    return doc.map(function (b) {
      if (b.title != null) return "# " + md(b.title);
      if (b.meta != null) return "_" + md(b.meta) + "_";
      if (b.h2 != null) return "## " + md(b.h2);
      if (b.h3 != null) return "### " + md(b.h3);
      if (b.h4 != null) return "#### " + mdRuns(b.h4);
      if (b.note != null) return "> " + md(b.note);
      if (b.p != null) return mdRuns(b.p);
      if (b.table) return "| " + b.table.head.map(md).join(" | ") + " |\n|" + b.table.head.map(function () { return " --- |"; }).join("") + "\n" + b.table.rows.map(function (r) { return "| " + r.map(mdRuns).join(" | ") + " |"; }).join("\n");
      if (b.bar) return "_" + barParts(b.bar).map(function (x) { return x.n + " " + md(x.label); }).join(" · ") + "_";
      if (b.pagebreak) return "---";
      return "";
    }).filter(Boolean).join("\n\n") + "\n";
  }
  function download(name, data, type) {
    var blob = data instanceof Blob ? data : new Blob([typeof data === "string" || data instanceof Uint8Array ? data : JSON.stringify(data, null, 2)], { type: type || "application/json" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  function print(docOrHtml, title) { // in a hidden frame: the page itself stays as it is
    var f = document.createElement("iframe");
    f.className = "spii-print-frame"; f.setAttribute("aria-hidden", "true"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    f.srcdoc = typeof docOrHtml === "string" ? docOrHtml : html(docOrHtml, title);
    f.onload = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} setTimeout(function () { f.remove(); }, 60000); };
    document.body.appendChild(f);
    return f;
  }

  // ---------- the menu and the import dialog (the UX of SPII 1B) ----------
  var ICON = {
    word: '<path d="M6 2.5h6l3 3v11a1 1 0 01-1 1H6a1 1 0 01-1-1v-13a1 1 0 011-1z"/><path d="M12 2.5v3h3M7.5 10l1 4 1.5-3 1.5 3 1-4"/>',
    print: '<path d="M6 7V3h8v4"/><rect x="3" y="7" width="14" height="7" rx="1.5"/><path d="M6 12h8v5H6z"/>',
    json: '<path d="M4 12.5V15a1 1 0 001 1h10a1 1 0 001-1v-2.5"/><path d="M10 3v9M6.5 8.5L10 12l3.5-3.5"/>',
    markdown: '<rect x="2.5" y="5" width="15" height="10" rx="1.5"/><path d="M5.5 12.5v-5l2 2.2 2-2.2v5M13.5 7.5v5M11.5 10.5l2 2 2-2"/>',
    import: '<path d="M4 7.5V5a1 1 0 011-1h10a1 1 0 011 1v2.5"/><path d="M10 17V8M6.5 11.5L10 8l3.5 3.5"/>'
  };
  var svg = function (k) { return '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON[k] || ICON.json) + "</svg>"; };
  var ITEMS = {
    word: ["Save to Word (.docx)", "The same report as a Word document, to edit or share"],
    print: ["Print report / save as PDF", "The browser's print dialog: choose “Save as PDF”"],
    json: ["Save to a file (JSON)", "To continue later, on another device, or to share; import it again"],
    markdown: ["Save as Markdown (.md)", "Plain text with headings and tables, for a wiki or an issue"]
  };
  function menu(anchor, o) {
    o = o || {};
    var m = document.getElementById("spii-export-menu");
    if (!m) { m = document.createElement("div"); m.id = "spii-export-menu"; m.className = "spii-menu"; m.setAttribute("popover", ""); m.setAttribute("role", "menu"); }
    var host = (anchor && anchor.closest && anchor.closest("dialog[open]")) || document.body; // outside an open modal dialog everything is inert
    if (m.parentNode !== host) { if (m.matches && m.matches(":popover-open")) m.hidePopover(); host.appendChild(m); }
    m.textContent = "";
    if (o.scope) { var sc = document.createElement("p"); sc.className = "spii-menu__scope"; sc.textContent = o.scope; m.appendChild(sc); }
    (o.items || ["word", "print", "json", "markdown"]).forEach(function (it) {
      var x = typeof it === "string" ? { kind: it, label: ITEMS[it][0], hint: ITEMS[it][1], icon: it } : it;
      var b = document.createElement("button");
      b.type = "button"; b.setAttribute("role", "menuitem"); b.dataset.export = x.kind;
      b.innerHTML = svg(x.icon || x.kind) + "<span><b></b><small></small></span>";
      b.querySelector("b").textContent = x.label; b.querySelector("small").textContent = x.hint || "";
      b.addEventListener("click", function () { if (m.hidePopover) m.hidePopover(); o.pick(x.kind); });
      m.appendChild(b);
    });
    if (m.showPopover) { // below the button, or above it when there is no room below
      m.showPopover();
      var r = anchor.getBoundingClientRect(), h = m.offsetHeight;
      m.style.top = (r.bottom + 6 + h <= innerHeight - 8 ? r.bottom + 6 : Math.max(8, r.top - h - 6)) + "px";
      m.style.left = Math.max(8, Math.min(r.right - m.offsetWidth, innerWidth - m.offsetWidth - 8)) + "px";
    }
    var first = m.querySelector("button"); if (first) first.focus();
    return m;
  }
  function importDialog(o) {
    o = o || {};
    var d = document.getElementById("spii-import");
    if (!d) {
      d = document.createElement("dialog"); d.id = "spii-import"; d.className = "spii-import"; d.setAttribute("aria-labelledby", "spii-import-title");
      d.innerHTML = '<div class="spii-import__head"><h2 id="spii-import-title"></h2><button type="button" class="spii-import__close" aria-label="Close">×</button></div>' +
        '<p class="spii-import__intro"></p><label class="spii-import__drop"><input type="file" accept="application/json,.json" multiple hidden>' + svg("import").replace('aria-hidden="true"', 'aria-hidden="true" width="32" height="32"') +
        "<b>Drop JSON files here</b><span>or click to choose them</span></label>";
      document.body.appendChild(d);
      d.querySelector(".spii-import__close").addEventListener("click", function () { d.close(); });
      var drop = d.querySelector(".spii-import__drop"), input = d.querySelector("input");
      ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("is-over"); }); });
      ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("is-over"); }); });
      drop.addEventListener("drop", function (e) { d.close(); d._pick(e.dataTransfer.files); });
      input.addEventListener("change", function () { var f = input.files; d.close(); d._pick(f); input.value = ""; });
    }
    d.querySelector("h2").textContent = o.title || "Import";
    d.querySelector(".spii-import__intro").textContent = o.intro || "";
    d._pick = function (files) { o.pick(Array.prototype.slice.call(files || [])); };
    d.showModal();
    return d;
  }
  function readJsonFiles(files) {
    return Promise.all(files.map(function (f) { return f.text().then(function (t) { return { name: f.name, data: JSON.parse(t) }; }).catch(function () { return { name: f.name, error: "not JSON" }; }); }));
  }

  // ---------- the joint summary of one infrastructure (the dossier) ----------
  function parts(sid) { var all = load(PARTS); return all && typeof all === "object" && all[sid] && typeof all[sid] === "object" ? all[sid] : {}; }
  function writePart(sid, name, value) {
    if (!SAFE_ID.test(sid || "")) return;
    var all = load(PARTS); if (!all || typeof all !== "object" || Array.isArray(all)) all = {};
    all[sid] = all[sid] && typeof all[sid] === "object" ? all[sid] : {};
    if (value == null) delete all[sid][name]; else all[sid][name] = value;
    keep(PARTS, all);
  }
  function pendingAll() { var p = load(PENDING); return p && typeof p === "object" && !Array.isArray(p) ? p : {}; }
  var appliers = {};
  function applier(part, fn) { appliers[part] = fn; applyPending(part); }
  function applyPending(only) {
    var p = pendingAll(), changed = false;
    Object.keys(p).forEach(function (sid) {
      Object.keys(p[sid] || {}).forEach(function (part) {
        if ((only && part !== only) || !appliers[part]) return;
        var ok = false; try { ok = appliers[part](p[sid][part], sid) !== false; } catch (e) { ok = false; }
        if (ok) { delete p[sid][part]; changed = true; }
      });
      if (!Object.keys(p[sid] || {}).length) { delete p[sid]; changed = true; }
    });
    if (changed) keep(PENDING, p);
  }
  var wheel = null;
  function landscapeModel() { // stage and practice names from the 2A taxonomy (spii-wheel.js, loaded when needed)
    if (wheel) return wheel;
    var ready = window.SPIIWheel ? Promise.resolve() : new Promise(function (res) { var s = document.createElement("script"); s.src = SITE + "spii-design-system/spii-wheel.js"; s.onload = res; s.onerror = res; document.head.appendChild(s); });
    wheel = ready.then(function () { return window.SPIIWheel ? window.SPIIWheel.load() : null; }).catch(function () { return null; });
    return wheel;
  }
  function getJson(u) { return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); }); }
  function validReport3b(r) { return r && typeof r === "object" && r.guidelinesResults && typeof r.guidelinesResults === "object"; }
  // A person's answers on the interoperability guidelines, kept by 3B: { "G1.1": { level, note, by, title } }.
  // by "check" means 3B filled it in from its automatic check; a person can overrule it (by "person").
  var LEVEL3 = { "compliant": ["Compliant", "1F7A4D"], "progress": ["Making progress", "9A6700"], "non-compliant": ["Not compliant", "B3261E"], "na": ["Not applicable", "7B847C"] };
  function cleanAnswers(a) {
    var out = {}; if (!a || typeof a !== "object" || Array.isArray(a)) return out;
    Object.keys(a).forEach(function (g) {
      var x = a[g]; if (!/^[A-Z]{1,3}\d+(\.\d+)?$/.test(g) || !x || typeof x !== "object") return;
      var lv = LEVEL3[x.level] ? x.level : "", note = str(x.note).slice(0, 2000);
      // what a person ticked for a question with choices (Part B), as the framework's choice ids
      var ch = Array.isArray(x.choices) ? x.choices.filter(function (c) { return typeof c === "string" && /^[a-z0-9-]{1,40}$/.test(c); }).slice(0, 30) : [];
      var oth = str(x.other).slice(0, 300).trim(); // an answer of the person's own, next to the choices
      if (!lv && !note && !ch.length && !oth) return;
      out[g] = { level: lv, note: note, by: x.by === "check" ? "check" : "person", title: str(x.title).slice(0, 200) };
      if (ch.length) out[g].choices = ch;
      if (oth) out[g].other = oth;
    });
    return out;
  }
  // answers given in 1B before the guidelines moved to 3B (1B's framework "spii-interop", ids like spii-g1-1 for G1.1)
  function answers1b(principles) {
    var f = principles && principles.report && principles.report.frameworks, out = {};
    Object.keys((f && typeof f === "object") ? f : {}).filter(function (k) { return /^spii-interop/.test(k); }).forEach(function (k) {
      Object.keys(f[k] || {}).forEach(function (pid) {
        var m = /^spii-([a-z]+)(\d+)(?:-(\d+))?$/.exec(pid), x = f[k][pid] || {}; if (!m) return;
        if (/^Checked (automatically|in the browser) by SPII 3B\./.test(str(x.notes))) return; // 3B's own copy, not a person's
        out[m[1].toUpperCase() + m[2] + (m[3] ? "." + m[3] : "")] = { level: x.status, note: x.notes, by: "person", choices: x.choices, other: x.other };
      });
    });
    return cleanAnswers(out);
  }

  function collect(service, given) { // given: parts the calling tool has at hand ({ interoperability: { source, report } })
    given = given || {};
    var sid = service && service.id;
    if (!SAFE_ID.test(sid || "")) return Promise.reject(new Error("no service"));
    var slug = sid.split(":").pop(), pend = pendingAll()[sid] || {}, own = parts(sid);
    // 2B: the service bundle, from this browser's own descriptions or the catalogue
    var mine = (load(MINE_2B) || []).filter(function (b) { return b && b.id === sid; })[0];
    var bundleP = pend.description && pend.description.bundle ? Promise.resolve(pend.description.bundle) : mine ? Promise.resolve(mine)
      : getJson(CATALOGUE).then(function (l) { return (l || []).filter(function (b) { return b && b.id === sid; })[0] || null; }).catch(function () { return null; });
    // 3B: the latest check in this browser, else the weekly report
    var checks = (load(CHECKS_3B) || []).filter(function (m) { return m && m.serviceId === sid && validReport3b(m.report); });
    var pick = function (x) { return { source: x.source === "browser" ? "browser" : "weekly", report: x.report }; };
    var interopP = given.interoperability && validReport3b(given.interoperability.report) ? Promise.resolve(pick(given.interoperability))
      : pend.interoperability && validReport3b(pend.interoperability.report) ? Promise.resolve(pick(pend.interoperability))
      : checks.length ? Promise.resolve({ source: "browser", report: checks[0].report })
      : getJson(INDEX_3B).then(function (idx) { var s = (idx.services || []).filter(function (x) { return x.slug === slug; })[0]; return s ? getJson(s.report).then(function (r) { return validReport3b(r) ? { source: "weekly", report: r } : null; }) : null; }).catch(function () { return null; });
    return Promise.all([bundleP, interopP, landscapeModel()]).then(function (x) {
      var bundle = x[0], model = x[2], c = (bundle && bundle.catalogue) || {};
      var label = function (id) { return model && model.byId && model.byId[id] ? model.byId[id].label : id; };
      var practice = {}; if (model && model.slices) model.slices.forEach(function (s) { (s.classes || []).forEach(function (cl) { if (cl.vocab === "open-science-practices") (cl.items || []).forEach(function (p) { practice[p.id] = p.label; }); }); });
      var stages = (Array.isArray(c.landscape) && c.landscape.length ? c.landscape : (service.landscape || [])).map(function (id) { return { id: str(id), label: label(id) }; });
      var principles = own.principles || (pend.principles && pend.principles.frameworks ? pend.principles : null);
      // the answers on the interoperability guidelines: 3B's (given, kept or imported), and any left in 1B from before
      var gi = given.interoperability || {}, ans = Object.assign({}, answers1b(principles), cleanAnswers(pend.interoperability && pend.interoperability.answers),
        cleanAnswers(own.interoperability && own.interoperability.answers), cleanAnswers(gi.answers));
      var interop = x[1] || Object.keys(ans).length ? Object.assign({}, x[1] || {}, { answers: ans }) : null;
      return {
        _readme: "Joint summary of one infrastructure across the SPII tools: its description and place on the research landscape (2B), its principles (1B) and its interoperability (3B). Import it in any of them to continue.",
        format: FORMAT, exportedOn: new Date().toISOString(),
        service: { id: sid, name: str((bundle && bundle.service && bundle.service.name) || service.name), webpage: http((bundle && bundle.service && bundle.service.webpage) || service.webpage), address: http(service.address) },
        description: bundle ? { bundle: bundle, stages: stages, practices: (c.practices || []).map(function (p) { return { id: str(p), label: practice[p] || str(p) }; }) } : null,
        principles: principles,
        interoperability: interop
      };
    });
  }

  var VERDICT = { "valid": "found and valid", "invalid": "found, not valid", "not-found": "not found", "not-checked": "not checked", "not-applicable": "not applicable" };
  var VCOLOR = { "valid": "1F7A4D", "invalid": "9A6700", "not-found": "B3261E", "not-checked": "7B847C", "not-applicable": "7B847C" };
  function dossierDoc(d) {
    var doc = [], b = d.description && d.description.bundle, s = (b && b.service) || {}, c = (b && b.catalogue) || {};
    doc.push({ title: d.service.name || "Infrastructure" });
    doc.push({ meta: "Joint summary of the SPII tools · " + str(d.exportedOn).slice(0, 10) + (d.service.webpage ? " · " + d.service.webpage : "") });
    var i3 = d.interoperability && d.interoperability.report, sc3 = (i3 && i3.score) || {};
    // Interoperability is one part: the automatic check of 3B and what a person assessed of the same guidelines in 1B
    // (its framework "spii-interop"), merged per recommendation; part 3 has the principle frameworks only.
    var allFws = (d.principles && d.principles.frameworks) || [];
    var isInterop = function (f) { return /^spii-interop/.test(str(f.id)); };
    var fws = allFws.filter(function (f) { return !isInterop(f); }), interop = interopRows(i3, cleanAnswers(d.interoperability && d.interoperability.answers));
    var manual = interop.filter(function (r) { return !r.auto; }), manualDone = manual.filter(function (r) { return r.answer; }).length;
    var manualAll = Math.max(manual.length, Number(sc3.manual || 0)); // the report counts the recommendations a person assesses
    doc.push({ table: { widths: [3000, 2000, 4600], head: ["Part", "Tool", "Result"], rows: [
      ["Description", "SPII 2B", b ? "Described" + (c.filledInOn ? " on " + c.filledInOn : "") : "Not described yet"],
      ["Place on the research landscape", "SPII 2B (2A taxonomy)", d.description && d.description.stages.length ? d.description.stages.map(function (x) { return x.label; }).join(", ") : "Not mapped yet"],
      ["Principles", "SPII 1B", fws.length ? fws.map(function (f) { return f.title + ": " + f.answered + " of " + f.total + " done"; }).join("; ") : "Not aligned yet"],
      ["Interoperability", "SPII 3B", i3 ? Number(sc3.valid || 0) + " of " + Number(sc3.checked || 0) + " recommendations found and valid; critical " + Number(sc3.criticalValid || 0) + " of " + Number(sc3.critical || 0) + (d.interoperability.source === "browser" ? " (checked in the browser)" : " (weekly check)") + (manualAll ? "; " + manualDone + " of " + manualAll + " assessed by a person (1B)" : "") : manualAll && manualDone ? manualDone + " of " + manualAll + " assessed by a person (1B); not checked automatically yet" : "Not checked yet"]
    ] } });

    doc.push({ h2: "1. Description" });
    if (!b) doc.push({ note: "Not described yet. Describe it in SPII 2B." });
    else {
      if (s.tagline) doc.push({ p: [{ text: s.tagline, b: true }] });
      if (s.description) doc.push({ p: s.description });
      // EOSC vocabulary ids as words: service_classification-storage_services -> storage services, trl-8 -> TRL 8
      var nice = function (v) { v = str(v); return /^trl-\d+$/i.test(v) ? "TRL " + v.split("-")[1] : v.replace(/^[a-z_]+-(?=[a-z0-9])/i, "").replace(/_/g, " "); };
      var row = function (k, v) { return v ? [k, v] : null; }, list = function (a, k) { return (a || []).map(function (x) { return nice(typeof x === "object" ? x[k] : x); }).filter(Boolean).join(", "); };
      doc.push({ table: { widths: [3000, 6600], head: ["Field", "Value"], rows: [
        row("Provider", c.provider), row("Service model", c.serviceModel), row("Perspective", c.perspective), row("Web page", http(s.webpage)), row("Start it at", http(c.launchUrl)),
        row("Categories", list(s.categories, "category")), row("Scientific domains", list(s.scientificDomains, "scientificDomain")), row("For", list(s.targetUsers)),
        row("Access", list(s.accessModes)), row("Order type", s.orderType && nice(s.orderType)), row("Languages", list(s.languageAvailabilities)), row("Technology readiness", s.trl && nice(s.trl)),
        row("Helpdesk", s.helpdeskEmail), row("In the EOSC Exchange", c.eoscExchange ? "yes" : "no"), row("Described by", [c.filledInBy, c.filledInOn].filter(Boolean).join(", "))
      ].filter(Boolean) } });
    }
    doc.push({ h2: "2. Place on the research landscape" });
    if (!d.description || !d.description.stages.length) doc.push({ note: "Not mapped yet. Place it on the landscape in SPII 2B." });
    else {
      doc.push({ p: [{ text: "Stages: ", b: true }, d.description.stages.map(function (x) { return x.label; }).join(", ")] });
      if (d.description.practices.length) doc.push({ p: [{ text: "Open science practices: ", b: true }, d.description.practices.map(function (x) { return x.label; }).join("; ")] });
    }
    doc.push({ h2: "3. Principles" });
    if (!fws.length) doc.push({ note: "Not aligned yet. Align it with the principles in SPII 1B." });
    fws.forEach(function (f) {
      doc.push({ h3: f.title });
      principlesBlocks(f).forEach(function (b) { doc.push(b); });
    });
    doc.push({ h2: "4. Interoperability" });
    if (!i3 && !manualDone) doc.push({ note: "Not checked yet. Check it in SPII 3B." });
    else {
      if (i3) doc.push({ p: [{ text: Number(sc3.valid || 0) + " of " + Number(sc3.checked || 0) + " recommendations found and valid", b: true }, ", critical " + Number(sc3.criticalValid || 0) + " of " + Number(sc3.critical || 0) + ". Checked " + (d.interoperability.source === "browser" ? "in the browser" : "by the weekly check") + " on " + str(i3.checkedOn).slice(0, 10) + " at " + http(i3.address) + ", against the SPII Interoperability Guidelines" + (i3.guidelinesVersion ? " (" + i3.guidelinesVersion + ")" : "") + "."] });
      if (manualAll) doc.push({ p: [{ text: manualDone + " of " + manualAll + " recommendations that cannot be seen from outside", b: true }, " are assessed by a person, in SPII 3B."] });
      doc.push({ table: { widths: [3000, 1800, 1800, 3000], head: ["Recommendation", "Checked automatically (3B)", "Assessed by a person (3B)", "Observed, or notes"], rows: interop.map(function (r) {
        return [r.id + " " + r.title, r.auto ? [{ text: VERDICT[r.auto], b: true, color: VCOLOR[r.auto] }] : [{ text: "for a person", color: "7B847C" }],
          r.answer ? [{ text: r.answer, b: true, color: r.color }] : [{ text: r.auto ? "–" : "Not assessed yet", color: "7B847C" }], [r.observed, r.note].filter(Boolean).join(" · ")];
      }) } });
      if (manualAll > manualDone) doc.push({ note: (manualAll - manualDone) + " recommendations are still to be assessed by a person: open the infrastructure in SPII 3B and answer them in its form." });
    }
    doc.push({ note: "Made with the SPII tools (2B, 1B, 3B) on " + today() + ". The interoperability check is automatic and can be wrong: treat it as the start of a conversation, not as a verdict." });
    return doc;
  }
  // One framework of a principles alignment, as in the tool: without a scale, the progress (a reflection each) and the
  // reflections; with a scale, how many principles have which level (overall and per section), and the answers.
  // No percentages (December 2026 feedback).
  function levelBar(rows) {
    var by = {}, order = [];
    rows.forEach(function (r) { if (!r.answer) return; if (!by[r.answer]) { by[r.answer] = { n: 0, color: r.color, label: r.answer }; order.push(r.answer); } by[r.answer].n++; });
    return { parts: order.map(function (k) { return by[k]; }), total: rows.length, restLabel: "Not answered" };
  }
  function barText(bar) { return barParts(bar).map(function (x) { return [{ text: "■ ", color: x.color }, x.n + " " + x.label]; }).reduce(function (a, x, i) { return a.concat(i ? ["   "] : [], x); }, []); }
  function principlesBlocks(f) {
    var out = [], secs = f.sections || [], all = [].concat.apply([], secs.map(function (x) { return x.rows || []; })), scale = typeof f.scale === "boolean" ? f.scale : f.score != null;
    var done = function (rows) { return rows.filter(function (r) { return str(r.note).trim() && (!scale || r.answer); }).length; };
    out.push({ p: [{ text: done(all) + " of " + all.length + " principles done", b: true }, scale ? " (a level and a reflection each)" : " (a reflection each)"] });
    out.push({ bar: { parts: [{ n: done(all), color: "1F5C43", label: "Done" }], total: all.length } });
    if (scale) { var lb = levelBar(all); out.push({ p: [{ text: "Levels: ", b: true }].concat(barText(lb)) }); out.push({ bar: lb }); }
    secs.forEach(function (sec) {
      var rows = sec.rows || [];
      out.push({ h4: [sec.section, { text: " · " + done(rows) + " of " + rows.length + " done", color: "4D5850" }] });
      if (scale) out.push({ bar: levelBar(rows) });
      out.push(scale
        ? { table: { widths: [3500, 2300, 3800], head: ["Principle", "Level", "Reflection"], rows: rows.map(function (r) {
            return [[r.star ? { text: "★ ", color: "B07D00" } : "", str(r.code) + " " + str(r.title)], r.answer ? [{ text: r.answer, b: true, color: r.color }] : [{ text: "Not answered", color: "7B847C" }], str(r.note)]; }) } }
        : { table: { widths: [3800, 5800], head: ["Principle", "Reflection"], rows: rows.map(function (r) {
            return [[r.star ? { text: "★ ", color: "B07D00" } : "", str(r.code) + " " + str(r.title)], str(r.note).trim() ? str(r.note) : [{ text: "Not written yet", color: "7B847C" }]]; }) } });
    });
    return out;
  }
  // the recommendations of the interoperability guidelines: 3B's automatic verdicts and a person's answers (3B), by recommendation id
  function interopRows(i3, answers) {
    var rows = {}, order = [];
    var at = function (id, title) { if (!rows[id]) { rows[id] = { id: id, title: "" }; order.push(id); } if (!rows[id].title && title) rows[id].title = str(title).replace(/^[A-Z]+\d+(?:\.\d+)?:?\s*/, "").replace(/\s*\((critical|important|useful|no level)[^)]*\)\s*$/, ""); return rows[id]; };
    if (i3) Object.keys(i3.guidelinesResults).forEach(function (g) {
      var res = i3.guidelinesResults[g] || {}, x = at(g, res.title);
      x.auto = VERDICT[res.verdict] ? res.verdict : "not-found";
      x.observed = (res.checks || []).map(function (k) { return str(k.observed); }).filter(Boolean).join("; ").slice(0, 600);
    });
    Object.keys(answers || {}).forEach(function (g) {
      var a = answers[g], x = at(g, a.title);
      if (a.by !== "person" || !a.level) { if (a.by === "person" && a.note) x.note = a.note; return; } // 3B's own fill-in from its check is not a person's answer
      x.answer = LEVEL3[a.level][0]; x.color = LEVEL3[a.level][1]; x.note = a.note;
    });
    return order.sort(function (a, z) { return a.localeCompare(z, "en", { numeric: true }); }).map(function (id) { return rows[id]; });
  }
  function saveDossier(kind, d) {
    var name = today() + "-spii-summary-" + slugify(d.service.name);
    if (kind === "word") return download(name + ".docx", new Blob([docx(dossierDoc(d))], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }));
    if (kind === "print") return print(dossierDoc(d), d.service.name + " · SPII summary");
    if (kind === "markdown") return download(name + ".md", markdown(dossierDoc(d)), "text/markdown");
    return download(name + ".json", d);
  }
  function validBundle(b, sid) { return b && typeof b === "object" && b.id === sid && b.service && typeof b.service === "object" && typeof b.service.name === "string" && b.catalogue && typeof b.catalogue === "object"; }
  function importFiles(files) {
    return readJsonFiles(files).then(function (list) {
      var done = [], skipped = [], pend = pendingAll();
      list.forEach(function (f) {
        [].concat(f.data || []).forEach(function (d) {
          if (!d || d.format !== FORMAT || !d.service || !SAFE_ID.test(d.service.id || "")) { skipped.push(f.name); return; }
          var sid = d.service.id, p = {};
          if (d.description && validBundle(d.description.bundle, sid)) p.description = { bundle: d.description.bundle, stages: Array.isArray(d.description.stages) ? d.description.stages : [], practices: Array.isArray(d.description.practices) ? d.description.practices : [] };
          if (d.principles && d.principles.report && typeof d.principles.report === "object") p.principles = { report: Object.assign({}, d.principles.report, { serviceId: sid }), frameworks: Array.isArray(d.principles.frameworks) ? d.principles.frameworks : [] };
          var ans = cleanAnswers(d.interoperability && d.interoperability.answers);
          if (d.interoperability && (validReport3b(d.interoperability.report) || Object.keys(ans).length)) p.interoperability = Object.assign(
            validReport3b(d.interoperability.report) ? { source: d.interoperability.source === "browser" ? "browser" : "weekly", report: d.interoperability.report } : {}, { answers: ans });
          pend[sid] = Object.assign(pend[sid] || {}, p);
          if (window.SPIIJourney) window.SPIIJourney.start({ id: sid, name: str(d.service.name), description: str(b0(p).description), webpage: http(d.service.webpage), address: http(d.service.address), landscape: p.description ? (p.description.bundle.catalogue.landscape || []) : [] });
          done.push(str(d.service.name) || sid);
        });
      });
      keep(PENDING, pend);
      applyPending();
      return { imported: done, skipped: skipped };
    });
    function b0(p) { return (p.description && p.description.bundle.service) || {}; }
  }

  function exportMenu(anchor, service, given, toast) {
    return menu(anchor, { scope: "Joint summary: " + (service.name || "this infrastructure"), pick: function (kind) {
      collect(service, given).then(function (d) { saveDossier(kind, d); }).catch(function (e) { if (toast) toast("The summary could not be made (" + e.message + ")."); });
    } });
  }
  // Export and Import in the journey bar: the same in every tool
  function journeyActions(opt) {
    opt = opt || {};
    return [
      { label: "Export", primary: !!opt.primary, run: function (s, button) { exportMenu(button, s.service, null, opt.toast); } },
      { label: "Import", run: function () {
        importDialog({ title: "Import a joint summary", intro: "Load a summary saved as JSON from any SPII tool. Each part goes back to its tool: the description to 2B, the principles to 1B (only what is still empty), the interoperability check to 3B.", pick: function (files) {
          importFiles(files).then(function (r) { if (opt.toast) opt.toast(r.imported.length ? "Imported: " + r.imported.join(", ") + ". Each tool takes its part when you open it." : "Nothing imported: " + (r.skipped.join(", ") || "no file") + " is not a joint summary."); if (opt.after) opt.after(r); });
        } });
      } }
    ];
  }

  window.SPIIExport = {
    docx: docx, html: html, markdown: markdown, print: print, download: download, zip: zip,
    principles: principlesBlocks, // the blocks of one framework of a principles alignment (progress, levels, tables), for any SPII tool's report
    word: { run: wRun, p: wP, table: wTable, pageBreak: wPageBreak, build: wBuild },
    menu: menu, importDialog: importDialog, readJsonFiles: readJsonFiles,
    dossier: { collect: collect, doc: dossierDoc, save: saveDossier, importFiles: importFiles, applier: applier, applyPending: applyPending, writePart: writePart, FORMAT: FORMAT },
    exportMenu: exportMenu, journeyActions: journeyActions
  };
})();
