# Sonidos: de dónde sale cada uno

Todo archivo de audio del juego figura acá con su origen y su licencia. Si no se puede confirmar el origen, el archivo no entra. Leído el 29/12/2026.

## En el juego

| Archivo (`look-test/m/`) | Uso | Página | Autor | Licencia leída |
|---|---|---|---|---|
| `musica/tema-principal.mp3` | Música de los mundos impares y del mapa | [Apple Cider (Juiced)](https://opengameart.org/content/apple-cider-juiced) | Zane Little Music | CC0 |
| `musica/tema-alternativo.mp3` | Música de los mundos pares y del modo libre | [Bluebonnet](https://opengameart.org/content/bluebonnet) | Kistol | CC0 |
| `sfx/porton.mp3`, `pasto.mp3`, `logro.mp3`, `aplausos.mp3` | Candado del mapa, pintar pasto, estrella, victoria | [elevenlabs.io](https://elevenlabs.io) | Generados para Zoorito | Plan gratis; condiciones sin confirmar |
| `sfx/moneda.mp3` | Sin uso: la moneda se hace con código | [elevenlabs.io](https://elevenlabs.io) | Generado para Zoorito | Igual que los anteriores |
| `voces/oso-1.mp3`, `oso-2.mp3` | Oso pardo; oso polar, más grave. La página no dice de qué oso es | [Bear growls](https://opengameart.org/content/bear-growls) | U.S. Fish & Wildlife Service, subido por AntumDeluge | CC0. La página original no se pudo abrir |
| `voces/pavoreal-1.mp3` | Pavo real | [Peacock scream](https://opengameart.org/content/peacock-scream) | popthebubbles4, extraído por qubodup | CC0. La página copia el permiso del autor para darlo al dominio público |

Lluvia, viento, grillos, trueno, moneda, construir, quitar y los botones se hacen con código (`ambience.js`, `storm.js`, `sound-plan.js`, `ui/kit/sound.js`).

## Listas, a la espera de confirmar el original

Son grabaciones reales y su página de OpenGameArt dice CC0, pero parten de un archivo de Freesound que hay que abrir para confirmar que allí también dice CC0.

| Animal | Página | Original que hay que mirar |
|---|---|---|
| Oveja | [Sheep baa](https://opengameart.org/content/sheep-baa) | <https://freesound.org/s/414342/> (mikewest) |
| Camello | [Camel groan](https://opengameart.org/content/camel-groan) | <https://freesound.org/s/437937/> (craigsmith) |
| Pingüino, especie sin indicar | [Penguin sounds](https://opengameart.org/content/penguin-sounds) | <https://freesound.org/s/66150/> (Bidone) |
| Gorila, sólo el rugido | [Gorilla sounds](https://opengameart.org/content/gorilla-sounds) | <https://freesound.org/s/397054/> (J0ck0) |

Para sumar una: copiar el archivo a `look-test/m/voces/`, agregar la especie en `VOICES` (`look-test/voices.js`) y pasar la fila a la tabla de arriba.

## Descartadas

- Los gruñidos de `gorilla-sounds` y `peacock-chirp`: salen de mediacollege.com, que no se pudo comprobar que los dé como CC0.
- `donkey-bray`, `yak-imitation` y `boar-0`: imitaciones hechas por una persona. Decide el dueño del juego.
- `80-cc0-creature-sfx`: criaturas inventadas, no animales.
- `farm-animals`: CC BY-SA 3.0.

Una especie sin grabación queda callada. No hay voces inventadas.
