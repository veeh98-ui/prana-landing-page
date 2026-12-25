import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { collection, getFirestore, onSnapshot } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';

type Clase = { sesionId:string; programa:string; hora:string; estado:string; abreEn:number; cierraEn:number; libres:number };
const zona = 'America/Mexico_City';
const dia = (ms:number) => Number(new Date(ms).toLocaleDateString('sv-SE', {timeZone:zona}).replaceAll('-',''));
const etiqueta = (ms:number) => new Date(ms).toLocaleDateString('es-MX', {weekday:'short', day:'numeric', timeZone:zona});
const hora = (ms:number) => new Date(ms).toLocaleTimeString('es-MX', {hour:'numeric',minute:'2-digit',hour12:true,timeZone:zona});
const span = (clase:string, texto:string) => Object.assign(document.createElement('span'), {className:clase, textContent:texto});
const DIA = 86400000;

// El horario es de lectura pública y solo necesita el proyecto. La reserva necesita además
// el interruptor, el aviso de privacidad y App Check; sin ellos el horario solo se consulta.
export function iniciar(proyecto: string, origen: Record<string,string>) {
  const env = import.meta.env;
  const conReserva = env.PUBLIC_RESERVA_MUESTRA === 'on' && !!env.PUBLIC_AVISO_PRIVACIDAD && !!env.PUBLIC_RECAPTCHA_SITE_KEY;
  const app = initializeApp({apiKey:env.PUBLIC_FIREBASE_API_KEY, appId:env.PUBLIC_FIREBASE_APP_ID,
    projectId:proyecto, authDomain:env.PUBLIC_FIREBASE_AUTH_DOMAIN});
  if (conReserva) initializeAppCheck(app, {provider:new ReCaptchaEnterpriseProvider(env.PUBLIC_RECAPTCHA_SITE_KEY), isTokenAutoRefreshEnabled:true});
  const reservar = httpsCallable(getFunctions(app,'us-south1'),'reservarClaseMuestra');
  const vivo = document.getElementById('en-vivo')!;
  const fijo = document.getElementById('fijo')!;
  const dias = document.getElementById('dias')!;
  const lista = document.getElementById('clases-vivas')!;
  const formulario = document.querySelector<HTMLFormElement>('#muestra')!;
  const mensaje = document.getElementById('mensaje')!;
  const agenda = new Map<number, Clase[]>();
  let elegido = 0; // 0: el visitante aún no elige; se abre el primer día con clases por venir.
  let sessionId = '';
  let diasMostrados = '';
  let clasesMostradas = '';
  function pintar() {
    const ahora = Date.now();
    const fechas = Array.from({length:8}, (_,i) => {
      const fecha = ahora + i * DIA;
      return { id: dia(fecha), texto: i ? etiqueta(fecha) : 'Hoy' };
    });
    const activo = fechas.some(f => f.id === elegido) ? elegido
      : fechas.find(f => agenda.get(f.id)?.some(c => c.estado !== 'cancelada' && ahora < c.cierraEn))?.id ?? dia(ahora);
    const foco = document.activeElement?.id;
    const vistaDias = JSON.stringify([activo, fechas]);
    if (vistaDias !== diasMostrados) {
      diasMostrados = vistaDias;
      dias.replaceChildren(...fechas.map(f => {
        const b = document.createElement('button');
        b.id = 'dia-' + f.id;
        b.textContent = f.texto;
        b.setAttribute('aria-pressed', String(f.id === activo));
        b.onclick = () => { elegido = f.id; pintar(); };
        return b;
      }));
      if (foco?.startsWith('dia-')) document.getElementById(foco)?.focus({preventScroll:true});
    }

    const clases = (agenda.get(activo) ?? []).map(c => {
      const cuando = dia(c.abreEn) === dia(ahora + DIA) ? 'mañana'
        : dia(c.abreEn) === dia(ahora) ? 'hoy' : etiqueta(c.abreEn);
      const estado = c.estado === 'cancelada' ? 'Cancelada' : ahora >= c.cierraEn ? 'Cerrada' : !c.libres ? 'Llena'
        : conReserva && ahora < c.abreEn ? 'Abre ' + cuando + ' a las ' + hora(c.abreEn) : '';
      const disponibilidad = c.libres + (c.libres === 1 ? ' lugar' : ' lugares') + (conReserva ? ' · Reservar' : '');
      return {
        id: c.sesionId,
        deshabilitada: !!estado,
        hora: hora(c.cierraEn),
        programa: c.programa,
        detalle: estado || disponibilidad,
        titulo: [c.programa, etiqueta(c.cierraEn), hora(c.cierraEn)].join(' · '),
      };
    });
    const vistaClases = JSON.stringify(clases);
    if (vistaClases === clasesMostradas) return;
    clasesMostradas = vistaClases;

    lista.replaceChildren(...(clases.length ? [] : [Object.assign(document.createElement('li'), {textContent:'Sin clases programadas.'})]));
    for (const c of clases) {
      const fila = document.createElement('li');
      const contenido = [span('clase__hora', c.hora), span('clase__programa', c.programa), span('clase__detalle', c.detalle)];
      lista.append(fila);
      if (!conReserva) {
        fila.className = 'clase';
        fila.append(...contenido);
        continue;
      }
      const b = document.createElement('button');
      b.className = 'clase';
      b.id = 'clase-' + c.id;
      b.disabled = c.deshabilitada;
      b.append(...contenido);
      b.onclick = () => {
        sessionId = c.id;
        mensaje.textContent = '';
        formulario.hidden = false;
        const titulo = formulario.querySelector('h3')!;
        titulo.textContent = c.titulo;
        titulo.focus();
      };
      fila.append(b);
    }
    if (foco?.startsWith('clase-')) document.getElementById(foco)?.focus({preventScroll:true});
  }
  formulario.onsubmit = async e => {
    e.preventDefault();
    const boton = formulario.querySelector('button')!;
    boton.disabled = true;
    mensaje.textContent = 'Reservando…';
    try {
      const datos = new FormData(formulario);
      await reservar({
        nombre: datos.get('nombre'),
        email: datos.get('email'),
        privacidad: datos.has('privacidad'),
        web: datos.get('web'),
        sessionId,
        origen,
      });
      formulario.reset();
      formulario.hidden = true;
      mensaje.textContent = 'Clase reservada. Revisa tu correo para ver los detalles y el enlace de cancelación.';
    } catch (error) {
      const codigo = (error as { code?: string } | null)?.code?.replace(/^functions\//, '');
      const detalles = (error as { details?: { motivo?: string } } | null)?.details;
      const motivo = detalles?.motivo;
      const llena = codigo === 'resource-exhausted' && motivo === 'llena';
      switch (codigo) {
        case 'resource-exhausted':
          mensaje.textContent = llena ? 'Llena, elige otra.' : 'Demasiados intentos. Intenta en una hora.';
          break;
        case 'already-exists':
          mensaje.textContent = motivo === 'cuenta' ? 'Ya tienes cuenta. Reserva desde la app.' : 'Ya reservaste una clase muestra.';
          break;
        case 'failed-precondition':
          mensaje.textContent = motivo === 'desactivadas' ? 'Reservas desactivadas.' : 'Clase cancelada o fuera del horario de reserva.';
          break;
        case 'invalid-argument':
          mensaje.textContent = 'Revisa el formulario.';
          break;
        default:
          mensaje.textContent = 'No pudimos confirmar la reserva. Contacta a recepción.';
      }
      if (llena) {
        const siguientes = [...agenda.values()].flat().filter(c => c.estado === 'programada' && c.libres && c.sesionId !== sessionId &&
          c.abreEn <= Date.now() && Date.now() < c.cierraEn).sort((a,b) => a.cierraEn-b.cierraEn).slice(0,3);
        if (siguientes.length) mensaje.textContent += ' Disponibles: ' + siguientes.map(c => etiqueta(c.cierraEn)+' '+hora(c.cierraEn)+' '+c.programa).join(', ');
      }
    } finally { boton.disabled = false; }
  };
  function respaldo() { vivo.hidden = true; fijo.hidden = false; }
  window.addEventListener('offline', respaldo);
  onSnapshot(collection(getFirestore(app),'horarioPublico'), {includeMetadataChanges:true}, foto => {
    if (foto.metadata.fromCache || foto.empty) return respaldo();
    agenda.clear();
    foto.forEach(doc => agenda.set(Number(doc.id),doc.data().clases));
    if (!agenda.has(dia(Date.now()))) return respaldo();
    pintar();
    fijo.hidden = true;
    vivo.hidden = false;
  }, respaldo);
  setInterval(() => { if (!vivo.hidden) pintar(); }, 30000);
}
