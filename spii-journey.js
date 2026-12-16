/* SPII assessment journey: one infrastructure (as a service) through three steps across the SPII tools (spii-journey.js),
   the providers' route: 1 Describe it and place it on the research landscape in SPII 2B (the service catalogue in its
   SPII jacket), 2 Align it with the principles in 1B, 3 Assess its interoperability in 3B. The order is free: every step can be opened at any time, every tool keeps
   saving its own work as before (1B its Word report), and every tool keeps its own overview of the other services.

   The state lives in this browser only (localStorage "spii-journey.v1", shared by the SPII pages on
   surf-ori.github.io): { service: { id, name, description, webpage, address, landscape }, done: { describe, align,
   check }, at }. (Until December 2026 "map" was a step of its own; a saved journey with it done counts as described.) The service id is the catalogue's (surf-node:servicebundle:<slug>); the tools use it to find
   the same infrastructure again, so nothing is entered twice.
     SPIIJourney.get()                      -> the state, or null
     SPIIJourney.start(service)             -> begins with this service (or continues it: same id keeps what is done)
     SPIIJourney.mark(step, done)           -> marks a step ("describe", "align", "check") done, or not
     SPIIJourney.stop()                     -> ends the journey; nothing of the tools' own work is removed
     SPIIJourney.links(service)             -> { describe, map, align, check }: where each step is done for this service
                                               (map: the landscape part of the description form)
     SPIIJourney.bar(el, { step, actions }) -> the journey bar in el (shown only while a journey runs); step is the
                                               current step (or a function that returns it), actions
                                               [{ label, run(state, button), primary }] are the tool's own
                                               (e.g. 1B: Download the report (Word)). The bar stays in view under the top bar
                                               and offers the next step; its height is in the CSS variable --spii-journey-h,
                                               for a tool's own sticky bar below it.
     SPIIJourney.onchange(fn)               -> fn() after every change, also from another tab
   Whatever comes from storage is shown as text, and links are built here, to http(s) addresses only. No dependencies. */
(function () {
  "use strict";
  var KEY = "spii-journey.v1", SITE = "https://surf-ori.github.io/";
  var TOOL = { "2b": SITE + "spii-2b-infrastructure-mapping/", "1b": SITE + "spii-1b-principles-alignment-tool/", "3b": SITE + "spii-3b-toolbox-shared-tools/" };
  var STEPS = [
    { id: "describe", label: "Describe", tool: "2B", title: "1. Describe your infrastructure and place it on the research landscape (SPII 2B): make it visible in EOSC" },
    { id: "align", label: "Principles", tool: "1B", title: "2. Align your infrastructure to POSI (SPII 1B): make it governed and sustainable" },
    { id: "check", label: "Interoperability", tool: "3B", title: "3. Assess your infrastructure to the interoperability guidelines (SPII 3B): make it frictionless" }
  ];
  var SAFE_ID = /^[A-Za-z0-9][A-Za-z0-9:._-]{0,120}$/;
  var http = function (u) { return /^https?:\/\/[^\s"'<>]+$/i.test(String(u || "")) ? String(u) : ""; };
  var str = function (x, n) { return typeof x === "string" ? x.slice(0, n) : ""; };
  var listeners = [];

  function clean(sv) { // only what the journey needs, as plain strings
    sv = sv || {};
    return { id: str(sv.id, 121), name: str(sv.name, 200), description: str(sv.description, 3000), webpage: http(sv.webpage), address: http(sv.address),
             landscape: (Array.isArray(sv.landscape) ? sv.landscape : []).filter(function (x) { return typeof x === "string" && /^[a-z0-9-]{1,60}$/.test(x); }).slice(0, 40) };
  }
  function read() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (!s || !s.service || !SAFE_ID.test(s.service.id || "")) return null;
      var done = {};
      STEPS.forEach(function (st) { done[st.id] = !!(s.done && s.done[st.id] === true); });
      if (s.done && s.done.map === true) done.describe = true; // the former step "map" is part of describing
      return { service: clean(s.service), done: done, at: str(s.at, 40) };
    } catch (e) { return null; }
  }
  function write(s) {
    try { if (s) localStorage.setItem(KEY, JSON.stringify(s)); else localStorage.removeItem(KEY); } catch (e) {}
    fire();
  }
  function fire() { listeners.slice().forEach(function (f) { try { f(); } catch (e) {} }); }
  window.addEventListener("storage", function (e) { if (e.key === KEY) fire(); });

  function start(service) {
    var sv = clean(service);
    if (!SAFE_ID.test(sv.id)) return null;
    var old = read(), done = old && old.service.id === sv.id ? old.done : {};
    var s = { service: sv, done: done, at: new Date().toISOString() };
    write(s);
    return read();
  }
  function mark(step, on) {
    var s = read();
    if (step === "map") return; // part of "describe" since December 2026
    if (!s || !STEPS.some(function (st) { return st.id === step; })) return;
    if (s.done[step] === (on !== false)) return;
    s.done[step] = on !== false; s.at = new Date().toISOString();
    write(s);
  }
  function stop() { write(null); }
  var slug = function (id) { return String(id).split(":").pop(); };

  function links(service) {
    var sv = service ? clean(service) : (read() || {}).service;
    if (!sv || !SAFE_ID.test(sv.id)) return {};
    // the starter of a principles alignment, as 1B reads it from a link: it finds the infrastructure again by serviceId
    var report = { _readme: "A principles alignment for SPII 1B, started from the description in SPII 2B.", serviceId: sv.id, name: sv.name,
                   description: sv.description, url: sv.webpage, landscape: sv.landscape, frameworks: {} };
    return {
      describe: TOOL["2b"] + "#edit=" + encodeURIComponent(slug(sv.id)),
      map: TOOL["2b"] + "#map=" + encodeURIComponent(slug(sv.id)),
      align: TOOL["1b"] + "#report=" + encodeURIComponent("data:application/json," + JSON.stringify(report).replace(/%/g, "%25").replace(/#/g, "%23")),
      check: TOOL["3b"] + "#check=" + encodeURIComponent(sv.address || sv.webpage) + "&service=" + encodeURIComponent(slug(sv.id))
    };
  }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function bar(box, opt) {
    opt = opt || {};
    function render() {
      var s = opt.demo || read();
      box.textContent = "";
      box.hidden = !s;
      if (!s) return;
      box.classList.add("spii-journey");
      box.setAttribute("role", "region");
      box.setAttribute("aria-label", "Your assessment journey");
      var inner = el("div", "spii-journey__inner"), who = el("p", "spii-journey__who");
      who.appendChild(el("span", null, "Assessing "));
      who.appendChild(el("strong", null, s.service.name || "your infrastructure"));
      inner.appendChild(who);
      var ol = el("ol", "spii-journey__steps"), to = links(s.service);
      STEPS.forEach(function (st, i) {
        var li = el("li", s.done[st.id] ? "is-done" : ""), a = el("a");
        a.href = to[st.id] || "#";
        a.title = st.title + (s.done[st.id] ? ": done" : "");
        if ((typeof opt.step === "function" ? opt.step() : opt.step) === st.id) a.setAttribute("aria-current", "step");
        a.appendChild(el("span", "spii-journey__n", s.done[st.id] ? "✓" : String(i + 1)));
        a.appendChild(el("span", "spii-journey__label", st.label));
        a.appendChild(el("span", "spii-journey__tool", st.tool));
        li.appendChild(a); ol.appendChild(li);
      });
      inner.appendChild(ol);
      // the next step: the first one not done after the current one (round), so the way on is always in view
      var cur = typeof opt.step === "function" ? opt.step() : opt.step, at = Math.max(0, STEPS.map(function (x) { return x.id; }).indexOf(cur));
      var next = STEPS.slice(at + 1).concat(STEPS.slice(0, at + 1)).filter(function (x) { return !s.done[x.id] && x.id !== cur; })[0];
      if (next && to[next.id]) {
        var go = el("a", "spii-journey__next"); go.href = to[next.id]; go.title = next.title;
        go.appendChild(el("span", null, "Next: " + next.label + " (" + next.tool + ")")); go.appendChild(el("span", null, " →"));
        inner.appendChild(go);
      } else if (STEPS.every(function (x) { return s.done[x.id]; })) inner.appendChild(el("span", "spii-journey__all", "All three steps done"));
      var acts = el("div", "spii-journey__actions");
      (opt.actions || []).forEach(function (x) {
        var b = el("button", x.primary ? "spii-journey__primary" : "", x.label);
        b.type = "button";
        b.addEventListener("click", function () { x.run(s, b); });
        acts.appendChild(b);
      });
      var end = el("button", "spii-journey__stop", "×");
      end.type = "button";
      end.title = "Stop the journey. What you did in each tool stays there.";
      end.setAttribute("aria-label", end.title);
      end.addEventListener("click", function () { if (!opt.demo) stop(); });
      acts.appendChild(end);
      inner.appendChild(acts);
      box.appendChild(inner);
      place();
    }
    // in view while scrolling: sticky under the SPII top bar; its height for a tool's own sticky bar below it
    function place() {
      var tb = document.querySelector(".spii-topbar"), root = document.documentElement.style;
      root.setProperty("--spii-topbar-h", (tb ? tb.offsetHeight : 0) + "px");
      root.setProperty("--spii-journey-h", (box.hidden ? 0 : box.offsetHeight) + "px");
    }
    if (window.ResizeObserver && !opt.demo) new ResizeObserver(place).observe(box);
    render();
    if (!opt.demo) listeners.push(render);
    return { render: render };
  }

  window.SPIIJourney = { get: read, start: start, mark: mark, stop: stop, links: links, bar: bar, steps: STEPS.map(function (s) { return s.id; }),
                         onchange: function (fn) { listeners.push(fn); } };
})();
