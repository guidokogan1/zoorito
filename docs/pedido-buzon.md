# Pedido: crear el buzón de mensajes

Para pegar en Claude con Chrome, en la compu donde ya está abierta la cuenta personal de Google. Lleva unos minutos y no pide tarjeta.

```
Necesito crear un proyecto de Firebase nuevo que solo va a guardar los mensajes que mandan los jugadores de Zoorito. Usa mi cuenta PERSONAL de Google, la misma que tiene el proyecto zoorito-b0a57. Antes de crear nada, dime con qué cuenta está abierta la consola y espera mi confirmación.

Límites:
- No toques el proyecto zoorito-b0a57.
- Plan Spark (gratis). Si algo pide una tarjeta o pasar a Blaze, frena y avísame.
- No crees claves de cuenta de servicio ni descargues archivos de credenciales.
- No actives Google Analytics, Gemini, Hosting, Storage ni Functions.
- No me pidas contraseñas: si aparece un ingreso, lo hago yo.

Pasos, en https://console.firebase.google.com:
1. Crear un proyecto. Nombre: Zoorito buzon. Sin Google Analytics y sin Gemini. Anota el ID que le quede.
2. Firestore Database, Create database: edición Standard, base (default), región southamerica-east1 (São Paulo), modo producción. La región no se puede cambiar después: revísala antes de confirmar.
3. Firestore, Rules: borra lo que haya, pega el archivo tools/firebase/reports.rules del repo zoorito completo y toca Publish. Vuelve a abrirlo y comprueba que quedó igual.
4. Authentication, Sign-in method: activa solo Google. Nombre público: Zoorito buzon. En el correo de soporte, elijo yo.
5. Authentication, Settings, Authorized domains: agrega zoorito.vercel.app.
6. Project settings, General, Your apps: agrega una app web llamada "Buzon web", sin Hosting. Copia projectId, apiKey, authDomain y appId.
7. En el repo zoorito, pega esos cuatro valores en look-test/feedback/config.js. Son públicos por diseño: lo que protege los mensajes son las reglas. No cambies nada más. Muéstrame el cambio y espera mi confirmación antes de hacer commit y push, porque el push enciende el botón en el juego público.
8. Cuando esté publicado, abre https://zoorito.vercel.app/buzon.html. Yo entro con Google. La página va a decir "Esta cuenta no está en la lista" y va a mostrar un código.
9. En Firestore, Data: Start collection, ID admins. Document ID: ese código. Un campo: ok, boolean, true. Guarda.
10. Recarga el buzón y comprueba que se abre.
11. Prueba completa: en el juego, Más, Contar algo, elige una opción, escribe "prueba" y envía. Actualiza el buzón, abre el mensaje, toca "Abrir este zoo", vuelve y elimínalo.

Al terminar, dime: el ID del proyecto, la región, si las reglas quedaron publicadas, si la prueba completa funcionó y qué paso no salió. No incluyas mi correo ni el código de mi cuenta.
```

## Después, si hace falta

- **Limitar la clave web** al juego, en Google Cloud, APIs & Services, Credentials. Tienen que quedar `https://zoorito.vercel.app/*` y `https://<ID del proyecto>.firebaseapp.com/*`; sin la segunda, no se puede entrar al buzón.
- **App Check**, solo si llegan mensajes falsos. Pide un cambio en el juego antes de exigirlo en la consola.
