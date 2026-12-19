import { GUIDE, PREDATION, worldMap } from './fieldguide.js';
import { SP, GROUP_MIN, SOLO, AREA_SOURCES, GIANT_SHARE, realMinM2, minAreaM2, goodAreaM2, bestAreaM2 } from './animal-catalog.js';
import { IDEALS, idealName, idealAmount } from './welfare.js';
import { strings } from './content/strings.js';
import { activities } from './activities.js';

const AREA = strings.area;

const measure = (kind, value) => idealName(kind) + ': ' + idealAmount(kind, value);

function spaceSection(id) {
  const animal = SP[id], { group, extra, src } = animal.area;
  const scaled = (m2) => Math.round(m2 * (animal.area.half ? GIANT_SHARE : 1));
  const rows = [[AREA.cardMin, minAreaM2(id, group)], [AREA.cardGood, goodAreaM2(id, group)], [AREA.cardBest, bestAreaM2(id, group)]]
    .map(([label, m2]) => `<b>${label}:</b> ${AREA.m2(m2)}`).join('<br>');
  const half = animal.area.half ? `<p class="guide-note">${AREA.cardHalf(AREA.m2(realMinM2(id, group)), AREA.m2(minAreaM2(id, group)))}</p>` : '';
  return `<section class="wide"><h4>${AREA.cardTitle}</h4><p>${AREA.cardFor(group, animal.pl)} ${AREA.cardExtra(AREA.m2(scaled(extra)))}<br>${rows}</p>${half}
    <p class="guide-note">${AREA.cardSource}: ${AREA_SOURCES[src]}</p></section>`;
}

function companionship(id) {
  if (SOLO.has(id)) return 'Debe vivir solo en su corral.';
  if (GROUP_MIN[id]) return `Necesita al menos ${GROUP_MIN[id]} de su especie.`;
  return 'Puede vivir solo o con compañía compatible.';
}

export function speciesCard(id) {
  const animal = SP[id], facts = GUIDE[id], ideal = IDEALS[id];
  const comfort = [
    'Piso cómodo (' + Object.entries(animal.terr).map(([t,n]) => Math.round(n*100)+'% '+t).join(' · ') + ').',
    animal.browse && 'Un árbol dentro del corral.',
    (animal.toy || animal.star) && 'Un juguete.',
    animal.shy && 'Cobertura vegetal.',
    animal.star && 'Belleza 30.',
  ].filter(Boolean).join(' ');
  const hunters = Object.keys(PREDATION).filter(k => PREDATION[k].includes(id)).map(k => SP[k].pl);
  return `<div class="guide-hero"><img src="sprites/${id}.webp" alt=""><div>
    <span class="guide-kicker">Guía de especies</span><h3>${animal.name}</h3><p>${facts.habitat}</p>
    </div></div><div class="guide-facts">
    <section><h4>Qué come</h4><p>${facts.food}</p></section>
    <section><h4>Dato curioso</h4><p>${facts.fact}</p></section>
    <section class="wide"><h4>Dónde vive</h4><p>${facts.home}</p>${worldMap(facts.zones)}
    <p class="guide-note">El mapa marca regiones amplias. En animales domésticos, indica su origen.</p></section>
    ${spaceSection(id)}
    <section class="wide"><h4>Felicidad en Zoorito</h4><p>
    <b>6/10:</b> comida, agua, espacio mínimo, convivencia segura y limpieza. ${animal.heat?'Con calor también necesita sombra. ':''}${companionship(id)}
    <br><b>7/10:</b> ${comfort}
    <br><b>8/10:</b> un 50% más de espacio que el mínimo.
    <br><b>9/10:</b> ${ideal.label}: ${idealAmount(ideal.kind,ideal.nine)}.
    <br><b>10/10:</b> el doble del espacio mínimo, ${ideal.label}: ${idealAmount(ideal.kind,ideal.ten)} y ${measure(...ideal.extra)}. ${activities[id][2]}</p>
    ${hunters.length?'<p class="guide-alert">No lo mezcles con '+hunters.join(', ')+': pueden cazarlo.</p>':''}
    ${PREDATION[id]?.length?'<p class="guide-alert">Si comparte corral con una presa, puede cazarla. Mantenelo en su propio corral.</p>':''}
    </section></div>`;
}
