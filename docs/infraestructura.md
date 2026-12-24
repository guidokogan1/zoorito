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
- El juego guarda siempre primero en el dispositivo. Sube cada 45 segundos si hubo cambios, a los pocos segundos al ganar estrellas o comprar, y al salir de la pestaña.
- `look-test/lib/firebase.js` se arma con `esbuild tools/firebase/sdk-entry.js --bundle --format=esm --minify` y el paquete `firebase` 12.

## Cambiar las reglas

1. Editar `tools/firebase/firestore.rules`.
2. Probar con `firebase emulators:start --only auth,firestore` desde `tools/firebase` y abrir el juego en `127.0.0.1` con `?emu=nombre`: entra con una cuenta inventada.
3. Publicarlas en la consola: Firestore, Rules, pegar y Publish. Un push a este repo no las publica.
