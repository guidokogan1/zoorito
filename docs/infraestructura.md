# Infraestructura

Creada el 24/12/2026. Todo en cuentas personales y en plan gratis.

## Firebase

- **Proyecto:** Zoorito, ID `zoorito-b0a57`, plan Spark (gratis).
- **Ingreso:** sólo con Google. Nombre público "Zoorito".
- **Dominios autorizados:** `localhost`, `zoorito-b0a57.firebaseapp.com`, `zoorito-b0a57.web.app` y `zoorito.vercel.app`.
- **Base de datos:** Firestore, base `(default)`, edición Standard, región `southamerica-east1` (São Paulo). La región no se puede cambiar.
- **Reglas:** las de `tools/firebase/firestore.rules`. Cada persona lee y escribe sólo su partida, y sólo si entró con Google.
- **App web:** "Zoorito web". Su configuración está en `look-test/firebase-config.js` y es pública por diseño.
- **Sin activar:** Google Analytics, Gemini, Firebase Hosting, copias de seguridad programadas (piden el plan pago) y claves de cuenta de servicio.

## Vercel

- **Dominio:** https://zoorito.vercel.app
- **Proyecto:** `zoorito`, conectado a este repo. Ya existía antes de esta fecha; se revisó y no se cambió nada.
- **Configuración:** Framework Other, Root Directory `look-test`, sin comando de build ni de instalación, producción en `main`.
- **Publicación:** cada push a `main` actualiza el juego público.

## Cómo funciona el guardado

- `look-test/account.js`: entrar, salir y borrar la cuenta. Descarga el SDK sólo cuando hace falta. Sólo se activa en `zoorito.vercel.app` y en la compu local.
- `look-test/cloud-save.js`: qué sube, qué baja y qué pasa si las dos partes cambiaron. No conoce Firebase, así se prueba solo (`tools/cloud-save.test.mjs`).
- Cada parte de la partida es un documento en `users/{uid}/saves/{clave}` con el valor, la revisión y la hora. Las reglas rechazan una escritura que no parte de la última revisión.
- El juego guarda siempre primero en el dispositivo. Sube cada 90 segundos si hubo cambios, a los pocos segundos al ganar estrellas o comprar, y al salir de la pestaña.
- `look-test/lib/firebase.js` se arma con `esbuild tools/firebase/sdk-entry.js --bundle --format=esm --minify` y el paquete `firebase` 12.

## Historial de versiones

- `look-test/versions.js`: guarda una versión de cada zoo cada 10 minutos de juego, y una más antes de reiniciarlo o de volver atrás. Quedan las últimas 10 por zoo.
- Un zoo eliminado pasa a `borrados`, que también guarda los últimos 10. Si no hay internet, espera en el dispositivo y sube al volver.
- Vive en `users/{uid}/versions/{zoo}_{0-9}`. Los lugares son fijos, así nunca crece.
- Sólo existe con cuenta. En el juego: Mis zoológicos, Recuperar un zoo.

## Dos formas de entrar con Google

- **Compu:** una ventana aparte (`look-test/google-window.js`). Si el navegador la bloquea, usa el ida y vuelta.
- **Celular y tablet:** el juego va a Google y vuelve (`look-test/google-visit.js`). La ventana aparte no sirve ahí: el teléfono puede recargar el juego mientras está en segundo plano, y la respuesta de Google se pierde.
- El ida y vuelta necesita `https://zoorito.vercel.app/` en los **Authorized redirect URIs** del cliente web de Google (Google Cloud, APIs & Services, Credentials). Está desde el 24/12/2026, y por eso `returnAllowed` es `true` en `look-test/firebase-config.js`. Sin ella, Google contesta `redirect_uri_mismatch`.
- La respuesta se acepta una sola vez y sólo si trae el código que generó este dispositivo. En `127.0.0.1` se prueba con `?visita`.

## Si el botón de Google no hace nada

1. Al abrir el cartel se descarga solo el SDK propio; nada de Google se carga hasta que la persona toca el botón (`prepareWindow` en `look-test/account.js`). La ventana necesita `apis.google.com` y `zoorito-b0a57.firebaseapp.com`. Un bloqueador de publicidad puede frenarlos.
2. La ventana se abre en el mismo toque y recién después carga Google (`look-test/google-window.js`). Si se abre más tarde, el navegador la frena.
3. Si no están listos en 12 segundos, el cartel lo dice arriba del botón.
4. Los avisos comunes no se ven con un cartel abierto. Los de error, sí.

## Velocidad

- Los programas de la placa de video se preparan en segundo plano al entrar a un nivel (`look-test/warm.js`). No usar `renderer.compile` sin esperar `whenCompiled`: traba el juego.
- `look-test/post.js` tiene cuatro calidades. Cada una limita los píxeles y cada cuántos cuadros se rehacen las sombras. Si el juego va lento, baja sola en unos 3 segundos.
- Con un cartel abierto, el zoo se dibuja uno de cada cuatro cuadros.

## Seguridad

Revisión del 24/12/2026, antes de compartir el juego con más gente, y otra el 29/12/2026.

| Tema | Cómo está |
|---|---|
| Datos de otra persona | Las reglas sólo dejan leer y escribir lo propio. 37 pruebas contra el emulador |
| Claves en el repo | No hay. La de `firebase-config.js` es pública por diseño |
| Archivo de copia manipulado | Se limpia al traerlo (`look-test/backup.js`) y se revisa su forma y su tamaño (`openSave` en `look-test/save-schema.js`). Una partida rota se aparta en `_roto-…` y el juego abre igual |
| Partida de una versión más nueva | No se abre ni se pisa: pide recargar |
| Dos pestañas o dos dispositivos | La pestaña vieja se frena y avisa. Los tickets gastados y los zoos eliminados no vuelven al juntar |
| Borrar la cuenta | Se marca `users/{uid}/meta/closed` y las reglas rechazan lo que mande otro dispositivo abierto. Hace falta publicar las reglas nuevas |
| Navegadores dentro de otra app | Instagram, TikTok y parecidos no pueden entrar con Google: `look-test/in-app.js` los detecta y el cartel ofrece copiar el enlace |
| Páginas internas | `ui-lab/` no se publica (`look-test/.vercelignore`) |
| Protecciones del navegador | `look-test/vercel.json`. Nadie puede meter el juego dentro de otra página |
| Llenar la base | Sólo claves del juego, con tope de tamaño. Una cuenta puede crear muchos zoos: no hay tope total |
| Factura sorpresa | No hay tarjeta cargada. Si se pasa el tope gratis, el guardado en la nube frena hasta el otro día y el juego sigue en el dispositivo |

Queda pendiente:

- Limitar la clave web a los dominios del juego, en Google Cloud.
- Publicar en Firebase las reglas de `tools/firebase/firestore.rules` (29/12/2026).
- Tope de zoos por cuenta: pide ids fijos del 1 al 20 en el juego y en las reglas, y renombrar los zoos que ya existen.
- App Check, si alguien abusa de la base o el juego se difunde mucho.
- Cerrar también desde qué sitios se carga código y a cuáles se conecta el juego. Hay que probarlo con la ventana real de Google.

## Cambiar las reglas

1. Editar `tools/firebase/firestore.rules`.
2. Probar con `firebase emulators:start --only auth,firestore` desde `tools/firebase` y abrir el juego en `127.0.0.1` con `?emu=nombre`: entra con una cuenta inventada.
3. Publicarlas en la consola: Firestore, Rules, pegar y Publish. Un push a este repo no las publica.
