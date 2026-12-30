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
- **Configuración:** Framework Other, Root Directory `look-test`, instalación y armado definidos en `look-test/vercel.json`, producción en `main`.
- **Publicación:** cada push a `main` actualiza el juego público.

### Cómo se arma al publicar

- En el repo el código sigue separado en archivos chicos, y en la compu se abre `look-test/` tal cual, sin armar nada.
- Al publicar, Vercel corre `look-test/build/build.mjs` y deja en `b/` un código, un estilo y three. Si el armado falla, sigue en línea la versión anterior.
- Motivo (29/12/2026): cada apertura pedía 326 archivos y ahora pide unos 12. En una red de teléfono lenta, sin compresión, pasó de 19,9 s a 13,6 s.
- Si un robot nuestro recibe `403` con `x-vercel-mitigated: challenge`, es la protección contra bots de Vercel, no el juego. El 29/12 hubo 218, todos desde la nube de pruebas; las visitas de personas pasaron todas.
- Para probar lo mismo que se publica: en `look-test/`, `npm ci` y `npm run build`; queda en `dist/`.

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
| Borrar la cuenta | Se marca `users/{uid}/meta/closed` y las reglas rechazan lo que mande otro dispositivo abierto. |
| Navegadores dentro de otra app | Instagram, TikTok y parecidos no pueden entrar con Google: `look-test/in-app.js` los detecta y el cartel ofrece copiar el enlace |
| Páginas internas | `ui-lab/` no se publica (`look-test/.vercelignore`) |
| Protecciones del navegador | `look-test/vercel.json`. Nadie puede meter el juego dentro de otra página |
| Llenar la base | Sólo claves del juego, con tope de tamaño. Una cuenta puede crear muchos zoos: no hay tope total |
| Factura sorpresa | No hay tarjeta cargada. Si se pasa el tope gratis, el guardado en la nube frena hasta el otro día y el juego sigue en el dispositivo |

Hecho el 30/12/2026, en las consolas:

- Las reglas de `tools/firebase/firestore.rules` están publicadas, y una partida real guardó bien con ellas.
- La clave web solo funciona desde `zoorito.vercel.app` y `zoorito-b0a57.firebaseapp.com`. Un sitio ajeno recibe rechazo. Por eso el ingreso real con Google no se puede probar en la compu local.
- Probado en un teléfono el 30/12/2026: salir, volver a entrar con Google y ver "Tu partida" guardada.

Queda pendiente:

- Tope de zoos por cuenta: pide ids fijos del 1 al 20 en el juego y en las reglas, y renombrar los zoos que ya existen.
- App Check, si alguien abusa de la base o el juego se difunde mucho.
- Cerrar también desde qué sitios se carga código y a cuáles se conecta el juego. Hay que probarlo con la ventana real de Google.

## Buzón de mensajes

El formulario "Contar algo" y su lector. **Encendido desde el 30/12/2026**, en el proyecto `zoorito-buzon` (São Paulo, plan gratis). Para apagarlo, vaciar `projectId` en `look-test/feedback/config.js`: no queda botón, ni ofrecimiento, ni pedidos a la red. Cómo se armó: `docs/pedido-buzon.md`.

- **Dónde va:** un proyecto de Firebase aparte, sólo con mensajes. Las 20.000 escrituras por día del plan gratis son por proyecto: si alguien lo inunda, se frena el buzón y las partidas de `zoorito-b0a57` siguen igual.
- **Qué viaja:** lo escrito (1.500 letras), hasta dos respuestas de un toque, nivel, metas, dinero, dispositivo, calidad, versión, las últimas 60 cosas que pasaron, una copia del zoo sin su nombre y una foto de hasta 60 kB si queda activada. Todo junto, menos de 200 kB. La lista vive en `look-test/feedback/report.js` y se repite en `tools/firebase/reports.rules`: si cambia una, cambia la otra.
- **La grabadora** (`flight.js`, `witness.js`) guarda en memoria y se pierde al recargar. No anota lo que se escribe ni el nombre de los zoos, y no envía nada sola.
- **El ofrecimiento** (`stuck.js`): 6 rechazos seguidos sin avanzar, o 200 segundos sin avanzar ni construir. Una vez por nivel y nunca encima de otra ventana. En modo libre, sólo por rechazos.
- **Sin conexión** quedan hasta 2 mensajes en el dispositivo y salen al volver. Tope de 10 por día y dispositivo.
- **Leerlos:** `/buzon.html`, con Google. No está enlazado y pide no aparecer en buscadores, pero lo que lo cierra son las reglas: sólo leen y eliminan los códigos que estén en la colección `admins`, que se carga a mano en la consola.
- **Si no deja entrar al buzón**, casi siempre es un bloqueador de anuncios: hay que pausarlo en ese sitio. La página lo dice abajo del botón.
- **"Abrir este zoo"** abre el juego con `?informe`: la partida vive en memoria, sin nube y sin tocar las partidas guardadas. Todo lo que llega se trata como hostil: texto plano, y el zoo pasa por la misma revisión que un archivo de copia.
- **Probarlo sin crear nada:** `127.0.0.1:5420/?buzon` y `127.0.0.1:5420/buzon.html?buzon`. Los mensajes quedan en ese navegador.
- **Probar las reglas:** con el emulador de Firestore abierto, `node tools/seguridad/reports.mjs http://127.0.0.1:<puerto>`.
- **Uno por envío:** cada mensaje va junto con una marca (`gate/last`) que las reglas comparan, así un solo pedido no puede crear cientos. No hay tope por persona ni por hora: las reglas no ven la dirección IP.
- **Limpiarlo:** el lector muestra de a 200, con "Ver anteriores", y elimina de una vez todo lo cargado de un tipo o de un nivel.
- **Si lo inundan:** en las reglas, dentro de `reports`, dejar `allow create: if false;` y publicar. El juego sigue y el formulario dice que no se pudo enviar. El plan gratis guarda 1 GB: unos 5.000 mensajes del tamaño máximo.

Por qué no una función de Vercel: también necesita una base donde guardar, una clave secreta y código de servidor para mantener. Lo que suma es un tope por dirección IP, que acá no protege nada valioso porque el proyecto está aparte. Si aparece abuso, primero App Check: pide sumar su SDK al juego y mandar su código en `firestore-post.js`.

## Cambiar las reglas

1. Editar `tools/firebase/firestore.rules`.
2. Probar con `firebase emulators:start --only auth,firestore` desde `tools/firebase` y abrir el juego en `127.0.0.1` con `?emu=nombre`: entra con una cuenta inventada.
3. Publicarlas en la consola: Firestore, Rules, pegar y Publish. Un push a este repo no las publica.
