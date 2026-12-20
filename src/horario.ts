import { initializeApp } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { collection, getFirestore, onSnapshot } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';

type Clase = { sesionId:string; programa:string; hora:string; estado:string; abreEn:number; cierraEn:number; libres:number };
const zona = 'America/Mexico_City';
const dia = (ms:number) => Number(new Date(ms).toLocaleDateString('sv-SE', {timeZone:zona}).replaceAll('-',''));
const etiqueta = (ms:number) => new Date(ms).toLocaleDateString('es-MX', {weekday:'short', day:'numeric', timeZone:zona});
const hora = (ms:number) => new Date(ms).toLocaleTimeString('es-MX', {hour:'2-digit',minute:'2-digit',timeZone:zona});
const DIA = 86400000;

export function iniciar(origen: Record<string,string>) {
  const env = import.meta.env;
  if (!env.PUBLIC_AVISO_PRIVACIDAD || !env.PUBLIC_RECAPTCHA_SITE_KEY) return;
  const app = initializeApp({apiKey:env.PUBLIC_FIREBASE_API_KEY, appId:env.PUBLIC_FIREBASE_APP_ID,
    projectId:env.PUBLIC_FIREBASE_PROJECT_ID, authDomain:env.PUBLIC_FIREBASE_AUTH_DOMAIN});
  initializeAppCheck(app, {provider:new ReCaptchaEnterpriseProvider(env.PUBLIC_RECAPTCHA_SITE_KEY), isTokenAutoRefreshEnabled:true});
  const reservar = httpsCallable(getFunctions(app,'us-south1'),'reservarClaseMuestra');
  const vivo = document.getElementById('en-vivo')!;
  const fijo = document.getElementById('fijo')!;
  const dias = document.getElementById('dias')!;
  const lista = document.getElementById('clases-vivas')!;
  const formulario = document.querySelector<HTMLFormElement>('#muestra')!;
  const mensaje = document.getElementById('mensaje')!;
  const agenda = new Map<number, Clase[]>();
  let elegido = dia(Date.now());
  let sessionId = '';
  function pintar() {
    const ahora = Date.now();
    const fechas = Array.from({length:8}, (_,i) => ahora + i*DIA);
    if (!fechas.some(f => dia(f) === elegido)) elegido = dia(ahora);
    const foco = document.activeElement?.id;
    dias.replaceChildren(...fechas.map((f,i) => {
      const b = document.createElement('button');
      b.id = 'dia-' + dia(f);
      b.textContent = i ? etiqueta(f) : 'Hoy';
      b.setAttribute('aria-pressed', String(dia(f) === elegido));
      b.onclick = () => { elegido = dia(f); pintar(); };
      return b;
    }));
    const clases = agenda.get(elegido) ?? [];
    lista.textContent = clases.length ? '' : 'Sin clases programadas.';
    for (const c of clases) {
      const b = document.createElement('button');
      b.id = 'clase-' + c.sesionId;
      const cuando = dia(c.abreEn) === dia(ahora+DIA) ? 'mañana' : dia(c.abreEn) === dia(ahora) ? 'hoy' : etiqueta(c.abreEn);
      const estado = c.estado === 'cancelada' ? 'Cancelada' : ahora >= c.cierraEn ? 'Cerrada' : !c.libres ? 'Llena'
        : ahora < c.abreEn ? 'Abre ' + cuando + ' a las ' + hora(c.abreEn) : '';
      b.disabled = !!estado;
      b.textContent = [c.hora,c.programa,estado || c.libres + (c.libres === 1 ? ' lugar' : ' lugares') + ' · Reservar'].join(' · ');
      b.onclick = () => {
        sessionId = c.sesionId;
        mensaje.textContent = '';
        formulario.hidden = false;
        const titulo = formulario.querySelector('h3')!;
        titulo.textContent = [c.programa, etiqueta(c.cierraEn), c.hora].join(' · ');
        titulo.focus();
      };
      lista.append(b);
    }
    if (foco && (foco.startsWith('dia-') || foco.startsWith('clase-'))) document.getElementById(foco)?.focus({preventScroll:true});
  }
  formulario.onsubmit = async e => {
    e.preventDefault();
    const boton = formulario.querySelector('button')!;
    boton.disabled = true;
    mensaje.textContent = 'Reservando…';
    try {
      await reservar({...Object.fromEntries(new FormData(formulario)), privacidad:true, sessionId, origen});
      formulario.reset();
      formulario.hidden = true;
      mensaje.textContent = 'Clase reservada. Revisa tu correo para ver los detalles y el enlace de cancelación.';
    } catch (error) {
      const texto = error instanceof Error ? error.message : '';
      mensaje.textContent = /^(Llena|Ya |Clase |Revisa |Demasiados |Reservas )/.test(texto) ? texto : 'No pudimos confirmar la reserva. Contacta a recepción.';
      if (texto.startsWith('Llena')) {
        const siguientes = [...agenda.values()].flat().filter(c => c.estado === 'programada' && c.libres && c.sesionId !== sessionId &&
          c.abreEn <= Date.now() && Date.now() < c.cierraEn).sort((a,b) => a.cierraEn-b.cierraEn).slice(0,3);
        if (siguientes.length) mensaje.textContent += ' Disponibles: ' + siguientes.map(c => etiqueta(c.cierraEn)+' '+c.hora+' '+c.programa).join(', ');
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
