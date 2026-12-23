// /explore words, English and Spanish. Plain, 6th-grade wording. Numbers never go in these strings: code fills them in.
import type { SortKey, ViewId } from "./model";

export type Lang = "en" | "es";

export interface ViewText {
  /** Short name on the picker. */
  tab: string;
  title: string;
  /** What each row is, in one sentence. */
  about: string;
  /** A "careful" line about reading this view. */
  care: string;
}

export interface ExploreStrings {
  title: string;
  description: string;
  kicker: string;
  h1: string;
  intro: string;
  switchLink: { href: string; label: string };
  base: string;
  pickTitle: string;
  views: Record<ViewId, ViewText>;
  columns: Record<SortKey, string>;
  /** Column title for the measure column, per unit. */
  measureCol: { per1000: string; percent: string };
  sortBy: (col: string) => string;
  sortedNow: (col: string, dir: "asc" | "desc") => string;
  tableCaption: (view: string, rows: string) => string;
  chartTitle: string;
  chartAbout: { per1000: string; percent: string; dollars: string };
  chartTable: string;
  swipeHint: string;
  rangeWord: string;
  rangeNote: { per1000: string; percent: (resamples: string) => string };
  chartFirst: (n: number) => string;
  per1000Unit: string;
  hiddenCell: string;
  hiddenLeftOut: (n: number) => string;
  oneProperty: (percent: string, dollars: string) => string;
  csvButton: string;
  csvNote: string;
  asOf: (fileDate: string) => string;
  missing: string;
  rowsWord: (n: number) => string;
  safetyLine: string;
  learningLine: string;
  /** Spanish labels for the left-behind rows (the file's labels are English). */
  labelFor: (view: ViewId, id: string, fallback: string) => string;
  holderKind: (id: string, fallback: string) => string;
  typesEnglishNote: string;
}

const SIZE_ES: Record<string, string> = {
  "0": "0: $0", "1": "1: $1 a $9,999", "2": "2: $10,000 a $24,999", "3": "3: $25,000 a $99,999", "4": "4: $100,000 a $499,999",
  "5": "5: $500,000 a $999,999", "6": "6: $1 millón a $4.99 millones", "7": "7: $5 millones a $9.99 millones",
  "8": "8: $10 millones a $49.99 millones", "9": "9: $50 millones o más",
};
const AGE_ES: Record<string, string> = {
  pre1950: "Exentas desde antes de 1950", "1950s": "Años 1950, o sin fecha usable", "1960s": "Años 1960", "1970s": "Años 1970", "1980s": "Años 1980",
  "1990s": "Años 1990", "2000s": "Años 2000", "2010s": "Años 2010", "2020s": "2020 a 2026",
};
const FIELD_ES: Record<string, string> = {
  A: "Artes, cultura, humanidades (A)", B: "Educación (B)", CD: "Medio ambiente y animales (C, D)", E: "Atención médica (E)",
  FGH: "Salud mental, grupos de salud, investigación médica (F, G, H)", IJ: "Delito y justicia, empleo (I, J)",
  KLM: "Comida, vivienda, seguridad pública y desastres (K, L, M)", N: "Recreación y deportes (N)", OP: "Juventud y servicios humanos (O, P)",
  S: "Mejoras de la comunidad (S)", T: "Filantropía y donaciones (T)", X: "Relacionado con religión (X)",
  OTHER: "Otras letras (Q, R, U, V, W, Y, Z)", NONE: "Sin código NTEE en el archivo del IRS",
};
const HOLDER_KIND_EN: Record<string, string> = {
  bank: "Banks", insurance: "Insurance companies", health_plan: "Health plans", payments: "Payment companies",
  payroll_vendor: "Payroll and vendors", government: "Government offices", other: "Other",
};
const HOLDER_KIND_ES: Record<string, string> = {
  bank: "Bancos", insurance: "Compañías de seguros", health_plan: "Planes de salud", payments: "Compañías de pagos",
  payroll_vendor: "Nómina y proveedores", government: "Oficinas de gobierno", other: "Otros",
};

export const EXPLORE_EN: ExploreStrings = {
  title: "Explore the numbers | Owed",
  description: "Pick a view of Owed's published totals (group size, age, field, county, kind of money, kind of company), sort the table, and download it as a CSV.",
  kicker: "For learning",
  h1: "Explore the numbers",
  intro: "Pick a view. You get a table you can sort, a bar chart and a CSV to download. Every number here is a total for a group of organizations. No single group, person or company is listed.",
  switchLink: { href: "/es/explore", label: "Ver en español" },
  base: "/explore",
  pickTitle: "Pick a view",
  views: {
    size: {
      tab: "Size", title: "By how big the group is",
      about: "Each row is a band of yearly income from the IRS list of California nonprofits. The table shows how many groups are in the band and how many have Confirmed money waiting.",
      care: "Code 0 means $0 on the latest return. The IRS does not say what the code is for a group with no return, so code 0 mixes both.",
    },
    age: {
      tab: "Age", title: "By when the IRS ruled",
      about: "Each row is a ten-year stretch of when the IRS said the group is tax-exempt.",
      care: "This is the year of the IRS ruling, not the year the group started.",
    },
    field: {
      tab: "Field", title: "By what the group does",
      about: "Each row is a field, from the IRS's own code for the group's main activity.",
      care: "Many groups have no code, so one row is \"no code\".",
    },
    county: {
      tab: "County", title: "By county",
      about: "Each row is a California county: how many groups have Confirmed money there, and how much.",
      care: "These are counts and dollars only. There is no range, because nothing here is a guess from a sample.",
    },
    type: {
      tab: "Kind of money", title: "By kind of money",
      about: "Each row is a kind of property in the State's file, such as a check or an account. It shows how much of the Confirmed money is that kind.",
      care: "A few big payments can make one row look huge. Rows with one payment that is most of the row say so.",
    },
    holder: {
      tab: "Kind of company", title: "By kind of company that sent the money",
      about: "Each row is a kind of company (bank, insurance, health plan and so on) that sent the money to the State. No company names are shown here.",
      care: "The kind is a guess made from the company's name. \"Health plans\" also takes in hospitals, clinics and dental offices (any name with health, medical or dental). A company showing up here does not mean it did something wrong: the law makes companies send old money to the State.",
    },
  },
  columns: { label: "Group", base: "Groups on the IRS list", count: "Groups with Confirmed money", dollars: "Confirmed dollars", measure: "" },
  measureCol: { per1000: "Per 1,000 groups (95% range)", percent: "Share of all Confirmed dollars (95% range)" },
  sortBy: (col) => `Sort by ${col}`,
  sortedNow: (col, dir) => `Sorted by ${col}, ${dir === "asc" ? "smallest first" : "biggest first"}`,
  tableCaption: (view, rows) => `${view}: ${rows}. Use the column titles to sort.`,
  chartTitle: "Bar chart",
  chartAbout: {
    per1000: "Bars show how many groups out of every 1,000 have Confirmed money. The thin line is the 95% range.",
    percent: "Bars show the share of all Confirmed dollars. The thin line is the 95% range.",
    dollars: "Bars show Confirmed dollars.",
  },
  chartTable: "The table has the same numbers.",
  swipeHint: "On a phone, swipe the table sideways to see every column.",
  rangeWord: "to",
  rangeNote: {
    per1000: "The range is a 95% Wilson range. It shows how far the number could move by chance. A wide range means do not read much into small differences.",
    percent: (n) => `The range comes from counting again ${n} times with a different random set of groups each time. Money here comes in lumps, so ranges are wide. A wide range means do not read much into small differences.`,
  },
  chartFirst: (n) => `The chart shows the first ${n} rows of the table.`,
  per1000Unit: "per 1,000",
  hiddenCell: "Hidden: fewer than 5 groups",
  hiddenLeftOut: (n) => `${n} more ${n === 1 ? "kind is" : "kinds are"} left out because ${n === 1 ? "it has" : "each has"} fewer than 5 groups.`,
  oneProperty: (percent, dollars) => `One payment of ${dollars} is ${percent} of this row.`,
  csvButton: "Download this table as CSV",
  csvNote: "Opens in Excel, Numbers or Sheets. The columns are named in English so other tools can read them.",
  asOf: (d) => `State file dated ${d}.`,
  missing: "This view is not ready yet. Please try another one.",
  rowsWord: (n) => (n === 1 ? "1 row" : `${n} rows`),
  safetyLine: "Owed is not the State. Claiming is free on the State Controller's site. Never pay anyone to claim.",
  learningLine: "For learning and checking only. Not financial or legal advice.",
  labelFor: (_view, _id, fallback) => fallback,
  holderKind: (id, fallback) => HOLDER_KIND_EN[id] ?? fallback,
  typesEnglishNote: "",
};

export const EXPLORE_ES: ExploreStrings = {
  title: "Explore los números | Owed",
  description: "Elija una vista de los totales publicados de Owed (tamaño, antigüedad, área, condado, tipo de dinero, tipo de compañía), ordene la tabla y descárguela como CSV.",
  kicker: "Para aprender",
  h1: "Explore los números",
  intro: "Elija una vista. Verá una tabla que puede ordenar, una gráfica de barras y un CSV para descargar. Cada número aquí es un total de un grupo de organizaciones. No se nombra a ningún grupo, persona ni compañía.",
  switchLink: { href: "/explore", label: "View in English" },
  base: "/es/explore",
  pickTitle: "Elija una vista",
  views: {
    size: {
      tab: "Tamaño", title: "Por el tamaño del grupo",
      about: "Cada fila es un rango de ingresos anuales de la lista del IRS de organizaciones sin fines de lucro de California. La tabla muestra cuántos grupos hay en el rango y cuántos tienen dinero Confirmado esperando.",
      care: "El código 0 significa $0 en la última declaración. El IRS no dice qué significa el código para un grupo sin declaración, así que el código 0 mezcla los dos casos.",
    },
    age: {
      tab: "Antigüedad", title: "Por cuándo decidió el IRS",
      about: "Cada fila es un período de diez años en que el IRS dijo que el grupo está exento de impuestos.",
      care: "Es el año de la decisión del IRS, no el año en que el grupo empezó.",
    },
    field: {
      tab: "Área", title: "Por lo que hace el grupo",
      about: "Cada fila es un área, según el código del propio IRS para la actividad principal del grupo.",
      care: "Muchos grupos no tienen código, así que una fila es \"sin código\".",
    },
    county: {
      tab: "Condado", title: "Por condado",
      about: "Cada fila es un condado de California: cuántos grupos tienen dinero Confirmado allí y cuánto.",
      care: "Son solo conteos y dólares. No hay rango, porque nada aquí es una estimación a partir de una muestra.",
    },
    type: {
      tab: "Tipo de dinero", title: "Por tipo de dinero",
      about: "Cada fila es un tipo de propiedad en el archivo del Estado, como un cheque o una cuenta. Muestra cuánto del dinero Confirmado es de ese tipo.",
      care: "Unos pocos pagos grandes pueden hacer que una fila parezca enorme. Las filas donde un solo pago es la mayor parte lo dicen.",
    },
    holder: {
      tab: "Tipo de compañía", title: "Por tipo de compañía que mandó el dinero",
      about: "Cada fila es un tipo de compañía (banco, seguro, plan de salud y otros) que mandó el dinero al Estado. Aquí no se muestran nombres de compañías.",
      care: "El tipo es una suposición hecha con el nombre de la compañía. \"Planes de salud\" también incluye hospitales, clínicas y consultorios dentales (cualquier nombre con salud, médico o dental). Que una compañía aparezca aquí no quiere decir que hizo algo mal: la ley obliga a las compañías a mandar el dinero viejo al Estado.",
    },
  },
  columns: { label: "Grupo", base: "Grupos en la lista del IRS", count: "Grupos con dinero Confirmado", dollars: "Dólares Confirmados", measure: "" },
  measureCol: { per1000: "Por cada 1,000 grupos (rango de 95%)", percent: "Porcentaje del total de dólares Confirmados (rango de 95%)" },
  sortBy: (col) => `Ordenar por ${col}`,
  sortedNow: (col, dir) => `Ordenado por ${col}, ${dir === "asc" ? "de menor a mayor" : "de mayor a menor"}`,
  tableCaption: (view, rows) => `${view}: ${rows}. Use los títulos de las columnas para ordenar.`,
  chartTitle: "Gráfica de barras",
  chartAbout: {
    per1000: "Las barras muestran cuántos grupos de cada 1,000 tienen dinero Confirmado. La línea delgada es el rango de 95%.",
    percent: "Las barras muestran el porcentaje del total de dólares Confirmados. La línea delgada es el rango de 95%.",
    dollars: "Las barras muestran los dólares Confirmados.",
  },
  chartTable: "La tabla tiene los mismos números.",
  swipeHint: "En un teléfono, deslice la tabla hacia los lados para ver todas las columnas.",
  rangeWord: "a",
  rangeNote: {
    per1000: "El rango es un rango Wilson de 95%. Muestra cuánto podría moverse el número por pura casualidad. Un rango ancho significa que no hay que darle mucho peso a diferencias pequeñas.",
    percent: (n) => `El rango sale de contar de nuevo ${n} veces con un conjunto distinto de grupos al azar cada vez. Aquí el dinero viene en cantidades muy desiguales, así que los rangos son anchos. Un rango ancho significa que no hay que darle mucho peso a diferencias pequeñas.`,
  },
  chartFirst: (n) => `La gráfica muestra las primeras ${n} filas de la tabla.`,
  per1000Unit: "por 1,000",
  hiddenCell: "Oculto: menos de 5 grupos",
  hiddenLeftOut: (n) => `Se ${n === 1 ? "deja fuera 1 tipo más porque tiene" : `dejan fuera ${n} tipos más porque cada uno tiene`} menos de 5 grupos.`,
  oneProperty: (percent, dollars) => `Un solo pago de ${dollars} es ${percent} de esta fila.`,
  csvButton: "Descargar esta tabla como CSV",
  csvNote: "Se abre en Excel, Numbers o Sheets. Las columnas tienen nombres en inglés para que otras herramientas las lean.",
  asOf: (d) => `Archivo del Estado con fecha del ${d}.`,
  missing: "Esta vista todavía no está lista. Pruebe otra.",
  rowsWord: (n) => (n === 1 ? "1 fila" : `${n} filas`),
  safetyLine: "Owed no es el Estado. Reclamar es gratis en el sitio del Contralor del Estado. Nunca le pague a nadie para reclamar.",
  learningLine: "Solo para aprender y revisar. No es consejo financiero ni legal.",
  labelFor: (view, id, fallback) => (view === "size" ? SIZE_ES[id] : view === "age" ? AGE_ES[id] : view === "field" ? FIELD_ES[id] : undefined) ?? fallback,
  holderKind: (id, fallback) => HOLDER_KIND_ES[id] ?? fallback,
  typesEnglishNote: "Los nombres de los tipos de propiedad son los del Estado, en inglés.",
};
