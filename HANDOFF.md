# Traspaso: landing de PRANA

Rama de trabajo: `mejoras-landing-horarios` (sin unir a `main`).

## Cómo correrlo
Node 22.12 o superior.

```
npm install
npm run dev      # http://localhost:4321
npm run build    # debe terminar en verde
```

`npx astro check` debe terminar sin errores.

## Estado
- Contenido real en `src/data/contenido.json` (fuente única). Instagram y dirección en `src/data/site.ts`.
- Paleta negro, blanco y gris. Fuentes: Anton (títulos) y Barlow (texto).
- Contacto solo por Instagram (@pranaxl). Sin WhatsApp, sin teléfono y sin formulario.
- Horarios por bloques y rotación semanal. Los horarios exactos por clase saldrán de la app cuando esté lista.
- Sin sección de coaches (no hay información todavía).
- Revisado en escritorio (1280 px) y celular (375 px).
- Corregido (15 dic): las Λ del logo no se veían (decía "PRN"), el botón del menú móvil salía blanco sobre blanco y la X para cerrarlo quedaba tapada.
- `DESIGN.md`, `PRODUCT.md` y `CLAUDE.md` ya describen la marca actual.
- Mejora de diseño con la guía Impeccable (24 dic): portada con rotación semanal, clases y precios sin tarjetas repetidas, ubicación legible y sin librería de animación. PR Club se quitó y las preguntas frecuentes quedaron en tres, a petición de Víctor.

## Pendiente
- Confirmar si «Upper Strenght» y «Low Strenght» se corrigen a «Strength» (así están también en CrossHero).
- Fotos reales del estudio (el hero y "Qué es PRANA" usan Unsplash).
- Poner el dominio real en `site.ts` y quitar `noindex` en `Layout.astro` al lanzar.
- Confirmar si hay clase en domingo.
- Probar el menú móvil en un teléfono real (en emulador ya abre, cierra con la X y con Escape, y el botón se lee).

## Horario en vivo y clase muestra (#186)

El horario y la reserva se activan por separado. El horario en vivo solo necesita el proyecto de Firebase: en Cloudflare Pages las ramas distintas de `main` leen `prana-training-dev` sin configurar nada; en producción sigue el horario fijo hasta definir PUBLIC_FIREBASE_PROJECT_ID. En producción, sin las variables de reserva las clases se muestran solo como consulta.

El formulario solicita nombre, correo y aceptación del aviso de privacidad. Incluye una casilla oculta contra spam. La llamada envía exactamente nombre, email, privacidad, web, origen y sessionId. El servidor rechaza cualquier campo adicional.

Revisar primero el PR de la app. Hasta el corte con CrossHero dejar PUBLIC_RESERVA_MUESTRA sin definir. El horario fijo y el enlace de Instagram también sirven de respaldo sin conexión.

Las vistas previas reservan contra `prana-training-dev` sin variables: sus identificadores públicos están en `src/data/firebase-dev.json` (Víctor lo autorizó el 24-dic; las variables de Cloudflare Pages no llegan a las vistas previas). En producción hacen falta PUBLIC_RESERVA_MUESTRA=on, PUBLIC_FIREBASE_PROJECT_ID, PUBLIC_FIREBASE_APP_ID, PUBLIC_FIREBASE_AUTH_DOMAIN, PUBLIC_FIREBASE_API_KEY, PUBLIC_RECAPTCHA_SITE_KEY (Enterprise) y PUBLIC_AVISO_PRIVACIDAD (URL aprobada); antes del corte, reemplazar las cuatro de prueba que quedaron en el proyecto `prana-landing`. Nunca colocar secretos de servidor. El SDK se importa al entrar en Horarios. Los UTM permanecen en la pestaña.

Validar con datos sintéticos en dev tras autorización de Víctor. Abrir la misma sesión en la app y en dos pestañas, reservar el último lugar y confirmar el cambio en ambas, cancelar por correo y verificar la lista de espera. Probar también teclado, lector de pantalla y desconexión. Publicación y activación requieren decisiones independientes.
