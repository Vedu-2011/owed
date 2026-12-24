// Owed extension: draws the card (ProPublica group pages) and the badges (Registry and State Controller result rows).
// Reads only the page it is on and the data bundled in data.js. No network calls, no storage, no tracking.
(function () {
  "use strict";
  var M = globalThis.OwedMatch;
  var DATA = globalThis.OWED_DATA;
  if (!M || !DATA) return;

  var INDEX = M.buildIndex(DATA);
  var LANG = (navigator.language || "en").toLowerCase().indexOf("es") === 0 ? "es" : "en";
  var T = M.TEXT[LANG];
  var HOST = location.hostname;
  var MARK = "data-owed";

  var STYLE = [
    ":host{all:initial;display:block;font:16px/1.45 'Public Sans',system-ui,sans-serif;color:#1C2420}",
    ".card{background:#FBF8F2;border-radius:14px;padding:18px 20px;margin:16px 0;box-shadow:0 2px 14px rgba(28,36,32,.14);max-width:640px}",
    ".card.none{background:#ECEAE4}",
    ".brand{font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#0E5A3A}",
    "h2{font:600 22px/1.25 Georgia,serif;margin:6px 0 8px;color:#1C2420}",
    "p{margin:6px 0;color:#1C2420}",
    ".quiet{color:#55605A;font-size:14px}",
    ".row{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}",
    "a.btn{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;background:#0E5A3A;color:#fff;font-weight:600;text-decoration:none}",
    "a.btn.alt{background:#DDEFE4;color:#0B4A30}",
    "a.btn:hover{background:#0A4A30;color:#fff}",
    "a.btn.alt:hover{background:#cfe6d8;color:#0B4A30}",
    "a:focus-visible{outline:3px solid #B45309;outline-offset:2px}",
    ".warn{background:#FBEFD3;color:#6B4200;border-radius:10px;padding:8px 12px;margin-top:8px;font-size:14px}",
    ".safe{margin-top:12px;font-size:13px;color:#55605A}",
  ].join("");

  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
    if (text) n.textContent = text;
    return n;
  }

  function link(href, label, cls) {
    return el("a", { href: href, target: "_blank", rel: "noopener noreferrer", "class": "btn " + (cls || "") }, label);
  }

  function shadowHost(testId) {
    var host = el("div", { "data-testid": testId, "data-owed": "card" });
    var root = host.attachShadow({ mode: "open" });
    root.appendChild(el("style", {}, STYLE));
    return { host: host, root: root };
  }

  function buildCard(result, ein) {
    var s = shadowHost("owed-card");
    var card = el("section", { "class": "card" + (result.kind === "match" ? "" : " none"), "aria-label": "Owed" });
    card.appendChild(el("div", { "class": "brand" }, T.brand));
    var fileDate = M.longDate(DATA.fileDate, LANG);
    if (result.kind === "match" && result.group.x) {
      // My own accuracy check did not agree with this match: one warning, no claim kit, no "waiting for this group".
      var d = T.doubt[result.group.x];
      card.appendChild(el("h2", {}, d.title));
      card.appendChild(el("p", {}, d.body));
      var row0 = el("div", { "class": "row" });
      row0.appendChild(link(M.CLAIM_FREE, T.search, "alt"));
      row0.appendChild(link(M.groupUrl(LANG, ein), T.openDoubt, "alt"));
      card.appendChild(row0);
    } else if (result.kind === "match") {
      var g = result.group;
      card.appendChild(el("h2", {}, T.headline(M.money(g.d, LANG))));
      card.appendChild(el("p", {}, T.facts(g.p, g)));
      card.appendChild(el("p", { "class": "quiet" }, T.asOf(fileDate, { reported: g.r ? M.longDate(g.r, LANG) : "" })));
      var row = el("div", { "class": "row" });
      row.appendChild(link(M.kitUrl(LANG, ein), T.kit));
      row.appendChild(link(M.groupUrl(LANG, ein), T.open, "alt"));
      card.appendChild(row);
    } else {
      card.appendChild(el("h2", {}, T.noneTitle));
      card.appendChild(el("p", {}, T.noneBody(fileDate)));
      var row2 = el("div", { "class": "row" });
      row2.appendChild(link(M.CLAIM_FREE, T.search, "alt"));
      card.appendChild(row2);
    }
    card.appendChild(el("p", { "class": "safe" }, T.safety));
    s.root.appendChild(card);
    return s.host;
  }

  /** ProPublica Nonprofit Explorer group page: /nonprofits/organizations/<EIN>. */
  function runPropublica() {
    if (document.querySelector("[" + MARK + "='card']")) return;
    var h1 = document.querySelector("h1");
    if (!h1) return;
    var meta = document.querySelector(".basic-org-metadata");
    var metaText = meta ? meta.textContent : "";
    var einFromPath = M.propublicaEin(location.pathname, metaText);
    if (!einFromPath) return;
    var m = [einFromPath, einFromPath];
    // meta sits in a flex row with the Subscribe button: put the card below that whole row, not inside it.
    var anchor = meta && meta.parentElement ? meta.parentElement : h1;
    var result = M.lookupEin(INDEX, m[1]);
    var outsideCA = result.kind === "none" && metaText && !/,\s*CA\b/.test(metaText);
    var node;
    if (outsideCA) {
      var s = shadowHost("owed-card");
      var card = el("section", { "class": "card none", "aria-label": "Owed" });
      card.appendChild(el("div", { "class": "brand" }, T.brand));
      card.appendChild(el("h2", {}, T.noneTitle));
      card.appendChild(el("p", {}, T.notCA));
      card.appendChild(el("p", { "class": "safe" }, T.safety));
      s.root.appendChild(card);
      node = s.host;
    } else {
      node = buildCard(result, m[1]);
    }
    anchor.insertAdjacentElement("afterend", node);
  }

  function badge(result, isSco) {
    var s = shadowHost("owed-badge");
    s.host.setAttribute(MARK, "badge");
    var doubt = result.kind === "match" && result.group.x ? T.doubt[result.group.x] : null;
    var isOne = result.kind === "match" && result.via === "property" && result.amount !== undefined;
    var box = el("div", { "role": "group", "aria-label": "Owed", "class": "card", "style": "margin:6px 0;padding:10px 14px;box-shadow:0 1px 8px rgba(28,36,32,.12)" });
    box.appendChild(el("div", { "class": "brand" }, doubt ? T.brand : result.kind === "match" ? T.badge(M.money(isOne ? result.amount : result.group.d, LANG)) : T.several));
    if (doubt) {
      box.appendChild(el("div", { "class": "warn" }, doubt.title + " " + doubt.body));
      var row1 = el("div", { "class": "row", "style": "margin-top:6px" });
      row1.appendChild(link(M.groupUrl(LANG, result.ein), T.openDoubt, "alt"));
      box.appendChild(row1);
    } else if (result.kind === "match") {
      // The big number is that one property's own amount when the row's property ID matched; every other path shows the group total, and says so.
      var head = isOne ? T.propertyOne + " " + M.money(result.amount, LANG) + ". " + T.groupTotal + " " + M.money(result.group.d, LANG) + ". " : T.groupTotal + " ";
      box.appendChild(el("p", { "class": "quiet" }, head + T.facts(result.group.p, result.group)));
      var row = el("div", { "class": "row", "style": "margin-top:6px" });
      row.appendChild(link(M.kitUrl(LANG, result.ein), T.kit));
      if (isSco) row.appendChild(link(M.CLAIM_FREE, T.free, "alt"));
      box.appendChild(row);
    }
    if (isSco) box.appendChild(el("div", { "class": "warn" }, T.fee));
    box.appendChild(el("p", { "class": "safe" }, T.safety));
    s.root.appendChild(box);
    return s.host;
  }

  var ROW_SELECTOR = "tr, [role='row'], li, article, mat-card, .result, .search-result";

  /** Result rows on the Registry of Charitable Trusts and State Controller pages. Text-based on purpose: no fragile class names. */
  function runRows(isSco) {
    var rows = document.querySelectorAll(ROW_SELECTOR);
    Array.prototype.forEach.call(rows, function (row) {
      if (row.hasAttribute(MARK) || row.querySelector("[" + MARK + "]")) return;
      if (row.querySelector(ROW_SELECTOR)) return; // only the innermost row
      var text = row.textContent || "";
      if (text.length > 1200) return;
      var cells = Array.prototype.map.call(row.children, function (c) { return c.textContent.trim(); }).filter(Boolean);
      // textContent glues cells together ("Acme Inc" + "123456789"); join the cells with a space so IDs keep their edges.
      var result = M.lookupRow(INDEX, cells, cells.length > 1 ? cells.join(" ") : text);
      if (result.kind === "none") return;
      row.setAttribute(MARK, "row");
      if (row.tagName === "TR") {
        // A table row cannot hold a loose block: put the badge in its own full-width row right below.
        var extra = document.createElement("tr");
        extra.setAttribute(MARK, "row");
        var cell = document.createElement("td");
        cell.setAttribute("colspan", String(Math.max(1, row.children.length)));
        cell.appendChild(badge(result, isSco));
        extra.appendChild(cell);
        row.insertAdjacentElement("afterend", extra);
      } else {
        row.appendChild(badge(result, isSco));
      }
    });
  }

  function run() {
    if (HOST === "projects.propublica.org") return runPropublica();
    var isSco = HOST === "claimit.ca.gov" || HOST === "ucpi.sco.ca.gov";
    runRows(isSco);
  }

  var timer = 0;
  function later() { clearTimeout(timer); timer = setTimeout(run, 250); }
  run();
  new MutationObserver(function (list) {
    for (var i = 0; i < list.length; i++) {
      var t = list[i].target;
      if (!(t.nodeType === 1 && t.hasAttribute && t.hasAttribute("data-owed"))) { later(); return; }
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
