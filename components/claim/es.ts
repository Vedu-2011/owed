// Spanish words for /es/claim. Same keys and same meaning as CLAIM_EN in content.ts.
// Translated by AI, checked by code tests only (every English key has a Spanish key; links are the same).
import { CHECKED_ON_ES } from "./dates";
import { CLAIM_EN, type ClaimStrings } from "./content";

export const CLAIM_ES: ClaimStrings = {
  title: "Cómo reclamar el dinero de su grupo",
  description:
    "Tres pasos gratis para reclamar el dinero que el Estado de California tiene guardado para su organización benéfica, PTA o club.",
  h1: "Cómo recuperar el dinero de su grupo",
  intro:
    "Si el Estado de California tiene dinero guardado para su organización benéfica, PTA o club, puede recuperarlo en el sitio web del propio Estado. Es gratis y son tres pasos.",
  stepsHeading: "Tres pasos",
  stepsLabel: "Tres pasos",
  stepWord: "Paso",
  steps: [
    {
      title: "Encuéntrelo",
      body: [
        "Entre a ClaimIt, el sitio del Estado, y escriba el nombre de su grupo.",
        "Agregue su ciudad o código postal (ZIP) para acortar la lista.",
        "Haga clic en CLAIM junto a cada cosa que sea de su grupo. Después haga clic en CONTINUE TO FILE CLAIM. (Los botones del sitio pueden salir en inglés.)",
      ],
    },
    {
      title: "Presente el reclamo",
      body: [
        "Revise que solo estén marcadas las cosas de su grupo y haga clic en FILE CLAIM.",
        "Elija el tipo de reclamo “Business” (negocio).",
        "Escriba el nombre de su grupo y la dirección donde hoy recibe correo. El cheque se envía allí.",
        "Firme en línea y envíelo. Anote su número de reclamo.",
      ],
    },
    {
      title: "Envíe los documentos",
      body: [
        "El Estado le envía un formulario por correo electrónico. Ahí aparecen los documentos que necesita su reclamo.",
        "Súbalos en ClaimIt o envíelos por correo.",
        "Use su número de reclamo para ver cómo va su reclamo cuando quiera.",
      ],
    },
  ],
  needsHeading: "Lo que va a necesitar",
  needs: [
    "Una persona con permiso para firmar por su grupo, como un directivo.",
    "La identificación con foto de esa persona, como una licencia de conducir.",
    "Documentos que muestren que esa persona puede firmar por el grupo, como una resolución de la junta o la Declaración de Información (Statement of Information) más reciente del Secretario de Estado.",
    "Prueba del número de identificación fiscal (EIN) de su grupo, como la carta del IRS que se lo dio. Las declaraciones de impuestos y los formularios W-9 no sirven para esto.",
    "Prueba de la dirección actual de su grupo, como una factura de servicios o un estado de cuenta del banco.",
    "Prueba de que su grupo usó la dirección que el Estado tiene registrada. Si se mudaron, esa es la dirección anterior.",
  ],
  needsNote:
    "Esta lista le ayuda a prepararse. El correo del Estado le dice los documentos exactos para su reclamo. Algunos reclamos también necesitan un notario. Haga lo que diga el formulario del Estado.",
  goodHeading: "Bueno saber",
  good: [
    "No hay fecha límite. Puede reclamar en cualquier momento.",
    "Cuando el Estado tiene todos sus documentos, puede tardar hasta 180 días en decidir. El dinero llega por correo en un cheque.",
    "Tener el mismo nombre no basta. Grupos distintos pueden tener el mismo nombre, por eso el Estado pide pruebas.",
    "Algunas empresas ofrecen reclamarlo por usted y quedarse con una parte del dinero. No las necesita.",
  ],
  claimitHome: { label: "Ir a ClaimIt, el sitio de reclamos del Estado", href: CLAIM_EN.claimitHome.href },
  sourcesHeading: "De dónde sale esto",
  sourcesIntro: `Leímos estas páginas del Estado el ${CHECKED_ON_ES}. Si el sitio del Estado dice otra cosa, siga lo que dice el Estado.`,
  sources: [
    "ClaimIt: cómo buscar",
    "ClaimIt: cómo presentar un reclamo",
    "ClaimIt: cómo enviar documentos",
    "ClaimIt: cómo ver cómo va su reclamo",
    "ClaimIt: preguntas sobre reclamar",
    "ClaimIt: sobre los buscadores que cobran",
    "Contralor del Estado: instrucciones para presentar un reclamo",
    "Contralor del Estado: reclamos de un negocio o de una organización sin fines de lucro",
  ].map((label, i) => ({ label, href: CLAIM_EN.sources[i].href })),
  printLabel: "Imprimir esta lista",
  printHint: "Una página con los pasos y una casilla para marcar cada cosa que necesita. Llévela a la reunión de su mesa directiva.",
};
