# Infraestructura

Creada el 24/12/2026. Todo en cuentas personales y en plan gratis.

## Firebase

- **Proyecto:** Zoorito, ID `zoorito-b0a57`, plan Spark (gratis).
- **Ingreso:** sólo con Google. Nombre público "Zoorito".
- **Dominios autorizados:** `localhost`, `zoorito-b0a57.firebaseapp.com`, `zoorito-b0a57.web.app` y `zoorito.vercel.app`.
- **Base de datos:** Firestore, base `(default)`, edición Standard, región `southamerica-east1` (São Paulo). La región no se puede cambiar.
- **Reglas:** cerradas, `allow read, write: if false`. Nadie lee ni escribe desde el juego hasta que se cambien.
- **App web:** "Zoorito web". Su configuración está en `look-test/firebase-config.js` y es pública por diseño.
- **Sin activar:** Google Analytics, Gemini, Firebase Hosting, copias de seguridad programadas (piden el plan pago) y claves de cuenta de servicio.

## Vercel

- **Dominio:** https://zoorito.vercel.app
- **Proyecto:** `zoorito`, conectado a este repo. Ya existía antes de esta fecha; se revisó y no se cambió nada.
- **Configuración:** Framework Other, Root Directory `look-test`, sin comando de build ni de instalación, producción en `main`.
- **Publicación:** cada push a `main` actualiza el juego público.

## Pendiente

- Programar el ingreso con Google en el juego.
- Escribir las reglas de Firestore para que cada persona lea y escriba sólo su partida.
