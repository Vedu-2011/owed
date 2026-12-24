// Owed extension: pure matching and wording. No DOM, no network. Loaded after data.js; also required by the vitest tests.
(function (root) {
  "use strict";

  var SITE = "https://owed-ashen.vercel.app";
  var CLAIM_FREE = "https://claimit.ca.gov/";
  var DROP_WORDS = { INC: 1, INCORPORATED: 1, THE: 1, CORP: 1, CORPORATION: 1 };

  /** "Electronic Frontier Foundation, Inc." -> "ELECTRONIC FRONTIER FOUNDATION" (words that never tell groups apart are dropped). */
  function normalizeName(raw) {
    if (!raw) return "";
    var words = String(raw).toUpperCase().replace(/&/g, " AND ").replace(/[^A-Z0-9]+/g, " ").trim().split(" ");
    return words.filter(function (w) { return w && !DROP_WORDS[w]; }).join(" ");
  }

  /** Build lookup tables once: name key -> list of EINs. Names two groups share are kept as lists (never guessed). */
  function buildIndex(data) {
    var byName = {};
    var byProperty = {};
    Object.keys(data.groups).forEach(function (ein) {
      var g = data.groups[ein];
      [g.n, g.a].forEach(function (nm) {
        var key = normalizeName(nm);
        if (!key) return;
        byName[key] = byName[key] || [];
        if (byName[key].indexOf(ein) < 0) byName[key].push(ein);
      });
      g.ids.forEach(function (id) { byProperty[id] = ein; });
    });
    return { data: data, byName: byName, byProperty: byProperty };
  }

  /** Nine digits from "04-3091431", "043091431" or a ProPublica path. Returns "" if there is none. */
  function parseEin(text) {
    var m = /(?:^|[^0-9])(\d{2})-?(\d{7})(?![0-9])/.exec(String(text || ""));
    return m ? m[1] + m[2] : "";
  }

  /** Result for one group page (an EIN is known). */
  function lookupEin(index, ein) {
    var g = index.data.groups[ein];
    return g ? { kind: "match", ein: ein, group: g } : { kind: "none", ein: ein };
  }

  /** Does this table cell hold exactly the city (a trailing state or zip is allowed, nothing else)? */
  function cellIsCity(cell, city) {
    var c = normalizeName(cell).replace(/(?: CA| CALIFORNIA)?(?: \d{5}(?: \d{4})?)?$/, "");
    return c === city || normalizeName(cell) === city;
  }

  /** The ProPublica group page EIN. The path can lose a leading zero (/43091431), so a short path uses the printed EIN, else is left-padded. */
  function propublicaEin(pathname, metaText) {
    var m = /\/nonprofits\/organizations\/(\d{1,9})(?:\/|$)/.exec(String(pathname || ""));
    if (!m) return "";
    if (m[1].length === 9) return m[1];
    var padded = ("000000000" + m[1]).slice(-9);
    var printed = parseEin(metaText);
    return printed && Number(printed) === Number(m[1]) ? printed : padded;
  }

  /**
   * Result for a row (State Controller or Registry results). nameCells = the row's cells, one string each.
   * A property ID found in a cell is the strongest proof; an EIN is next. A name that equals one group's IRS name counts
   * only when a separate city cell equals that group's city. A name two groups share is reported as "several", never guessed.
   */
  function lookupRow(index, nameCells, rowText) {
    var cells = nameCells || [];
    var haystacks = cells.concat([String(rowText || "")]);
    for (var h = 0; h < haystacks.length; h++) {
      var ids = haystacks[h].match(/\b\d{9,10}\b/g) || [];
      for (var i = 0; i < ids.length; i++) {
        var ein = index.byProperty[ids[i]];
        if (!ein) continue;
        var g0 = index.data.groups[ein];
        var at = g0.ids.indexOf(ids[i]);
        var res = { kind: "match", via: "property", ein: ein, group: g0, propertyId: ids[i] };
        if (g0.v && g0.v[at] !== undefined) res.amount = g0.v[at];
        return res;
      }
    }
    for (var k = 0; k < haystacks.length; k++) {
      var einInRow = parseEin(haystacks[k]);
      if (einInRow && index.data.groups[einInRow]) return { kind: "match", via: "ein", ein: einInRow, group: index.data.groups[einInRow] };
    }
    for (var j = 0; j < cells.length; j++) {
      var hits = index.byName[normalizeName(cells[j])];
      if (!hits) continue;
      if (hits.length > 1) return { kind: "several", count: hits.length, eins: hits };
      // One group has this name, but two groups can share a name across the state: a separate cell must equal the group's city.
      var city = normalizeName(index.data.groups[hits[0]].c);
      if (!city) continue;
      var cityOk = cells.some(function (cell, at2) { return at2 !== j && cellIsCity(cell, city); });
      if (!cityOk) continue;
      return { kind: "match", via: "name", ein: hits[0], group: index.data.groups[hits[0]] };
    }
    return { kind: "none" };
  }

  function money(n, lang) {
    return new Intl.NumberFormat(lang === "es" ? "es-US" : "en-US", { style: "currency", currency: "USD", minimumFractionDigits: n % 1 === 0 ? 0 : 2 }).format(n);
  }

  function longDate(iso, lang) {
    var d = new Date(iso + "T12:00:00Z");
    return new Intl.DateTimeFormat(lang === "es" ? "es-US" : "en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(d);
  }

  function kitUrl(lang, ein) {
    return SITE + (lang === "es" ? "/es" : "") + "/check/packet?org=" + encodeURIComponent(ein);
  }

  function groupUrl(lang, ein) {
    return SITE + (lang === "es" ? "/es" : "") + "/org/" + encodeURIComponent(ein);
  }

  var TEXT = {
    en: {
      headline: function (amt) { return amt + " is waiting for this group at the State Controller"; },
      facts: function (p, g, data) {
        var props = p + (p === 1 ? " property" : " properties");
        var holders = g.h.join(", ") + (g.hm ? ", and " + g.hm + " more" : "");
        return props + " sent to the State by " + holders + ".";
      },
      asOf: function (d, data) { return "From the State Controller's file of " + d + (data.reported ? "; oldest report " + data.reported : "") + "."; },
      kit: "Make my claim kit",
      open: "See the proof on Owed",
      noneTitle: "No match found",
      noneBody: function (d) { return "Owed found no confirmed unclaimed property for this group in the State Controller's file of " + d + ". That is not a promise there is none: search the State Controller's site yourself. It is free."; },
      notCA: "Owed only looks at California groups, so there is nothing to show for this one.",
      search: "Search the State Controller (free)",
      safety: "Owed is not the State. Claiming is free. Never pay anyone to claim.",
      badge: function (amt) { return "Owed: " + amt + " waiting"; },
      several: "Owed: more than one group has this name. Check the EIN on Owed before you claim.",
      fee: "A finder may charge at most 10% in California, and claiming yourself is free. Never pay up front.",
      free: "Claim for free at the State Controller",
      doubt: {
        wrong: { title: "My own accuracy check found this match wrong.", body: "The money looks like it belongs to a different group. Check with the State before you claim it." },
        unsure: { title: "My own accuracy check could not confirm this match.", body: "The money may belong to a different group. Check with the State before you claim it." },
      },
      openDoubt: "See the State's record on Owed",
      brand: "Owed",
      groupTotal: "Total for this group across all its properties:",
      propertyOne: "This one property:",
    },
    es: {
      headline: function (amt) { return "El Contralor del Estado tiene " + amt + " esperando a este grupo"; },
      facts: function (p, g) {
        var props = p + (p === 1 ? " propiedad" : " propiedades");
        var holders = g.h.join(", ") + (g.hm ? " y " + g.hm + " más" : "");
        return props + (p === 1 ? " enviada" : " enviadas") + " al Estado por " + holders + ".";
      },
      asOf: function (d, data) { return "Del archivo del Contralor del " + d + (data.reported ? "; reporte más antiguo " + data.reported : "") + "."; },
      kit: "Preparar mi kit de reclamo",
      open: "Ver la prueba en Owed",
      noneTitle: "No se encontró coincidencia",
      noneBody: function (d) { return "Owed no encontró propiedad no reclamada confirmada para este grupo en el archivo del Contralor del " + d + ". Eso no significa que no haya: busque usted mismo en el sitio del Contralor. Es gratis."; },
      notCA: "Owed solo revisa grupos de California, así que no hay nada que mostrar para este.",
      search: "Buscar en el Contralor (gratis)",
      safety: "Owed no es el Estado. Reclamar es gratis. Nunca le pague a nadie para reclamar.",
      badge: function (amt) { return "Owed: " + amt + " esperando"; },
      several: "Owed: más de un grupo tiene este nombre. Revise el EIN en Owed antes de reclamar.",
      fee: "En California un gestor que recupera el dinero por usted puede cobrar como máximo el 10%, y reclamar usted mismo es gratis. Nunca pague por adelantado.",
      free: "Reclame gratis en el Contralor del Estado",
      doubt: {
        wrong: { title: "Mi propia revisión encontró que esta coincidencia está equivocada.", body: "El dinero parece ser de otro grupo. Pregunte al Estado antes de reclamarlo." },
        unsure: { title: "Mi propia revisión no pudo comprobar esta coincidencia.", body: "El dinero podría ser de otro grupo. Pregunte al Estado antes de reclamarlo." },
      },
      openDoubt: "Ver el registro del Estado en Owed",
      brand: "Owed",
      groupTotal: "Total del grupo en todas sus propiedades:",
      propertyOne: "Solo esta propiedad:",
    },
  };

  var api = { SITE: SITE, CLAIM_FREE: CLAIM_FREE, TEXT: TEXT, normalizeName: normalizeName, buildIndex: buildIndex, parseEin: parseEin, lookupEin: lookupEin, propublicaEin: propublicaEin, lookupRow: lookupRow, money: money, longDate: longDate, kitUrl: kitUrl, groupUrl: groupUrl };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.OwedMatch = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
