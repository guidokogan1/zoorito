# Plan: tu partida te sigue a todos lados

Estado: fase 0 hecha el 24/12/2026. Guido eligió Firebase el 24/12/2026. Fases 1 y 2 programadas ese día; la 3 también, con historial de versiones. De la 4 están la revisión de seguridad, borrar la cuenta y la página de privacidad.

## Cómo se guarda hoy

| Quién juega | Dónde vive la partida | ¿La puede perder? |
|---|---|---|
| Cualquiera con el link | En ese navegador de ese dispositivo | Sí: si borra datos, usa incógnito o cambia de dispositivo |
| Guido, con su sesión de Claude | En el navegador y también en su cuenta de Claude | No, viaja entre dispositivos |
| Un amigo con sesión de Claude | En su navegador. La base del artifact sólo acepta escrituras de afuera de la organización si la persona es editora | Sí |

Se guardan los niveles y estrellas, la partida de cada nivel, los zoos libres, la tienda y el avatar.

## Fase 0: que no se pierda nada (hecha)

- **Dos errores que borraban progreso, corregidos.** Un cambio de versión de los niveles ponía todas las estrellas en cero. Y un dispositivo nuevo escribía un progreso vacío con fecha más reciente, que podía pisar el de la cuenta. Ahora los progresos se juntan: queda siempre el mejor resultado de cada nivel.
- **Ajustes → Tu partida.** Muestra niveles, estrellas y zoos, y dice dónde se está guardando. Si el navegador no deja guardar, avisa.
- **Descargar y traer una copia.** Un archivo pasa la partida a otro dispositivo. Antes de reemplazar se comparan las dos y se elige. La anterior queda guardada para volver.

## Qué queremos que pase

1. Entrás y jugás. Nunca un login antes del primer nivel.
2. Al ganar el nivel 3 aparece una invitación chica: "Guardá tu zoo para seguir en cualquier lado". Se puede saltear y no insiste.
3. Un toque en "Seguir con Google". Sin contraseñas.
4. Lo que ya jugaste pasa solo a tu cuenta.
5. Abrís en otro dispositivo, entrás, y estás en el nivel 30, sin tutorial.
6. Sin internet seguís jugando. Al volver se sincroniza.

## Dónde tiene que vivir

El link actual es un artifact de Claude. No puede tener login propio: sus cuentas son las de Claude. Para cuentas reales el juego necesita su propia dirección. El artifact queda como versión de prueba.

**La página:** Vercel personal, archivos estáticos. Ya existe la cuenta y el juego no necesita servidor.

**Las cuentas y la base:** acá hay una decisión, porque los dos proyectos gratis de Supabase ya están usados.

| Opción | Costo | A favor | En contra |
|---|---|---|---|
| **Firebase** (elegida) | Plan gratis: por día, 50.000 lecturas y 20.000 escrituras; 1 GB guardado | Google incluido, guarda sin internet de fábrica, no pausa por falta de uso | Herramienta nueva para Guido. El proyecto lo crea él |
| Supabase, pausando uno de los dos | Gratis | Claude lo arma entero desde acá | Hay que apagar un proyecto en uso. Se pausa tras una semana con poca actividad. Pide un servicio de mails aparte |
| Supabase Pro | Unos 45 dólares por mes con tres proyectos | Sin pausas y con copias de seguridad para los tres | Mucho para un juego que recién arranca |

Lo de Supabase está verificado en su documentación el 24/12/2026. Los topes de Firebase salen de una búsqueda en su documentación del mismo día; la página de precios no se pudo abrir desde esta sesión.

**El mail queda para más adelante.** El plan gratis de Firebase manda sólo 5 mails de ingreso por día. Para ofrecerlo hay que cargar una tarjeta. Se arranca sólo con Google.

No conviene meter Zoorito dentro de uno de los proyectos existentes: mezclaría usuarios de un juego público con datos de otra cosa.

Todo va en cuentas personales.

## Cómo se guarda en la nube

- Un registro por persona y por parte de la partida (progreso, cada nivel, cada zoo), con número de revisión y fecha.
- Cada guardado dice sobre qué revisión se hizo. Si otra máquina guardó en el medio, la base lo rechaza y el juego junta las dos versiones.
- **Estrellas y niveles se juntan solos**, siempre el mejor. Ya está hecho y probado.
- **Un zoo editado en dos lados no se junta**: quedan los dos en Mis zoológicos, el más nuevo con su nombre y el otro como "otra versión".
- **Jugar a la vez en dos lados** frena el juego que quedó atrás y ofrece "Seguir acá".
- Se conservan las últimas 10 versiones de cada zoo y los últimos 10 zoos eliminados.
- El juego guarda primero en el dispositivo y después en la nube. La nube nunca frena el juego.

## Seguridad y privacidad

- Permisos por persona: cada persona sólo lee y escribe lo suyo. Con una prueba automática que intenta leer lo ajeno y tiene que fallar.
- Tope de tamaño por guardado. Falta un tope de cantidad por minuto; el plan gratis corta solo y no cobra.
- El juego usa sólo el mail y la partida. Google también deja nombre y foto en el registro de la cuenta; está dicho en `look-test/privacidad.html`. Sin ubicación ni publicidad.
- Borrar mi cuenta borra todo, desde el juego.
- Si lo van a jugar chicos hay que revisar las reglas de datos de menores antes de abrirlo al público.
- Revisión de seguridad hecha el 24/12/2026: ver `docs/infraestructura.md`.

## Fases

| Fase | Qué queda andando | Qué necesita de Guido |
|---|---|---|
| 0. Red de contención | Copias, estado de guardado, errores corregidos | Nada, está |
| 1. Casa propia | El juego en su dirección, igual que hoy, con copia para traer la partida del artifact | OK para el deploy y elegir el nombre |
| 2. Entrar con Google | Cuenta, partida en la nube, pasar lo jugado | Elegir la opción de base y crear el proyecto |
| 3. Dos dispositivos bien | Conflictos, historial de versiones, sin internet | Nada |
| 4. Abrirlo a la gente | Revisión de seguridad, borrar cuenta, texto de privacidad, avisos de costo | Probarlo en su celu con dos cuentas |

Cada fase se prueba y se puede usar sola. Si la 2 no convence, la 1 ya sirve.

## Cómo sabemos que quedó bien

- Nivel 30 en la compu → abrir en el celu → nivel 30, sin tutorial.
- Jugar sin internet en los dos y volver a conectar → no se pierde ninguna estrella.
- Borrar los datos del navegador y entrar de nuevo → todo vuelve.
- Con la base apagada → se juega igual y avisa que se guarda sólo en ese dispositivo.
- Una cuenta no puede leer la partida de otra.
