// Spanish words for /es/method. Same keys, same numbers and same meaning as METHOD_EN.
// Translated by AI, checked by code tests only (every English key has a Spanish key; numbers come from facts.ts).
import {
  CONTROLLER_FACTS as C,
  CONTROLLER_URL,
  CONTROLLER_ZIP_URL,
  IRS_FACTS as I,
  IRS_LIST_URL,
  IRS_URL,
  PLAN_FACTS as P,
} from "./facts";
import { LAW_LINKS } from "./content";
import type { MethodStrings } from "./content";

const ES_MONTHS: Record<string, string> = { January: "enero", February: "febrero", March: "marzo", April: "abril", May: "mayo", June: "junio", July: "julio", August: "agosto", September: "septiembre", October: "octubre", November: "noviembre", December: "diciembre" };
/** The bench files carry English dates ("December 10, 2026"); show them as "10 de diciembre de 2026". */
export function esDateText(text: string): string {
  return text.replace(/\b([A-Z][a-z]+) (\d{1,2}), (\d{4})\b/g, (whole, m: string, d: string, y: string) => (ES_MONTHS[m] ? `${Number(d)} de ${ES_MONTHS[m]} de ${y}` : whole));
}
/** Set names from the bench files, in Spanish prose. */
export function esSetName(set: string): string {
  return set === "frozen" ? "congelado" : set;
}

export const METHOD_ES: MethodStrings = {
  title: "Cómo funciona Owed y qué deja fuera",
  description:
    "Los dos archivos públicos que lee Owed, cómo compara nombres, lo que no cuenta, la prueba honesta y todos los créditos.",
  h1: "Cómo funciona Owed y qué deja fuera",
  intro:
    "Owed compara dos listas públicas: el dinero que el Estado de California tiene guardado y los grupos que conoce el IRS. Abajo se dice de dónde sale cada número y de qué fecha.",
  filesHeading: "Los dos archivos",
  filesIntro: "Los dos archivos son públicos. Owed suma los números con código, nunca a mano.",
  files: [
    {
      title: "Contralor del Estado: propiedad no reclamada, de $500 en adelante",
      who: "Oficina del Contralor del Estado de California",
      rows: [
        { label: "Fecha del archivo", value: esDateText(C.snapshot.value) },
        { label: "Descargado", value: esDateText(C.downloaded.value) },
        { label: "Tamaño del archivo ZIP", value: `${C.bytes.value} bytes` },
        { label: "Filas de dueños", value: C.ownerRows.value },
        { label: "Propiedades distintas", value: C.properties.value },
        { label: "Filas que parecen un grupo (no una persona)", value: C.orgRows.value },
        { label: "Propiedades con un dueño que parece un grupo", value: C.orgProperties.value },
      ],
      links: [
        { label: "Página de descarga del Contralor del Estado", href: CONTROLLER_URL },
        { label: "El archivo de $500 en adelante", href: CONTROLLER_ZIP_URL },
      ],
    },
    {
      title: "Lista del IRS de grupos de California exentos de impuestos",
      who: "Servicio de Impuestos Internos (IRS)",
      rows: [
        { label: "El IRS la publicó", value: esDateText(I.posted.value) },
        { label: "Descargado", value: esDateText(I.downloaded.value) },
        { label: "Tamaño del archivo", value: `${I.bytes.value} bytes` },
        { label: "Grupos (filas)", value: I.rows.value },
      ],
      links: [
        { label: "El archivo de California", href: IRS_URL },
        { label: "Página del IRS sobre la lista", href: IRS_LIST_URL },
      ],
    },
  ],
  howHeading: "Cómo funciona la comparación",
  howSteps: [
    "Se arreglan los dos nombres: letras minúsculas, sin signos, y las siglas se escriben completas (PTA pasa a ser parent teacher association).",
    "Se comparan los nombres arreglados, palabra por palabra y letra por letra, y se da una nota de 0 a 100.",
    "Se revisa el lugar: la ciudad debe coincidir, y también el código postal (ZIP) o la calle. Si los dos registros tienen ciudad, código postal o calle y son distintos, no es Confirmado.",
    "Se verifica que haya una sola mejor coincidencia clara, no dos grupos que se vean iguales.",
  ],
  howLink: { label: "Pruébelo usted mismo en la página How (en inglés)", href: "/how" },
  tiersHeading: "Los tres niveles",
  tiers: [
    {
      name: "Confirmado",
      line: "Los nombres arreglados son idénticos, la ciudad coincide, el código postal o la calle coincide, nada se contradice y hay una sola mejor coincidencia clara.",
      counts: "Cuenta en la cifra principal. Es el único nivel que cuenta.",
    },
    {
      name: "Probable",
      line: `Los nombres son muy parecidos (una nota de ${P.nameScore.value} o más de 100), la ciudad coincide y la mejor coincidencia le gana a la siguiente por al menos ${P.lead.value} puntos.`,
      counts: "Se muestra como dudoso. Nunca se cuenta.",
    },
    {
      name: "No se sabe",
      line: "Todo lo demás: falta la ciudad, no coincide el código postal ni la calle, un nombre que comparten muchos grupos, dos candidatos parecidos o lugares que no coinciden. La computadora no adivina.",
      counts: "Nunca se cuenta.",
    },
  ],
  notHeading: "Lo que no se incluye",
  notItems: [
    "Personas. Owed solo mira grupos. Un nombre que parece de una persona se deja fuera, y una prueba lo revisa.",
    "Distritos escolares y otras agencias de gobierno. El Estado se ocupa de ellos por su cuenta.",
    "Otros estados. El número grande es solo de California. Oklahoma tiene su propia página y nunca se suma.",
    "Cantidades menores. Solo se usa el archivo del Estado de “$500 en adelante”.",
    "El segundo número de dinero del archivo del Estado, el “saldo en efectivo actual” (current cash balance). No encontré un significado oficial del Estado para él, así que no se muestra ni se suma. Owed muestra la cantidad que el Estado dice que se reportó.",
    "Propiedades que ya tienen un reclamo pagado. Owed no las cuenta en ningún total.",
  ],
  benchHeading: "La prueba honesta",
  benchIntro: `Antes de ajustar nada, se escogieron ${P.benchPairs.value} pares de nombres al azar. Dos revisores a ciegas de Claude (no una persona) marcan cada par: mismo grupo, grupo distinto o no se sabe. La meta: cuando Owed dice Confirmado, acierta al menos ${P.benchTarget.value} de cada 100 veces en pares que nunca se usaron para ajustar. Se lista cada error.`,
  benchPending: "El resultado completo aún no está en esta página. Dos revisores a ciegas de Claude (no una persona) etiquetaron 300 pares. En los 200 que califiqué una sola vez, 11 de 13 coincidencias Confirmadas eran correctas. Es una muestra pequeña, así que no es una tasa para todo el Estado.",
  benchResult: (r) =>
    `En el conjunto ${esSetName(r.set)} (${r.pairs} pares, calificado el ${esDateText(r.date)}), Owed dijo Confirmado ${r.shown} veces y acertó ${r.right} veces: ${r.accuracy}.`,
  benchContext: (c) =>
    `En los 300 pares, los dos revisores coincidieron en ${c.agreement}; cuando no coincidieron, el par cuenta como "no se sabe". Como solo unos pocos pares fueron Confirmados, el rango de 95% para la tasa de Confirmados es de ${c.low} a ${c.high}. Los pares se eligieron de forma pareja entre rangos de puntaje de nombre, así que esta no es una tasa de todo el estado. Está por debajo de la meta de arriba, y los errores se listan abajo.${c.beforeFix ? ` Esta calificación se hizo antes de corregir cómo se compara el nombre de una escuela en el registro de un club estudiantil. ${c.freshAbove ? "Estos mismos pares no se calificaron otra vez; la prueba nueva de arriba usa pares nuevos." : "La prueba no se repitió."}` : ""}`,
  freshHeading: "Prueba nueva, después de la corrección",
  freshIntro: (f) => `Después de la corrección hice una segunda prueba con el resultado final. Se escogieron al azar ${f.confirmedShown} de las ${f.confirmedTotal} propiedades Confirmadas de ese momento, con una semilla fija (escrita antes de cualquier etiqueta), ninguna de la primera prueba. Solo quedaban ${f.likelyShown} propiedades Probables por escoger, porque las demás ya estaban en la primera prueba, así que ese grupo es pequeño y no es una muestra al azar de todas las Probables. Dos revisores nuevos de Claude, a ciegas (no una persona), etiquetaron cada par. Se calificó una sola vez el ${esDateText(f.date)} y no cambié ninguna regla después.`,
  freshConfirmed: (c) => `Confirmadas: ${c.right} de ${c.shown} pares eran el mismo grupo (${c.strict}%). ${c.different} eran un grupo distinto, y los revisores no pudieron decidir ${c.cantTell}. Contando solo los pares que pudieron decidir, acertó el ${c.percent}% (rango de 95%: ${c.low}% a ${c.high}%).`,
  freshLikely: (c) => `Probables: ${c.shown} pares. ${c.right} eran el mismo grupo, ${c.different} un grupo distinto, y ${c.cantTell} no se pudieron decidir. Contando solo los pares que pudieron decidir, acertó el ${c.percent}% (rango de 95%: ${c.low}% a ${c.high}%). Probable solo significa que es probable.`,
  freshAgreement: (f) => `Los dos revisores coincidieron en ${f.agreement} de los ${f.pairs} pares; cuando no coincidieron, el par cuenta como "no se sabe".`,
  freshLimit: "Los revisores leyeron solo nombres, ciudad y código postal, y ambos son IA, así que pueden compartir los mismos puntos ciegos. Sería mejor que lo revisara una persona. Es una muestra al azar de propiedades Confirmadas, pero sigue siendo una muestra, no una revisión de cada coincidencia.",
  freshMissesHeading: "Errores de la prueba nueva",
  streetFoldLine: (f) => `Unificación de calles (${esDateText(f.date)}): ahora el comparador trata AVENUE y AVE, los ceros antes del número de casa, un número de suite o unidad, y un nombre de calle cortado como la misma dirección. Eso subió ${f.newConfirmed} propiedades más a Confirmadas. ${f.reviewers === 1 ? "Un revisor a ciegas de Claude" : `${f.reviewers} revisores a ciegas de Claude`} (no una persona) ${f.reviewers === 1 ? "revisó" : "revisaron, cada uno por separado,"} ${f.checked} de ellas escogidas al azar: ${f.same} el mismo grupo, ${f.different} distinto, ${f.cantTell} no se pudieron decidir. Al calificar otra vez la prueba nueva de arriba con la regla nueva, las Confirmadas siguieron en ${f.freshRight} de ${f.freshShown} el mismo grupo, ${f.freshDifferent} distinto.`,
  previousHeading: "Prueba anterior, antes de la corrección",
  benchMissesHeading: "Cada error",
  benchNoMisses: "Sin errores.",
  benchMiss: (m) => `Par ${m.id}: Owed dijo ${m.ourTier}; la etiqueta dice ${m.label}.`,
  tierNames: { confirmed: "Confirmado", likely: "Probable", cant_tell: "No se sabe" },
  labelNames: { same: "mismo grupo", different: "grupo distinto", cant_tell: "no se sabe" },
  limitsHeading: "Límites",
  limits: [
    "Confirmado significa que los dos registros apuntan con fuerza al mismo grupo. No significa que el grupo sea dueño del dinero. Solo el Estado decide un reclamo.",
    "Los archivos son fotos de las fechas de arriba. El dinero puede reclamarse o cambiar después.",
    "La lista del IRS puede incluir grupos que ya cerraron. Estar en la lista no prueba que el grupo siga funcionando.",
    "Grupos distintos pueden tener el mismo nombre. Cuando la computadora no puede saber, lo dice.",
    "Las pruebas son pequeñas y las etiquetas las pusieron revisores de IA, no una persona.",
  ],
  creditsHeading: "Créditos",
  creditsIntro: "Cada biblioteca, herramienta, servicio, conjunto de datos y herramienta de IA que se usó. La lista se lee del archivo de créditos del proyecto (en inglés).",
  creditsBuilt: "Lo que hice yo mismo",
  creditsNote: "Las páginas en español se tradujeron con IA y solo se revisaron con pruebas de código, no por una persona que hable español.",
  creditUse: "Se usa para",
  creditLicense: "Licencia",
  groupTitles: { Libraries: "Bibliotecas", "Services and tools": "Servicios y herramientas", Data: "Datos", "AI tools": "Herramientas de IA" },
  claimLink: { label: "Cómo reclamar el dinero de su grupo", href: "/es/claim" },
  researchLink: { label: "Para investigadores: los datos, los rangos de precisión y las descargas", href: "/es/research" },
  switchLink: { label: "Read in English", href: "/method" },
  law: {
    heading: "Lo que dice la ley",
    paragraphs: [
      "Un profesor de derecho me hizo una pregunta justa: ¿por qué solo organizaciones sin fines de lucro? Dijo que el estado debe tratar la propiedad no reclamada de una organización igual que la de cualquier persona, y que solo puede hacer lo que dice la ley.",
      "Las reglas de California están en su Ley de Propiedad No Reclamada (Unclaimed Property Law), en el Código de Procedimiento Civil, sección 1500 y las siguientes. La Comisión de Leyes Uniformes publica leyes modelo sobre este tema (una versión revisada y otras de 1995 y 1981). Su página no dice qué estados aprobaron una. La entrada de California en NAUPA solo lleva al programa del Contralor del Estado.",
      "Leí el texto de la ley el 22 de dic. de 2026 (cito el texto en su inglés original). La sección 1500 dice: \u201CThis chapter may be cited as the Unclaimed Property Law.\u201D La sección 1501 define \u201COwner\u201D (dueño) como \u201Ca depositor in case of a deposit, a beneficiary in case of a trust, or creditor, claimant, or payee in case of other choses in action, or any person having a legal or equitable interest in property subject to this chapter, or their legal representative.\u201D Define \u201CPerson\u201D (persona) como \u201Cany individual, business association, government or governmental subdivision or agency, two or more persons having a joint or common interest, or any other legal or commercial entity.\u201D Y una \u201Cbusiness association\u201D incluye una corporación o sociedad \u201Cwhether or not for profit\u201D (con o sin fines de lucro).",
      "Nada en estas definiciones separa a las organizaciones sin fines de lucro. La ley cubre a todos los dueños de la misma manera, lo que coincide con lo que dijo el profesor Orth. No revisé si California basó su ley en una ley uniforme. Lea las secciones usted mismo con los enlaces de abajo.",
    ],
    links: LAW_LINKS,
    why: "Por qué Owed mira a las organizaciones sin fines de lucro: fue mi decisión sobre a quién ayudar a encontrar su dinero perdido. No es una afirmación de que la ley las trate distinto.",
    // Vedhanth's "why I built this" line, from his BUILD 4 ALL write-up (docs/DEVPOST.md, Inspiration). The $15 billion is the State's number (docs/SOURCES.md).
    whySlot: "Por qué lo hice: en noviembre de 2026 leí que California guarda más de 15 mil millones de dólares en propiedad no reclamada (la cifra es del Estado) y que una parte es de grupos como bancos de alimentos y hospitales infantiles, y me pregunté si una sola persona con una computadora portátil podía revisar la lista del Estado para cada organización sin fines de lucro de California. Así que hice Owed para encontrar el dinero de esas organizaciones, mostrar la prueba y darle al tesorero un kit de reclamo gratis.",
    expertHeading: "Lo que me dijo un profesor de derecho",
    quote: "\u201CThe state should handle their unclaimed property the same way it handles unclaimed property belonging to anyone. What the state does should be limited to what the relevant statute says.\u201D",
    credit: "John V. Orth, William Rand Kenan, Jr. Professor of Law (emeritus), University of North Carolina. Correo del 22 de dic. de 2026; dijo que puedo citarlo. (Cita en su inglés original.)",
    disclaimer: "Él no revisó ni respaldó Owed. Escribió que no está calificado para evaluar mi búsqueda.",
    changed: "Lo que cambié: agregué esta nota y muestro los enlaces a la ley para que usted mismo revise las reglas.",
  },
  safetyLine: "Owed no es el Estado. Reclamar es gratis en el sitio del Contralor del Estado. Nunca le pague a nadie para reclamar.",
};
