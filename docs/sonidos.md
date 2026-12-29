# Sonidos: de dónde sale cada uno

Todo archivo de audio del juego figura acá con su origen y su licencia. Si no se puede confirmar el origen, el archivo no entra. Leído el 29/12/2026.

## En el juego

| Archivo (`look-test/m/`) | Uso | Página | Autor | Licencia leída |
|---|---|---|---|---|
| `musica/tema-principal.mp3` | Música de los mundos impares y del mapa | [Apple Cider (Juiced)](https://opengameart.org/content/apple-cider-juiced) | Zane Little Music | CC0 |
| `musica/tema-alternativo.mp3` | Música de los mundos pares y del modo libre | [Bluebonnet](https://opengameart.org/content/bluebonnet) | Kistol | CC0 |
| `sfx/moneda.mp3`, `porton.mp3`, `pasto.mp3`, `logro.mp3`, `aplausos.mp3` | Moneda, candado del mapa, pintar pasto, estrella, victoria | [elevenlabs.io](https://elevenlabs.io) | Generados para Zoorito | Plan gratis; condiciones sin confirmar |
| `voces/oso-1.mp3`, `oso-2.mp3` | Oso pardo; oso polar, más grave. La página no dice de qué oso es | [Bear growls](https://opengameart.org/content/bear-growls) | U.S. Fish & Wildlife Service, subido por AntumDeluge | CC0. La página original no se pudo abrir |
| `voces/pavoreal-1.mp3` | Pavo real | [Peacock scream](https://opengameart.org/content/peacock-scream) | popthebubbles4, extraído por qubodup | CC0. La página copia el permiso del autor para darlo al dominio público |
| `voces/oveja.mp3` | Oveja | [Sheep baa](https://opengameart.org/content/sheep-baa) y su original en [Freesound](https://freesound.org/people/mikewest/sounds/414342/) | mikewest, extraído por AntumDeluge | CC0 en las dos páginas |
| `voces/camello.mp3` | Camello | [Camel groan](https://opengameart.org/content/camel-groan) y su original en [Freesound](https://freesound.org/people/craigsmith/sounds/437937/) | craigsmith, extraído por AntumDeluge | CC0 en las dos páginas |
| `voces/pinguino.mp3` | Pingüino de Magallanes. La página no dice qué especie grabaron | [Penguin sounds](https://opengameart.org/content/penguin-sounds) y su original en [Freesound](https://freesound.org/people/Bidone/sounds/66150/) | Bidone, extraído por AntumDeluge | CC0 en las dos páginas |
| `voces/gorila.mp3` | Gorila | [Gorilla sounds](https://opengameart.org/content/gorilla-sounds) y su original en [Freesound](https://freesound.org/people/J0ck0/sounds/397054/) | J0ck0, extraído por AntumDeluge | CC0 en las dos páginas |

Lluvia, viento, grillos, trueno, construir, quitar y los botones se hacen con código (`ambience.js`, `storm.js`, `sound-plan.js`, `ui/kit/sound.js`).

## Volumen

La música es la referencia, a unos -30 LUFS. La lluvia, el viento y los grillos van por debajo. Poner, quitar, pintar, vender y las voces quedan a su nivel o más bajo. Los premios son lo más fuerte, hasta 3 LU por encima. Una voz suena sola cada 50 a 110 s, nunca dos juntas, más baja cuanto más lejos está la cámara y nunca con una ventana abierta.

Para sumar una voz: el archivo en `look-test/m/voces/`, la especie en `VOICES` (`look-test/voices.js`) y una fila en la tabla de arriba.

## Descartadas

- Los gruñidos de `gorilla-sounds` y `peacock-chirp`: salen de mediacollege.com, que no se pudo comprobar que los dé como CC0.
- `donkey-bray`, `yak-imitation` y `boar-0`: imitaciones hechas por una persona. Mejor el silencio.
- `80-cc0-creature-sfx`: criaturas inventadas, no animales.
- `farm-animals`: CC BY-SA 3.0.

Una especie sin grabación queda callada. No hay voces inventadas.
