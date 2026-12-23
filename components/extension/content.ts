// Words for /extension and /es/extension. Numbers come from the bundled data file (see ExtensionPage), never typed here.
export interface ExtensionWords {
  title: string;
  description: string;
  h1: string;
  intro: string;
  download: string;
  downloadHint: string;
  seeHeading: string;
  shot1Alt: string;
  shot1Caption: string;
  shot2Alt: string;
  shot2Caption: string;
  installHeading: string;
  steps: readonly string[];
  notStore: string;
  privacyHeading: string;
  privacy: readonly string[];
  limitsHeading: string;
  limits: readonly string[];
  dataLine: (date: string, groups: string, dollars: string) => string;
}

export const EXT_EN: ExtensionWords = {
  title: "Owed for Chrome",
  description: "A free Chrome extension that shows when the State of California is holding money for a nonprofit, on the pages treasurers already read.",
  h1: "Owed for Chrome",
  intro:
    "Treasurers look up their group on ProPublica and on the State Controller's search. This small extension adds Owed to those pages. If the State is holding money for the group, you see how much, who sent it to the State, and a button to make your claim kit.",
  download: "Download the extension (zip)",
  downloadHint: "Made for Chrome. It is not in the Chrome Web Store yet, so you load it unpacked. That takes about 2 minutes: the steps are below.",
  seeHeading: "What you see",
  shot1Alt: "A ProPublica Nonprofit Explorer page for a California group with an Owed card under the group's name saying $825.70 is waiting at the State Controller, and a Make my claim kit button.",
  shot1Caption: "On a ProPublica group page: the amount, who sent it to the State, the file date, and the claim kit button.",
  shot2Alt: "A State Controller search results table where one row has an Owed note beside it: the amount waiting, a warning that a finder may charge at most 10 percent, and a link to claim for free.",
  shot2Caption: "In search results: rows Owed matched get a note with the 10% finder-fee warning and the free-claim link. Other rows are left alone.",
  installHeading: "Put it in Chrome (about 2 minutes)",
  steps: [
    "Download the zip above and open it. You get a folder called owed-extension.",
    "In Chrome, go to chrome://extensions and turn on Developer mode (top right).",
    "Press Load unpacked and pick the owed-extension folder.",
    "Open any group on ProPublica's Nonprofit Explorer. The Owed card appears under the group's name.",
  ],
  notStore: "It is not in the Chrome Web Store yet, so Chrome shows it as an unpacked extension. That is normal for a student project.",
  privacyHeading: "What it does with your data",
  privacy: [
    "Nothing leaves your computer. It makes no network calls, uses no storage and has no tracking.",
    "It needs no account and no key. It runs only on four sites: ProPublica Nonprofit Explorer group pages, the Registry of Charitable Trusts, and the State Controller's claim search (claimit.ca.gov and ucpi.sco.ca.gov). Chrome will say it can read those sites; it reads nothing else.",
    "The list it checks is inside the extension. That is why it can only be as fresh as the file date below.",
  ],
  limitsHeading: "Honest limits",
  limits: [
    "It shows Confirmed matches only, the same ones Owed counts. A group Owed marked Likely shows as no match here.",
    "On search results it matches by property ID, or by an exact group name in the same city. A name match shows the group's total, not one property's amount. If two groups share a name, it says so and sends you to Owed. It never guesses.",
    "The State Controller's search sits behind a bot check, so I could not save a real results page to test on. The result-row note is tested on a made-up table that works like one; the ProPublica card is tested on saved real pages.",
    "No match found is not a promise there is no money. Search the State Controller's site yourself. It is free.",
  ],
  dataLine: (date, groups, dollars) => `Data inside this version: State Controller file of ${date}, ${groups} groups, ${dollars} confirmed.`,
};

export const EXT_ES: ExtensionWords = {
  title: "Owed para Chrome",
  description: "Una extensión gratuita de Chrome que muestra cuándo el Estado de California tiene dinero de una organización sin fines de lucro, en las páginas que los tesoreros ya leen.",
  h1: "Owed para Chrome",
  intro:
    "Los tesoreros buscan a su grupo en ProPublica y en la búsqueda del Contralor del Estado. Esta extensión pequeña agrega Owed a esas páginas. Si el Estado tiene dinero del grupo, usted ve cuánto, quién lo envió al Estado y un botón para preparar su kit de reclamo.",
  download: "Descargar la extensión (zip)",
  downloadHint: "Hecha para Chrome. Todavía no está en la Chrome Web Store, así que se carga sin empaquetar. Toma unos 2 minutos: los pasos están abajo.",
  seeHeading: "Lo que verá",
  shot1Alt: "Una página de ProPublica Nonprofit Explorer de un grupo de California con una tarjeta de Owed debajo del nombre que dice que hay $825.70 esperando en el Contralor del Estado, y un botón para preparar el kit de reclamo.",
  shot1Caption: "En la página de un grupo en ProPublica: el monto, quién lo envió al Estado, la fecha del archivo y el botón del kit de reclamo.",
  shot2Alt: "Una tabla de resultados de la búsqueda del Contralor del Estado donde una fila tiene una nota de Owed: el monto, una advertencia de que un gestor que recupera el dinero por usted puede cobrar como máximo 10 por ciento y un enlace para reclamar gratis.",
  shot2Caption: "En los resultados: las filas que Owed encontró reciben una nota con la advertencia del 10% y el enlace para reclamar gratis. Las demás filas no se tocan.",
  installHeading: "Instalarla en Chrome (unos 2 minutos)",
  steps: [
    "Descargue el zip de arriba y ábralo. Obtendrá una carpeta llamada owed-extension.",
    "En Chrome, vaya a chrome://extensions y active el Modo de desarrollador (arriba a la derecha).",
    "Pulse «Cargar descomprimida» (o «Cargar extensión sin empaquetar», según su versión de Chrome) y elija la carpeta owed-extension.",
    "Abra cualquier grupo en Nonprofit Explorer de ProPublica. La tarjeta de Owed aparece debajo del nombre del grupo.",
  ],
  notStore: "Todavía no está en la Chrome Web Store, por eso Chrome la muestra como extensión sin empaquetar. Es normal en un proyecto estudiantil.",
  privacyHeading: "Qué hace con sus datos",
  privacy: [
    "Nada sale de su computadora. No hace llamadas de red, no guarda nada y no rastrea.",
    "No pide cuenta ni contraseña. Solo funciona en cuatro sitios: las páginas de grupos de ProPublica Nonprofit Explorer, el registro estatal de organizaciones benéficas (Registry of Charitable Trusts) y la búsqueda de reclamos del Contralor del Estado (claimit.ca.gov y ucpi.sco.ca.gov). Chrome avisará que puede leer esos sitios; no lee nada más.",
    "La lista que revisa está dentro de la extensión. Por eso solo es tan reciente como la fecha del archivo de abajo.",
  ],
  limitsHeading: "Límites, con honestidad",
  limits: [
    "Solo muestra coincidencias Confirmadas, las mismas que cuenta Owed. Un grupo que Owed marcó como Probable aquí aparece sin coincidencia.",
    "En los resultados busca por el ID de propiedad, o por el nombre exacto del grupo en la misma ciudad. Con solo el nombre muestra el total del grupo, no el monto de una propiedad. Si dos grupos tienen el mismo nombre, lo dice y lo envía a Owed. Nunca adivina.",
    "La búsqueda del Contralor del Estado tiene una verificación contra robots, así que no pude guardar una página real de resultados para probar. La nota en las filas se probó con una tabla inventada que funciona como una; la tarjeta de ProPublica se probó con páginas reales guardadas.",
    "Sin coincidencia no significa que no haya dinero. Busque usted mismo en el sitio del Contralor. Es gratis.",
  ],
  dataLine: (date, groups, dollars) => `Datos en esta versión: archivo del Contralor del ${date}, ${groups} grupos, ${dollars} confirmados.`,
};
