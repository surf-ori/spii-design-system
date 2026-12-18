/* SPII design system v0.1: top bar with the site menu, theme choice (system, light, dark), embed
   behaviour, favicon, and window.SPII (the six deliverables, logo URLs).
   Use in <head>, without defer, so the theme is set before anything paints:
     <script src="https://surf-ori.github.io/spii-design-system/spii-nav.js"></script>
   Optional: <div id="spii-topbar"></div> at the top of <body>; otherwise the bar goes first in <body>.
   Options on the script tag: data-topbar="off" (theme and API only), data-feedback="off" (no feedback button).
   The menu follows spii-deliverables.json; tools/build-assets.py copies it in below. */
(function () {
  'use strict';

  var ORIGIN = 'https://surf-ori.github.io/';
  var DS = ORIGIN + 'spii-design-system/';
  var DATA = /* DATA:BEGIN (tools/build-assets.py) */ {"version": "0.1.0", "project": {"name": "Strategic Plan for Integrated Infrastructure", "short": "SPII", "home": "https://surf-ori.github.io/spii-overview/"}, "deliverables": [{"id": "1a", "pair": 1, "kind": "Reference model", "title": "Values and Principles", "short": "Principles", "summary": "Shared values and principles that define a connected Open Science infrastructure.", "url": "https://surf-ori.github.io/spii-1a-values-and-principles/", "repo": "spii-1a-values-and-principles", "colour": "#7B3FB0", "pictogram": "balance", "gorc": {"primary": ["governance", "engagement", "human-capacity", "rules", "sustainability"], "secondary": [], "note": "The shared values and principles: how the infrastructure is governed, engages its researchers (researcher-centric), builds capacity, sets its rules of participation and access, and stays sustainable."}}, {"id": "1b", "pair": 1, "kind": "Tool", "title": "Principles Alignment Self-Assessment Tool", "short": "Alignment", "summary": "Check how far an infrastructure component follows the shared principles.", "url": "https://surf-ori.github.io/spii-1b-principles-alignment-tool/", "repo": "spii-1b-principles-alignment-tool", "colour": "#52247D", "pictogram": "gauge", "gorc": {"primary": ["governance", "engagement", "human-capacity", "rules", "sustainability"], "secondary": [], "note": "The alignment tool assesses an infrastructure against those principles (POSI+SPII): governance, engagement, capacity, rules of engagement and sustainability. Route 2 for providers: make it governed and sustainable."}}, {"id": "2a", "pair": 2, "kind": "Reference model", "title": "Landscape of Open Science infrastructures", "short": "Landscape", "summary": "A map of the ecosystem.", "url": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/", "repo": "spii-2a-landscape-researcher-journey", "colour": "#E8702A", "pictogram": "journey", "gorc": {"primary": ["services", "ict", "research-objects"], "secondary": [], "note": "The landscape places tools and services (researcher-facing), compute, storage and AAI (research-enabling ICT) and the research objects they work on, along the stages of research."}}, {"id": "2b", "pair": 2, "kind": "Tool", "title": "Mapping of Infrastructures & Infrastructure development projects", "short": "Mapping", "summary": "Existing components and projects, mapped to find overlaps and gaps.", "url": "https://surf-ori.github.io/spii-2b-infrastructure-mapping/", "repo": "spii-2b-infrastructure-mapping", "colour": "#B04A12", "pictogram": "map", "gorc": {"primary": ["services", "ict", "research-objects"], "secondary": [], "note": "The catalogue describes real infrastructures and places them on that landscape: tools and services, compute, storage and AAI, and research objects. Route 1 for providers: make it visible in EOSC."}}, {"id": "3a", "pair": 3, "kind": "Reference model", "title": "Practical Interoperability Guidelines", "short": "Guidelines", "summary": "A set of recommendations based on existing standards that form a pathway towards interoperability.", "url": "https://surf-ori.github.io/spii-3a-capabilities-interoperability/", "repo": "spii-3a-capabilities-interoperability", "colour": "#1F86C1", "pictogram": "interop", "gorc": {"primary": ["interoperability", "standards"], "secondary": ["research-objects", "services", "ict"], "note": "The guidelines are about interoperability and standards: Part B for the research objects, Part C for the researcher-facing tools and services, with research-enabling compute, storage and AAI for access."}}, {"id": "3b", "pair": 3, "kind": "Tool", "title": "Interoperability Assessment Tool", "short": "Assessment", "summary": "Check to what extent an infrastructure component follows the Interoperability Guidelines.", "url": "https://surf-ori.github.io/spii-3b-toolbox-shared-tools/", "repo": "spii-3b-toolbox-shared-tools", "colour": "#145F8C", "pictogram": "checklist", "gorc": {"primary": ["interoperability", "standards"], "secondary": ["research-objects", "services", "ict"], "note": "The assessment tool checks an infrastructure against the guidelines: its research objects (Part B) and the service itself (Part C). Route 3 for providers: make it frictionless."}}], "activities": {"_about": "The research landscape: two groups of research activities, each with an icon (20 x 20, stroke drawings). Source of assets/icons/activities/ and of SPII.activities in spii-nav.js; run tools/build-assets.py after a change.", "groups": [{"id": "life-cycle", "title": "Research life cycle activities", "short": "Research life cycle", "colourToken": "--spii-green", "items": [{"name": "Discover", "slug": "discover", "svg": "<circle cx=\"8\" cy=\"8\" r=\"5\" /><path d=\"M15.5 15.5L11.8 11.8\" stroke-linecap=\"round\" />"}, {"name": "Hypothesise", "slug": "hypothesise", "svg": "<path d=\"M10 2.5a5 5 0 00-3 9c.6.5 1 1.3 1 2.1V15h4v-1.4c0-.8.4-1.6 1-2.1a5 5 0 00-3-9z\" stroke-linejoin=\"round\" /><path d=\"M8 17.5h4M8.5 15h3\" stroke-linecap=\"round\" />"}, {"name": "Plan", "slug": "plan", "svg": "<rect x=\"5\" y=\"3.5\" width=\"10\" height=\"14\" rx=\"1.5\" /><path d=\"M8 3.5V3a2 2 0 014 0v.5\" /><path d=\"M7.5 9.5l1.3 1.3L11.5 8\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M7.5 14h5\" stroke-linecap=\"round\" />"}, {"name": "Collect", "slug": "collect", "svg": "<path d=\"M4 12.5V15a1 1 0 001 1h10a1 1 0 001-1v-2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M10 3v9.5M6.5 9l3.5 3.5L13.5 9\" stroke-linecap=\"round\" stroke-linejoin=\"round\" />"}, {"name": "Process", "slug": "process", "svg": "<g transform=\"scale(0.8333)\" stroke-width=\"1.92\"><circle cx=\"12\" cy=\"12\" r=\"3\" /><path d=\"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z\" /></g>"}, {"name": "Analyse", "slug": "analyse", "svg": "<path d=\"M4.5 16.5v-5M10 16.5v-9M15.5 16.5V8\" stroke-linecap=\"round\" /><path d=\"M3.5 16.5h13\" stroke-linecap=\"round\" />"}, {"name": "Report", "slug": "report", "svg": "<path d=\"M6 2.5h6l3 3v11a1 1 0 01-1 1H6a1 1 0 01-1-1v-13a1 1 0 011-1z\" stroke-linejoin=\"round\" /><path d=\"M12 2.5v3h3\" stroke-linejoin=\"round\" /><path d=\"M7.5 10.5h5M7.5 13h5\" stroke-linecap=\"round\" />"}]}, {"id": "administration", "title": "Research administrative activities", "short": "Research administration", "colourToken": "--spii-1b-ink", "items": [{"name": "Manage & Organise", "slug": "manage-organise", "svg": "<rect x=\"3.5\" y=\"3.5\" width=\"5.5\" height=\"5.5\" rx=\"1\" /><rect x=\"11\" y=\"3.5\" width=\"5.5\" height=\"5.5\" rx=\"1\" /><rect x=\"3.5\" y=\"11\" width=\"5.5\" height=\"5.5\" rx=\"1\" /><rect x=\"11\" y=\"11\" width=\"5.5\" height=\"5.5\" rx=\"1\" />"}, {"name": "Document & Preserve", "slug": "document-preserve", "svg": "<rect x=\"3\" y=\"4\" width=\"14\" height=\"3.5\" rx=\"1\" /><path d=\"M4 7.5V15a1 1 0 001 1h10a1 1 0 001-1V7.5\" stroke-linejoin=\"round\" /><path d=\"M8.3 11h3.4\" stroke-linecap=\"round\" />"}, {"name": "Review & Curate", "slug": "review-curate", "svg": "<path d=\"M2.5 10S5.5 4.5 10 4.5 17.5 10 17.5 10 14.5 15.5 10 15.5 2.5 10 2.5 10z\" stroke-linejoin=\"round\" /><circle cx=\"10\" cy=\"10\" r=\"2.3\" />"}, {"name": "Publish & Communicate", "slug": "publish-communicate", "svg": "<path d=\"M3 8.5v3a1 1 0 001 1h1.3l6.7 3V4.5l-6.7 3H4a1 1 0 00-1 1z\" stroke-linejoin=\"round\" /><path d=\"M15 7.5a3 3 0 010 5\" stroke-linecap=\"round\" /><path d=\"M6 12.5v2.3a1 1 0 001 1h.6a1 1 0 001-1v-1.8\" stroke-linejoin=\"round\" />"}, {"name": "Evaluate & Monitor", "slug": "evaluate-monitor", "svg": "<path d=\"M3 14.5a7 7 0 0114 0\" stroke-linecap=\"round\" /><path d=\"M10 14.5l3.2-4.2\" stroke-linecap=\"round\" /><circle cx=\"10\" cy=\"14.5\" r=\"1.1\" />"}]}]}, "researchObjects": {"_about": "The research object types of the SPII 2A taxonomy (draft), each with an icon (20 x 20, stroke drawings). Source of assets/icons/research-objects/ and of SPII.researchObjects in spii-nav.js; run tools/build-assets.py after a change.", "items": [{"name": "Publications and research documentation", "short": "Publications", "slug": "publication", "concept": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/research-object-type#publication", "svg": "<path d=\"M5 2.5h10a1 1 0 011 1v13a1 1 0 01-1 1H5a1 1 0 01-1-1v-13a1 1 0 011-1z\" stroke-linejoin=\"round\" /><path d=\"M7 6h6M7 9h6M7 12h6M7 15h3\" stroke-linecap=\"round\" />"}, {"name": "Research data", "short": "Data", "slug": "data", "concept": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/research-object-type#data", "svg": "<rect x=\"3\" y=\"4\" width=\"14\" height=\"12\" rx=\"1.5\" /><path d=\"M3 8h14M3 12h14M8 4v12\" />"}, {"name": "Research software", "short": "Software", "slug": "software", "concept": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/research-object-type#software", "svg": "<path d=\"M7 6l-4 4 4 4M13 6l4 4-4 4\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M11 4.5l-2 11\" stroke-linecap=\"round\" />"}, {"name": "Semantic objects", "short": "Semantic objects", "slug": "semantic-object", "concept": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/research-object-type#semantic-object", "svg": "<rect x=\"7.5\" y=\"2.5\" width=\"5\" height=\"4\" rx=\"1\" /><rect x=\"2.5\" y=\"13.5\" width=\"5\" height=\"4\" rx=\"1\" /><rect x=\"12.5\" y=\"13.5\" width=\"5\" height=\"4\" rx=\"1\" /><path d=\"M10 6.5v3.5M5 13.5V10h10v3.5\" stroke-linejoin=\"round\" />"}, {"name": "Collections", "short": "Collections", "slug": "collection", "concept": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/research-object-type#collection", "svg": "<path d=\"M10 3l7 3.5-7 3.5-7-3.5z\" stroke-linejoin=\"round\" /><path d=\"M3 10l7 3.5 7-3.5M3 13.5l7 3.5 7-3.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\" />"}, {"name": "Research projects", "short": "Projects", "slug": "project", "concept": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/research-object-type#project", "svg": "<path d=\"M3.5 3.5v13h13\" stroke-linecap=\"round\" stroke-linejoin=\"round\" /><path d=\"M6.5 6.5h5M8.5 10h6M7.5 13.5h4\" stroke-width=\"2.2\" stroke-linecap=\"round\" />"}]}, "gorc": {"_about": "The essential elements of a research commons in the GORC International Model v1.1 (RDA, 2024, doi:10.15497/RDA00119; CC BY 4.0), after the GORC IG Typology figure (2023, doi:10.15497/RDA00087), as a honeycomb. Titles are the model's element names (the tabs of its spreadsheet, as in the SPII 1B GORC framework); 'figure' are the labels of the figure. 'cell' is [column, row in half-hex steps, half] for flat-top hexagons; interoperability and standards share the centre cell. Line icons on a 24 x 24 grid from the DURF GORC profile (durf-project/gorc-profile, CC BY 4.0). 'quote' is the first sentence of each element in the model overview. Source of assets/icons/gorc/, assets/gorc-honeycomb.svg and SPII.gorc in spii-nav.js; run tools/build-assets.py after a change.", "source": "https://doi.org/10.15497/RDA00119", "figure": "https://doi.org/10.15497/RDA00087", "icons": "https://github.com/durf-project/gorc-profile", "groups": {"social": "Social/human elements (white in the GORC figure)", "underpinning": "Underpinning elements people interact with (blue)", "core": "Interoperability and standards at the core (dark blue)"}, "elements": [{"id": "governance", "title": "Governance & Leadership", "figure": ["Governance", "Structures"], "group": "social", "cell": [2, 0, null], "path": "M12 7.5v4M6 11.5h12M6 11.5v3M18 11.5v3M12 11.5v3M14.5 5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0M8.5 17a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0M14.5 17a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0M20.5 17a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0", "quote": "Governance is focused on defining the commons purpose and the development of the strategies, objectives, values, and policies that frame how that purpose will be pursued by management and internal personnel of the commons."}, {"id": "rules", "title": "Rules of Participation & Access", "figure": ["Rules of", "Participation", "and Access"], "group": "social", "cell": [1, 1, null], "path": "M11 8a3 3 0 1 1-6 0a3 3 0 1 1 6 0M3 20c0-3 2.2-5 5-5s5 2 5 5M14 4h5l2 2v11h-7zM16 9h3M16 12h3", "quote": "Rules of participation and access refer to the policies that define the rights, obligations, and accountability for commons’ stakeholders."}, {"id": "engagement", "title": "Engagement", "figure": ["Engagement"], "group": "social", "cell": [3, 1, null], "path": "M15 8a3 3 0 1 1-6 0a3 3 0 1 1 6 0M7 20c0-3 2.2-5 5-5s5 2 5 5M7 10a2 2 0 1 1-4 0a2 2 0 1 1 4 0M21 10a2 2 0 1 1-4 0a2 2 0 1 1 4 0M1.5 18c0-2 1.5-3.5 3.5-3.5M22.5 18c0-2-1.5-3.5-3.5-3.5", "quote": "Engagement is one of the social/human elements that is needed to make the commons succeed, and it refers to the interaction between the commons and the commons’ broadly defined community of stakeholders."}, {"id": "human-capacity", "title": "Human Capacity", "figure": ["Human", "Capacity"], "group": "social", "cell": [0, 2, null], "path": "M15 9a3 3 0 1 1-6 0a3 3 0 1 1 6 0M6.5 19c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M4.6 19.4L6 18M18 6l1.4-1.4", "quote": "The ability of the commons to create a human-friendly environment for all stakeholders and community members in all aspects, specifically for users, providers, and intermediaries, …"}, {"id": "sustainability", "title": "Sustainability", "figure": ["Sustainability"], "group": "social", "cell": [4, 2, null], "path": "M20 12a8 8 0 1 1-2.3-5.6M20 3.5v3.5h-3.5M14.5 9.6a3 3 0 1 0 0 4.8M8.5 11h4.5M8.5 13h4.5", "quote": "Sustainability includes models and agreements made on how to ensure the viability and operations of the commons."}, {"id": "interoperability", "title": "Interoperability", "figure": ["Interoperability"], "group": "core", "cell": [2, 2, "top"], "path": "M4 8h15M15 4l4 4-4 4M20 16H5M9 12l-4 4 4 4", "quote": "Interoperability is the ability of data or tools from non-cooperating resources to integrate or work together with minimal effort and is arguably the most difficult part of implementing the FAIR principles."}, {"id": "standards", "title": "Standards & Conventions", "figure": ["Standards"], "group": "core", "cell": [2, 2, "bottom"], "path": "M7 3h7l4 4v14H7zM14 3v4h4M10 11h5M10 14h5M10 17h3", "quote": "A standard is a repeatable, harmonised, agreed and documented way of doing something."}, {"id": "ict", "title": "ICT Infrastructure", "figure": ["Compute, Storage,", "Network, AAI"], "group": "underpinning", "cell": [1, 3, null], "path": "M15 12a3 3 0 1 1-6 0a3 3 0 1 1 6 0M7 5a2 2 0 1 1-4 0a2 2 0 1 1 4 0M21 5a2 2 0 1 1-4 0a2 2 0 1 1 4 0M7 19a2 2 0 1 1-4 0a2 2 0 1 1 4 0M21 19a2 2 0 1 1-4 0a2 2 0 1 1 4 0M6.5 6.5l3.2 3.2M17.5 6.5l-3.2 3.2M6.5 17.5l3.2-3.2M17.5 17.5l-3.2-3.2", "quote": "By “ICT infrastructure” we mean the hardware and base software components that a computer system requires to function and are necessary to conduct research."}, {"id": "services", "title": "Services & Tools", "figure": ["Services", "& Tools"], "group": "underpinning", "cell": [3, 3, null], "path": "M9 8l-4 4 4 4M15 8l4 4-4 4M13.5 5l-3 14", "quote": "Service … is any commons element that can be invoked by the user to perform some action on their behalf. … Tools enable researchers to perform one or more operations, typically on data, and often with data as the output."}, {"id": "research-objects", "title": "Research Objects", "figure": ["Research", "Objects"], "group": "underpinning", "cell": [2, 4, null], "path": "M4 4h3.5v16H4zM9.5 4H13v16H9.5zM15 5.2l3.3-.9 3.6 15.4-3.3.9z", "quote": "Research Objects are the outputs of the research process, but can also be inputs to later processes."}], "_deliverables": "Each deliverable has its primary and secondary GORC elements (deliverables[].gorc), a SPII draft: values and principles are about the rules of participation, the landscape about services and tools, interoperability about interoperability and standards. Engagement and human capacity have no deliverable of their own."}, "vocabularies": {"_about": "The vocabularies (subclasses) under the lifecycles of the SPII 2A taxonomy, each with an icon (24 x 24, stroke drawings). Source of assets/icons/vocabularies/ and of SPII.vocabularies in spii-nav.js; run tools/build-assets.py after a change.", "items": [{"slug": "open-science-practices", "name": "Open science practices (Bosman et al., 2026)", "short": "Open science practices", "scheme": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/open-science-practices", "svg": "<rect x=\"5\" y=\"11\" width=\"14\" height=\"10\" rx=\"2\"/><path d=\"M8 11V7a4 4 0 0 1 7.6-1.7\"/><circle cx=\"12\" cy=\"16\" r=\"1.4\"/>"}, {"slug": "prism", "name": "PRISM tool categories (MaLDReTH II)", "short": "PRISM tool categories", "scheme": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/prism-tool-categories", "svg": "<path d=\"M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5z\"/>"}, {"slug": "tool-functions", "name": "Tool functions (Bosman&Kramer, database of 400+ tools)", "short": "Tool functions", "scheme": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/kramer-bosman-tool-functions", "svg": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M2 12h3M19 12h3M4.9 19.1L7 17M17 7l2.1-2.1\"/>"}, {"slug": "survey-activities", "name": "Survey activities (Bosman&Kramer, 2015-2016)", "short": "Survey activities", "scheme": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/kramer-bosman-workflow", "svg": "<rect x=\"5\" y=\"4\" width=\"14\" height=\"17\" rx=\"2\"/><path d=\"M9 4V3h6v1M8.5 12.5l2 2 4-4.5\"/>"}, {"slug": "spii-activities", "name": "SPII research activities", "short": "SPII activities", "scheme": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/spii-activities", "svg": "<path d=\"M12 2.5l8.2 4.75v9.5L12 21.5l-8.2-4.75v-9.5z\"/><path d=\"M12 8v8M8.5 10l7 4M15.5 10l-7 4\"/>"}, {"slug": "eosc-service-classes", "name": "EOSC service classes", "short": "EOSC service classes", "scheme": "https://surf-ori.github.io/spii-2a-landscape-researcher-journey/taxonomy/research-landscape/eosc-service-classification", "svg": "<path d=\"M7 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17.5 18z\"/><path d=\"M9 14h6\"/>"}]}} /* DATA:END */;

  var LOGO = /* LOGO:BEGIN */ "<svg viewBox=\"40 25 240 200\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"var(--border)\" stroke-width=\"4\"><line x1=\"80\" y1=\"70\" x2=\"80\" y2=\"180\"/><line x1=\"160\" y1=\"70\" x2=\"160\" y2=\"180\"/><line x1=\"240\" y1=\"70\" x2=\"240\" y2=\"180\"/><line x1=\"80\" y1=\"70\" x2=\"240\" y2=\"70\"/></g><g stroke-width=\"5\" stroke-linejoin=\"round\"><polygon points=\"80,45 97,58 97,82 80,95 63,82 63,58\" fill=\"var(--spii-green-soft)\" stroke=\"var(--spii-green)\"/><polygon points=\"160,45 177,58 177,82 160,95 143,82 143,58\" fill=\"var(--spii-green-soft)\" stroke=\"var(--spii-green)\"/><polygon points=\"240,45 257,58 257,82 240,95 223,82 223,58\" fill=\"var(--spii-green-soft)\" stroke=\"var(--spii-green)\"/><polygon points=\"80,155 97,168 97,192 80,205 63,192 63,168\" fill=\"var(--card)\" stroke=\"var(--muted-foreground)\"/><polygon points=\"160,155 177,168 177,192 160,205 143,192 143,168\" fill=\"var(--card)\" stroke=\"var(--muted-foreground)\"/><polygon points=\"240,155 257,168 257,192 240,205 223,192 223,168\" fill=\"var(--card)\" stroke=\"var(--muted-foreground)\"/></g></svg>" /* LOGO:END */;

  var root = document.documentElement;
  var KEY = 'spii-theme';
  var SCRIPT = document.currentScript || {};
  var OPT = SCRIPT.dataset || {};

  // Theme as early as possible, against a flash of the wrong theme. "system" = no data-theme.
  function readTheme() { try { return localStorage.getItem(KEY) || 'system'; } catch (e) { return 'system'; } }
  function applyTheme(t) {
    if (t === 'light' || t === 'dark') root.setAttribute('data-theme', t);
    else root.removeAttribute('data-theme');
  }
  function setTheme(t) {
    t = t === 'light' || t === 'dark' ? t : 'system';
    try { if (t === 'system') localStorage.removeItem(KEY); else localStorage.setItem(KEY, t); } catch (e) {}
    applyTheme(t);
    document.dispatchEvent(new CustomEvent('spii:theme', { detail: { theme: t } }));
  }
  applyTheme(readTheme());

  var API = window.SPII = window.SPII || {};
  API.version = DATA.version;
  API.base = DS;
  API.project = DATA.project;
  API.deliverables = DATA.deliverables || [];
  API.deliverable = function (id) { return API.deliverables.filter(function (d) { return d.id === String(id).toLowerCase(); })[0] || null; };
  // The research landscape: two groups of activities with their icons (spii-deliverables.json "activities").
  API.activities = (DATA.activities && DATA.activities.groups) || [];
  API.activity = function (name) {
    for (var g = 0; g < API.activities.length; g++) for (var i = 0; i < API.activities[g].items.length; i++) {
      var it = API.activities[g].items[i];
      if (it.name === name || it.slug === name) return { name: it.name, slug: it.slug, svg: it.svg, group: API.activities[g].id };
    }
    return null;
  };
  // Inline SVG markup of an activity icon (stroke in the text colour unless a colour is given).
  API.activityIcon = function (name, size, colour) {
    var a = API.activity(name);
    if (!a) return '';
    size = size || 20;
    return '<svg viewBox="0 0 20 20" width="' + size + '" height="' + size + '" fill="none" stroke="' + (colour || 'currentColor') + '" stroke-width="1.6" aria-hidden="true">' + a.svg + '</svg>';
  };
  // The research object types of the 2A taxonomy, each with an icon (spii-deliverables.json "researchObjects").
  API.researchObjects = (DATA.researchObjects && DATA.researchObjects.items) || [];
  // The vocabularies under the lifecycles of the 2A taxonomy, each with an icon on a 24 x 24 grid (spii-deliverables.json "vocabularies").
  API.vocabularies = (DATA.vocabularies && DATA.vocabularies.items) || [];
  API.vocabulary = function (key) { return API.vocabularies.filter(function (v) { return v.slug === key || v.scheme === key || (v.scheme && v.scheme.split("/").pop() === key); })[0] || null; };
  API.vocabularyIcon = function (key, size, colour) {
    var v = API.vocabulary(key); if (!v) return "";
    return '<svg viewBox="0 0 24 24" width="' + (size || 20) + '" height="' + (size || 20) + '" fill="none" stroke="' + (colour || "currentColor") + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="' + v.name.replace(/"/g, "&quot;") + '">' + v.svg + "</svg>";
  };
  API.researchObject = function (slug) { return API.researchObjects.filter(function (o) { return o.slug === slug || o.name === slug || o.concept === slug; })[0] || null; };
  API.researchObjectIcon = function (slug, size, colour) {
    var o = API.researchObject(slug);
    if (!o) return '';
    size = size || 20;
    return '<svg viewBox="0 0 20 20" width="' + size + '" height="' + size + '" fill="none" stroke="' + (colour || 'currentColor') + '" stroke-width="1.6" aria-hidden="true">' + o.svg + '</svg>';
  };
  // GORC essential elements (spii-deliverables.json "gorc"): data, icons and the honeycomb.
  API.gorc = (DATA.gorc && DATA.gorc.elements) || [];
  API.gorcElement = function (id) { return API.gorc.filter(function (e) { return e.id === id; })[0] || null; };
  API.gorcIcon = function (id, size, colour) {
    var e = API.gorcElement(id);
    if (!e) return '';
    size = size || 24;
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="none" stroke="' + (colour || 'currentColor') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + e.path + '"/></svg>';
  };
  /* The honeycomb as SVG markup (class "spii-gorc"; style it with spii.css).
     opts: lit (ids to light up), labels (default true), icons (default true), focusable (cells get tabindex), credit (default true). */
  API.gorcHoneycomb = function (opts) {
    opts = opts || {};
    var lit = opts.lit || [], halfLit = opts.half || [], R = 100, PAD = 12, H = Math.sqrt(3) * R, w = PAD * 2 + R * 2 + 6 * R, h = PAD * 2 + H * 3;
    var pts = function (l) { return l.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); };
    var s = '<svg class="spii-gorc' + (lit.length || halfLit.length ? ' has-lit' : '') + '" viewBox="0 0 ' + Math.round(w) + ' ' + Math.round(h) + '" role="img" aria-label="' + esc(opts.label || 'The ten essential elements of a research commons (GORC)') + '">';
    API.gorc.forEach(function (e) {
      var col = e.cell[0], row = e.cell[1], half = e.cell[2], cx = PAD + R + col * 1.5 * R, cy = PAD + H / 2 + row * H / 2, r = R - 5, shape, icon = '', text = '', y0;
      if (half) {
        var g = 3, sg = half === 'top' ? -1 : 1, hh = Math.sqrt(3) * r / 2, top = half === 'top';
        shape = pts([[cx - r + g, cy + sg * g], [cx - r / 2, cy + sg * hh], [cx + r / 2, cy + sg * hh], [cx + r - g, cy + sg * g]]);
        if (opts.icons !== false) icon = '<path transform="translate(' + (cx - 11).toFixed(1) + ' ' + (top ? cy - 78 : cy + 6).toFixed(1) + ') scale(' + (22 / 24).toFixed(4) + ')" d="' + e.path + '" stroke-width="2.4"/>';
        y0 = top ? cy - 40 - (e.figure.length - 1) * 16 : cy + 42;
        if (opts.labels !== false) text = e.figure.map(function (l, i) { return '<text x="' + cx.toFixed(1) + '" y="' + (y0 + i * 16).toFixed(1) + '">' + esc(l) + '</text>'; }).join('');
      } else {
        var p = []; for (var k = 0; k < 6; k++) p.push([cx + r * Math.cos(Math.PI / 3 * k), cy + r * Math.sin(Math.PI / 3 * k)]);
        shape = pts(p);
        if (opts.icons !== false) icon = '<path transform="translate(' + (cx - 17).toFixed(1) + ' ' + (cy - 66).toFixed(1) + ') scale(' + (34 / 24).toFixed(4) + ')" d="' + e.path + '" stroke-width="1.6"/>';
        y0 = cy + 6 - (e.figure.length - 1) * 9;
        if (opts.labels !== false) text = e.figure.map(function (l, i) { return '<text x="' + cx.toFixed(1) + '" y="' + (y0 + i * 18).toFixed(1) + '">' + esc(l) + '</text>'; }).join('');
      }
      s += '<g class="spii-gorc-cell' + (lit.indexOf(e.id) >= 0 ? ' is-lit' : halfLit.indexOf(e.id) >= 0 ? ' is-half' : '') + '" data-gorc="' + e.id + '" data-group="' + e.group + '"' + (opts.focusable ? ' tabindex="0" role="button" aria-label="' + esc(e.title) + '"' : '') + '><polygon points="' + shape + '"/>' + icon + text + '<title>' + esc(e.title) + '</title></g>';
    });
    if (opts.credit !== false) s += '<text class="spii-gorc-credit" x="' + Math.round(w - PAD) + '" y="' + Math.round(h - 2) + '">After GORC IM v1.1 (RDA), CC BY 4.0</text>';
    return s + '</svg>';
  };
  // The GORC elements of a deliverable: { primary: [ids], secondary: [ids], note } (spii-deliverables.json deliverables[].gorc).
  API.deliverableGorc = function (id) { var d = API.deliverables.filter(function (x) { return x.id === id; })[0]; return (d && d.gorc) || { primary: [], secondary: [], note: "" }; };
  API.assets = { activity: function (slug) { return DS + 'assets/icons/activities/' + slug + '.svg'; }, researchObject: function (slug) { return DS + 'assets/icons/research-objects/' + slug + '.svg'; }, vocabulary: function (slug) { return DS + 'assets/icons/vocabularies/' + slug + '.svg'; }, gorc: function (id) { return DS + 'assets/icons/gorc/' + id + '.svg'; }, gorcHoneycomb: DS + 'assets/gorc-honeycomb.svg', logo: DS + 'assets/spii-logo.svg', logoPictograms: DS + 'assets/spii-logo-pictograms.svg', favicon: DS + 'assets/favicon.svg', hex: function (id) { return DS + 'assets/hex/' + id + '.svg'; } };
  API.theme = readTheme;
  API.setTheme = setTheme;

  // Embed mode: ?embed hides the bar, page head and footer.
  if (new URLSearchParams(location.search).has('embed')) root.setAttribute('data-embed', '');

  var ICON = {
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
    system: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>'
  };
  var NEXT = { system: 'light', light: 'dark', dark: 'system' };
  var NAME = { system: 'Theme: system', light: 'Theme: light', dark: 'Theme: dark' };

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function build() {
    var host = document.getElementById('spii-topbar');
    var bar = document.createElement('header');
    bar.className = 'spii-topbar';
    var current = location.pathname.split('/').filter(Boolean)[0];
    var home = DATA.project.home;
    var links = '<li><a href="' + home + '"' + (current === 'spii-overview' ? ' aria-current="page"' : '') + '>Overview</a></li>' +
      API.deliverables.map(function (d) {
        var here = d.repo === current;
        return '<li data-deliverable="' + d.id + '"><a href="' + esc(d.url) + '" title="' + esc(d.id.toUpperCase() + ' ' + d.title) + '"' + (here ? ' aria-current="page"' : '') + '>' +
          '<span class="spii-hex-shape" aria-hidden="true"></span><span class="code">' + d.id.toUpperCase() + '</span>' + esc(d.short) + '</a></li>';
      }).join('');

    bar.innerHTML =
      '<div class="spii-topbar__inner">' +
        '<a class="spii-topbar__brand" href="' + home + '">' + LOGO + 'SPII</a>' +
        '<nav aria-label="SPII"><ul class="spii-topbar__nav" id="spii-nav-list">' + links + '</ul></nav>' +
        '<span class="spii-topbar__spacer"></span>' +
        '<button class="spii-topbar__btn" type="button" id="spii-theme-btn"></button>' +
        '<button class="spii-topbar__btn spii-topbar__menu-btn" type="button" aria-controls="spii-nav-list" aria-expanded="false" aria-label="Menu">' + ICON.menu + '</button>' +
      '</div>';
    bar.querySelector('nav').style.display = 'contents';   // the list itself sits against the bar on mobile
    if (host) host.replaceWith(bar); else document.body.insertBefore(bar, document.body.firstChild);

    var themeBtn = bar.querySelector('#spii-theme-btn');
    function paint() {
      var t = readTheme();
      themeBtn.innerHTML = ICON[t];
      themeBtn.setAttribute('aria-label', NAME[t] + ' (click to change)');
      themeBtn.title = NAME[t];
    }
    themeBtn.addEventListener('click', function () { setTheme(NEXT[readTheme()]); });
    document.addEventListener('spii:theme', paint);
    paint();

    var menuBtn = bar.querySelector('.spii-topbar__menu-btn');
    function setOpen(open) { bar.toggleAttribute('data-open', open); menuBtn.setAttribute('aria-expanded', String(open)); }
    menuBtn.addEventListener('click', function () { setOpen(!bar.hasAttribute('data-open')); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
  }

  /* ---------- Feedback button ----------
     A floating button at the bottom right of every page (as on the DURF sites). It opens a short,
     inviting dialog; "Continue on GitHub" opens the issue form (.github/ISSUE_TEMPLATE/feedback.yml)
     of the repo the page lives in, with the text filled in. Built in a shadow root, so it never clashes
     with the page's own styles, while it still reads the SPII tokens.
     On <html>: data-feedback-repo (override the repo), data-feedback-field (the form field that gets
     the text, default "feedback"), data-feedback-email (also offer e-mail). Off: data-feedback="off"
     on the script tag, and in embeds. */
  var ORG = 'https://github.com/surf-ori/';
  var FB_REPOS = ['spii-overview', 'spii-design-system'];

  function feedbackRepo() {
    var seg = location.pathname.split('/').filter(Boolean)[0];
    var known = FB_REPOS.concat(API.deliverables.map(function (d) { return d.repo; }));
    return root.getAttribute('data-feedback-repo') || (known.indexOf(seg) >= 0 ? seg : 'spii-overview');
  }

  function pageUrl() {
    var u = new URL(location.href);
    u.searchParams.delete('embed');
    return u.toString();
  }

  var FB_CSS =
    ':host{all:initial}*{box-sizing:border-box}' +
    '.fab{position:fixed;right:max(1rem,env(safe-area-inset-right));bottom:max(1rem,env(safe-area-inset-bottom));z-index:90;display:inline-flex;align-items:center;gap:.5rem;' +
      'padding:.6rem 1rem;border:0;border-radius:999px;cursor:pointer;font:600 .9375rem/1.2 var(--font-sans,system-ui,sans-serif);' +
      'background:var(--spii-green,#1f5c43);color:var(--accent-on,#fff);box-shadow:0 .25rem 1rem rgba(0,0,0,.2)}' +
    '.fab:hover{filter:brightness(1.08)}.fab:focus-visible{outline:2px solid var(--foreground,#161f18);outline-offset:3px}' +
    '.fab svg{width:1.1rem;height:1.1rem}' +
    '@media (max-width:40rem){.fab span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.fab{padding:.75rem}}' +
    '@media print{.fab{display:none}}' +
    'dialog{width:min(34rem,calc(100vw - 2rem));max-height:calc(100dvh - 2rem);padding:0;border:1px solid var(--border,#d9d4c3);border-radius:.75rem;' +
      'background:var(--card,#fff);color:var(--foreground,#161f18);font:400 1rem/1.55 var(--font-sans,system-ui,sans-serif);box-shadow:0 1.5rem 3rem rgba(0,0,0,.3)}' +
    'dialog::backdrop{background:rgba(16,20,15,.5)}' +
    'form{display:flex;flex-direction:column;max-height:calc(100dvh - 2rem);margin:0}' +
    '.body{padding:1.25rem 1.5rem .5rem;overflow-y:auto}' +
    'h2{margin:0 0 .5rem;font:700 1.375rem/1.25 var(--font-heading,var(--font-sans,system-ui,sans-serif));letter-spacing:-.01em}' +
    'p{margin:0 0 .75rem}.muted{color:var(--muted-foreground,#4d5850);font-size:.875rem}' +
    'a{color:var(--link,#1f5c43);font-weight:600}' +
    'label{display:block;margin:.75rem 0 .25rem;font-weight:700;font-size:.9375rem}' +
    'textarea{width:100%;min-height:7.5rem;resize:vertical;padding:.55rem .7rem;border:1px solid var(--input,#c9c3b0);border-radius:.5rem;background:var(--background,#fff);color:inherit;font:inherit}' +
    'textarea:focus{outline:2px solid var(--ring,#1f5c43);outline-offset:0;border-color:transparent}' +
    '.page{font-size:.8125rem;color:var(--muted-foreground,#4d5850);overflow-wrap:anywhere}' +
    '.actions{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:flex-end;padding:1rem 1.5rem 1.25rem;border-top:1px solid var(--border,#d9d4c3)}' +
    'button{font:600 .9375rem/1.2 var(--font-sans,system-ui,sans-serif);padding:.6rem 1rem;border-radius:.5rem;cursor:pointer;border:1px solid var(--input,#c9c3b0);background:transparent;color:inherit}' +
    'button.primary{background:var(--spii-green,#1f5c43);border-color:var(--spii-green,#1f5c43);color:var(--accent-on,#fff)}' +
    'button.ghost{border-color:transparent;margin-right:auto}' +
    'button:focus-visible{outline:2px solid var(--ring,#1f5c43);outline-offset:2px}' +
    '.hint{margin:.5rem 0 0;font-size:.8125rem;color:var(--danger,#b3261e)}';

  function buildFeedback() {
    if (document.getElementById('spii-feedback')) return;
    var host = document.createElement('div');
    host.id = 'spii-feedback';
    var sh = host.attachShadow({ mode: 'open' });
    var email = root.getAttribute('data-feedback-email');
    sh.innerHTML = '<style>' + FB_CSS + '</style>' +
      '<button class="fab" type="button" aria-haspopup="dialog">' +
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
        '<span>Feedback</span></button>' +
      '<dialog aria-labelledby="fb-title"><form method="dialog">' +
        '<div class="body">' +
          '<h2 id="fb-title">We would love to hear from you</h2>' +
          '<p>Every remark helps: a question, an idea, something unclear, a typo, or something you liked. SPII is something we build together with the Open Science community.</p>' +
          '<label for="fb-text">Your feedback</label>' +
          '<textarea id="fb-text" placeholder="What would you like to share?"></textarea>' +
          '<p class="page">About: <span id="fb-page"></span></p>' +
          '<p class="hint" id="fb-hint" hidden>Write a few words first, then choose how to send it.</p>' +
          '<p class="muted">On GitHub your feedback becomes a public issue in this site\'s tracker, where you can add more (a GitHub account is needed).' +
            (email ? ' By e-mail it reaches the team directly: <a href="mailto:' + esc(email) + '">' + esc(email) + '</a>.' : '') + '</p>' +
        '</div>' +
        '<div class="actions">' +
          '<button type="submit" class="ghost" value="cancel">Cancel</button>' +
          (email ? '<button type="button" id="fb-mail">Send by e-mail</button>' : '') +
          '<button type="button" class="primary" id="fb-gh">Continue on GitHub</button>' +
        '</div>' +
      '</form></dialog>';

    var dlg = sh.querySelector('dialog'), fab = sh.querySelector('.fab');
    var text = sh.getElementById('fb-text'), hint = sh.getElementById('fb-hint');
    fab.addEventListener('click', function () {
      sh.getElementById('fb-page').textContent = document.title + ' (' + pageUrl() + ')';
      hint.hidden = true;
      dlg.showModal();
      text.focus();
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    text.addEventListener('input', function () { if (text.value.trim()) hint.hidden = true; });
    function ready() { if (text.value.trim()) return true; hint.hidden = false; text.focus(); return false; }
    function body() { return text.value + '\n\nPage: ' + pageUrl(); }
    sh.getElementById('fb-gh').addEventListener('click', function () {
      if (!ready()) return;
      var q = new URLSearchParams({ template: 'feedback.yml' });
      q.set(root.getAttribute('data-feedback-field') || 'feedback', body());
      window.open(ORG + feedbackRepo() + '/issues/new?' + q.toString(), '_blank', 'noopener');
      dlg.close();
    });
    if (email) sh.getElementById('fb-mail').addEventListener('click', function () {
      if (!ready()) return;
      location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('Feedback: ' + document.title) + '&body=' + encodeURIComponent(body());
      dlg.close();
    });
    document.body.appendChild(host);
  }

  /* The same footer on every page of a deliverable: <footer class="spii-footer" data-spii-footer></footer>.
     The deliverable comes from data-accent on <html> (1a … 3b); the text is the same everywhere, with that
     deliverable's name and tracker. What the element holds is kept as a fallback without this script. */
  API.footerHtml = function (id) {
    var d = API.deliverable(id || root.getAttribute('data-accent') || '');
    var tracker = ORG + (d ? d.repo : 'spii-overview') + '/issues';
    return '<p>' + (d ? 'This page belongs to SPII deliverable ' + esc(d.id.toUpperCase()) + ', ' + esc(d.title) + '. ' : 'This page belongs to SPII. ') +
      'Anyone can give feedback: propose a correction, flag a gap or suggest an addition, with the Feedback button or in <a href="' + tracker + '">its issue tracker</a>. ' +
      'A curator reviews every issue and records the outcome, as described in the <a href="https://surf-ori.github.io/spii-overview/#way-of-working">way of working</a>.</p>' +
      '<p>Part of the <a href="https://surf-ori.github.io/spii-overview/">SPII overview</a>. AI-assisted: parts of the SPII sites were drafted with AI (Claude).</p>';
  };
  function buildFooters() {
    var els = document.querySelectorAll('[data-spii-footer]');
    for (var i = 0; i < els.length; i++) els[i].innerHTML = API.footerHtml(els[i].getAttribute('data-spii-footer'));
  }

  /* Contents: a floating button (bottom left, as in the Principles Alignment Self-Assessment Tool) that opens a
     drawer with the page's headings; the heading in view is marked. SPII.toc({ root, levels, filter }) builds or rebuilds
     it (root: an element or selector, default <main>; levels: "h2,h3", a third level is indented further; filter(h): keep h?). A page whose content is static can put
     data-spii-toc on its root instead (its value: the levels). Headings without an id get one. */
  var tocState = null;
  API.toc = function (opts) {
    opts = opts || {};
    var rootEl = typeof opts.root === 'string' ? document.querySelector(opts.root) : (opts.root || document.querySelector('main') || document.body);
    if (!rootEl || root.hasAttribute('data-embed')) return null;
    var levels = opts.levels || 'h2,h3', tags = levels.split(',').map(function (x) { return x.trim().toUpperCase(); }), top = tags[0];
    var hs = Array.prototype.filter.call(rootEl.querySelectorAll(levels), function (h) { return h.textContent.trim() && !h.closest('[data-toc-skip]') && (!opts.filter || opts.filter(h)); });
    if (hs.length < 2) return null;
    var used = {};
    hs.forEach(function (h) {
      if (!h.id) { var b = h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'section', id = b, n = 2; while (document.getElementById(id) || used[id]) id = b + '-' + n++; h.id = id; }
      used[h.id] = 1;
    });
    if (!tocState) {
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'spii-toc-btn'; btn.setAttribute('aria-controls', 'spii-toc'); btn.setAttribute('aria-expanded', 'false');
      btn.innerHTML = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M3 5h14M3 10h10M3 15h12"/></svg><span>Contents</span>';
      var aside = document.createElement('aside'); aside.className = 'spii-toc'; aside.id = 'spii-toc'; aside.setAttribute('aria-label', 'Contents');
      aside.innerHTML = '<header><h2>Contents</h2><button type="button" class="spii-toc-close" aria-label="Close contents"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></header><nav><ol class="spii-toc-list"></ol></nav>';
      document.body.appendChild(btn); document.body.appendChild(aside);
      var setOpen = function (on) { root.classList.toggle('spii-toc-open', on); btn.setAttribute('aria-expanded', String(on)); if (on) spy(); };
      btn.addEventListener('click', function () { setOpen(!root.classList.contains('spii-toc-open')); });
      aside.querySelector('.spii-toc-close').addEventListener('click', function () { setOpen(false); btn.focus(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('spii-toc-open')) setOpen(false); });
      aside.addEventListener('click', function (e) {
        var a = e.target.closest('a[href^="#"]'); if (!a) return;
        var t = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); if (!t) return;
        e.preventDefault(); var bar = document.querySelector('.spii-topbar'), off = (bar ? bar.getBoundingClientRect().bottom : 0) + 12; window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - off, behavior: 'smooth' }); history.replaceState(null, '', a.getAttribute('href'));
        if (window.innerWidth < 1200) setOpen(false);
      });
      var ticking = false;
      var spy = function () {
        ticking = false; if (!tocState) return;
        var cur = tocState.hs[0], line = (parseFloat(getComputedStyle(root).getPropertyValue('--topbar-h')) || 3.25) * 16 + 40;
        tocState.hs.forEach(function (h) { if (h.getBoundingClientRect().top <= line) cur = h; });
        aside.querySelectorAll('a').forEach(function (a) { a.setAttribute('aria-current', String(a.getAttribute('href') === '#' + cur.id)); });
      };
      window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
      tocState = { btn: btn, aside: aside, spy: spy };
    }
    tocState.hs = hs;
    var h = '', open = false;
    hs.forEach(function (x) {
      var link = '<a href="#' + esc(x.id) + '" class="d' + (tags.indexOf(x.tagName) + 1) + '">' + esc(x.textContent.replace(/\s+/g, ' ').trim()) + '</a>';
      if (x.tagName === top) { h += (open ? '</ol></li>' : '') + '<li>' + link + '<ol>'; open = true; }
      else h += open ? '<li>' + link + '</li>' : '<li>' + link + '<ol></ol></li>';
    });
    if (open) h += '</ol></li>';
    tocState.aside.querySelector('.spii-toc-list').innerHTML = h;
    tocState.btn.hidden = false; tocState.spy();
    return tocState;
  };

  function favicon() {
    if (document.querySelector('link[rel~="icon"]')) return;
    var l = document.createElement('link');
    l.rel = 'icon'; l.type = 'image/svg+xml'; l.href = API.assets.favicon;
    document.head.appendChild(l);
  }

  function start() {
    favicon();
    if (OPT.topbar !== 'off') build();
    if (!root.hasAttribute('data-embed') && OPT.feedback !== 'off') buildFeedback();
    buildFooters();
    var tocRoot = document.querySelector('[data-spii-toc]');
    if (tocRoot) API.toc({ root: tocRoot, levels: tocRoot.getAttribute('data-spii-toc') || 'h2,h3' });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
