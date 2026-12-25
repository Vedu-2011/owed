// What Owed does with a visitor's data, written from the code (each line was traced to a file before it was written).
// If the code changes, change these words and the date.
import { REPO_URL } from "@/lib/ui/research-strings";

export const PRIVACY_UPDATED = "2026-12-24";
export const ISSUES_URL = `${REPO_URL}/issues`;

export interface PrivacySection { id: string; heading: string; lines: readonly string[] }
export interface PrivacyWords {
  title: string; description: string; h1: string; intro: string; updated: (date: string) => string;
  sections: readonly PrivacySection[];
  contactHeading: string; contact: string; contactLink: string;
}

export const PRIVACY_EN: PrivacyWords = {
  title: "Privacy",
  description: "What Owed does with what you type and tap, which companies are involved, and how long anything is kept.",
  h1: "Privacy",
  intro: "Owed has no accounts, no ads and no visitor tracking. It never asks for your name, email or age. This page says what does happen when you use it.",
  updated: (date) => `Last updated ${date}.`,
  sections: [
    { id: "type", heading: "What you type or paste", lines: [
      "A letter you paste into the offer checker is read by your own browser. The letter is not sent to me. If you then press the button that fills in the checker, the numbers and boxes go into the page's web address, but not the letter.",
      "Your answers in the money check-up, and names you type on the \"How it decides\" page, stay on that page. They are gone when you close it.",
      "Search words, a town or ZIP code, the offer checker's numbers and the filters on the data page can become part of the page's web address. The server gets that address, and it stays in your browser's history. I do not save it anywhere else. Please do not type private things into a search box.",
      "When you pick a group, your browser asks the server for that group's public facts.",
    ] },
    { id: "button", heading: "The \"This isn't my group\" button", lines: [
      "When you press it, I add 1 to a number for that group. That number has no end date, and the group's page may show it. It does not say who pressed.",
      "To count each visitor once, the server turns your internet (IP) address into a scrambled code that changes every day. The code, and which groups it pressed the button for, are deleted after 24 hours. The address itself is not saved with it.",
    ] },
    { id: "companies", heading: "Companies that help run the site", lines: [
      "Vercel runs the website. Like any web host, it gets your IP address, your browser type and the address of each page you open. Vercel decides how long it keeps its own logs.",
      "Upstash runs the small database that holds the counts and the 24-hour codes.",
      "I do not sell or share anything about visitors. What you type or paste is not sent to any AI company.",
    ] },
    { id: "device", heading: "On your device", lines: [
      "My code sets no cookies and saves nothing in your browser's storage. Your browser may keep copies of pages, as it does for any site.",
      "Links to the State, the IRS and other sites open their pages, and their own privacy rules apply there.",
    ] },
    { id: "extension", heading: "The Chrome extension", lines: [
      "It runs only on the four sites named on its page. There it reads the text of each result row, or the details at the top of a group's page, and compares the IDs, names and city it finds with a list inside the extension. It also checks your browser's language, to pick English or Spanish.",
      "It sends nothing, saves nothing and has no tracking. If you press its link to Owed, the group's ID is in the address you open.",
    ] },
    { id: "records", heading: "The groups on this site", lines: [
      "Group names and amounts come from public State and IRS files. I leave out rows that look like a person's name, but a check like that can miss one. If you see a person's name, or a match that is wrong, tell me and I will look at it.",
    ] },
    { id: "remove", heading: "Getting something removed", lines: [
      "The scrambled codes delete themselves within 24 hours. The counts hold no person, so I cannot tell which press was yours.",
      "If you are under 13, please ask a parent or another adult before you write to me on GitHub.",
    ] },
  ],
  contactHeading: "Ask me something",
  contact: "I am a student and I made this site. The way to reach me is the project's public page on GitHub. You need a GitHub account, and anyone can read what you write there, so leave private details out.",
  contactLink: "Write to me on GitHub",
};

export const PRIVACY_ES: PrivacyWords = {
  title: "Privacidad",
  description: "Qué hace Owed con lo que usted escribe y toca, qué empresas participan y cuánto tiempo se guarda cada cosa.",
  h1: "Privacidad",
  intro: "Owed no tiene cuentas ni anuncios, y no rastrea a los visitantes. Nunca le pide su nombre, su correo ni su edad. Esta página dice qué sí pasa cuando lo usa.",
  updated: (date) => `Última actualización: ${date}.`,
  sections: [
    { id: "type", heading: "Lo que escribe o pega", lines: [
      "La carta que pega en el verificador de ofertas la lee su propio navegador. La carta no se me envía. Si después pulsa el botón que llena el verificador, los números y las casillas pasan a la dirección web de la página, pero la carta no.",
      "Sus respuestas en el chequeo de dinero, y los nombres que escribe en la página «Cómo decide», se quedan en esa página. Desaparecen cuando la cierra.",
      "Las palabras que busca, una ciudad o un código postal, los números del verificador de ofertas y los filtros de la página de datos pueden pasar a formar parte de la dirección web. El servidor recibe esa dirección, y queda en el historial de su navegador. No la guardo en ningún otro lugar. Por favor, no escriba cosas privadas en un cuadro de búsqueda.",
      "Cuando elige un grupo, su navegador le pide al servidor los datos públicos de ese grupo.",
    ] },
    { id: "button", heading: "El botón «Este no es mi grupo»", lines: [
      "Cuando lo pulsa, sumo 1 a un número de ese grupo. Ese número no tiene fecha de fin, y la página del grupo puede mostrarlo. No dice quién lo pulsó.",
      "Para contar a cada visitante una sola vez, el servidor convierte su dirección de internet (IP) en un código cifrado que cambia cada día. El código, y para qué grupos pulsó el botón, se borran a las 24 horas. La dirección misma no se guarda con él.",
    ] },
    { id: "companies", heading: "Empresas que ayudan a que el sitio funcione", lines: [
      "Vercel hace funcionar el sitio web. Como cualquier servicio de este tipo, recibe su dirección IP, el tipo de navegador y la dirección de cada página que abre. Vercel decide cuánto tiempo guarda sus propios registros.",
      "Upstash maneja la pequeña base de datos que guarda los conteos y los códigos de 24 horas.",
      "No vendo ni comparto nada sobre los visitantes. Lo que escribe o pega no se envía a ninguna empresa de IA.",
    ] },
    { id: "device", heading: "En su dispositivo", lines: [
      "Mi código no usa cookies y no guarda nada en el almacenamiento de su navegador. Su navegador puede guardar copias de las páginas, como hace con cualquier sitio.",
      "Los enlaces al Estado, al IRS y a otros sitios abren las páginas de ellos, y allí valen sus propias reglas de privacidad.",
    ] },
    { id: "extension", heading: "La extensión de Chrome", lines: [
      "Solo funciona en los cuatro sitios que nombra su página. Allí lee el texto de cada fila de resultados, o los datos de la parte de arriba de la página de un grupo, y compara los números, los nombres y la ciudad que encuentra con una lista que está dentro de la extensión. También mira el idioma de su navegador, para elegir inglés o español.",
      "No envía nada, no guarda nada y no rastrea. Si pulsa su enlace a Owed, el número del grupo va en la dirección que abre.",
    ] },
    { id: "records", heading: "Los grupos de este sitio", lines: [
      "Los nombres de los grupos y los montos vienen de archivos públicos del Estado y del IRS. Dejo fuera las filas que parecen el nombre de una persona, pero una revisión así puede dejar pasar alguna. Si ve el nombre de una persona, o una coincidencia equivocada, avíseme y la reviso.",
    ] },
    { id: "remove", heading: "Cómo pedir que se borre algo", lines: [
      "Los códigos cifrados se borran solos en 24 horas. Los conteos no dicen quién pulsó, así que no puedo saber cuál fue el suyo.",
      "Si tiene menos de 13 años, pida permiso a su padre, a su madre o a otro adulto antes de escribirme en GitHub.",
    ] },
  ],
  contactHeading: "Pregúnteme algo",
  contact: "Soy estudiante e hice este sitio. La forma de escribirme es la página pública del proyecto en GitHub. Necesita una cuenta de GitHub, y cualquiera puede leer lo que escriba allí, así que no ponga datos privados.",
  contactLink: "Escribirme en GitHub",
};
