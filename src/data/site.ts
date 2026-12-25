// Datos de contacto en un solo lugar.
const INSTAGRAM_USER = 'pranaxl';
const INSTAGRAM_DM = `https://ig.me/m/${INSTAGRAM_USER}`;

// Con la reserva en línea encendida (#186) la clase muestra se reserva en Horarios;
// mientras siga apagada, por mensaje directo. Nunca mandar al link del perfil: es esta página.
export const reservaEnLinea = import.meta.env.PUBLIC_RESERVA_MUESTRA === 'on';

// Proyecto de Firebase del que se lee el horario público de la app. En Cloudflare, las vistas
// previas (toda rama que no sea main) usan el de pruebas; producción sigue con el horario fijo
// hasta definir PUBLIC_FIREBASE_PROJECT_ID.
const ramaCloudflare = process.env.CF_PAGES_BRANCH;
export const proyectoHorario: string =
  import.meta.env.PUBLIC_FIREBASE_PROJECT_ID ||
  (ramaCloudflare && ramaCloudflare !== 'main' ? 'prana-training-dev' : '');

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
