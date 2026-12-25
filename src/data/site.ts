import dev from './firebase-dev.json';

// Datos de contacto en un solo lugar.
const INSTAGRAM_USER = 'pranaxl';
const INSTAGRAM_DM = `https://ig.me/m/${INSTAGRAM_USER}`;

// Proyecto de Firebase del que se lee el horario público de la app. En Cloudflare, las vistas
// previas (toda rama que no sea main) usan el de pruebas; producción sigue con el horario fijo
// hasta definir PUBLIC_FIREBASE_PROJECT_ID.
const ramaCloudflare = process.env.CF_PAGES_BRANCH;
const vistaPrevia = !!ramaCloudflare && ramaCloudflare !== 'main';
export const proyectoHorario: string =
  vistaPrevia ? 'prana-training-dev' : import.meta.env.PUBLIC_FIREBASE_PROJECT_ID || '';

// Aviso de privacidad que se acepta al reservar. Las vistas previas usan el que ya publica la app.
export const avisoPrivacidad: string =
  vistaPrevia ? 'https://prana-training-dev.web.app/privacidad' : import.meta.env.PUBLIC_AVISO_PRIVACIDAD || '';

// Con la reserva en línea encendida (#186) la clase muestra se reserva en Horarios;
// mientras siga apagada, por mensaje directo. Nunca mandar al link del perfil: es esta página.
// Exige un proyecto: en main no se enciende por variables pensadas para las vistas previas.
export const reservaEnLinea = vistaPrevia || (!!proyectoHorario && import.meta.env.PUBLIC_RESERVA_MUESTRA === 'on');

// Identificadores públicos de Firebase y reCAPTCHA (viajan en la página, no son secretos).
// Las vistas previas usan los del proyecto de pruebas, porque las variables de Cloudflare no les
// llegan; producción usa solo variables PUBLIC_*.
export const configFirebase = vistaPrevia ? dev : {
  apiKey: import.meta.env.PUBLIC_FIREBASE_API_KEY,
  appId: import.meta.env.PUBLIC_FIREBASE_APP_ID,
  authDomain: import.meta.env.PUBLIC_FIREBASE_AUTH_DOMAIN,
  recaptcha: import.meta.env.PUBLIC_RECAPTCHA_SITE_KEY,
};

export const site = {
  name: 'Prana Training Studio',
  url: 'https://prana-xlp.com',
  instagramUser: INSTAGRAM_USER,
  instagramHandle: `@${INSTAGRAM_USER}`,
  instagramUrl: `https://www.instagram.com/${INSTAGRAM_USER}/`,
  // Abre el mensaje directo (DM) con la cuenta. Instagram no permite prellenar el texto.
  instagramDmUrl: INSTAGRAM_DM,
  reservaUrl: reservaEnLinea ? '#horarios' : INSTAGRAM_DM,
  address: {
    street: 'P.º de los Alpes 31, Piso 3',
    locality: 'Xalapa-Enríquez',
    region: 'Veracruz',
    postalCode: '91193',
    country: 'MX',
  },
  geo: { lat: 19.5196834, lng: -96.8712626 },
};
