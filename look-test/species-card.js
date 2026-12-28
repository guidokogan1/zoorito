import { GUIDE, PREDATION } from './fieldguide.js';
import { WORLD_VIEW, WORLD_LAND, WORLD_PINS } from './content/world-land.js';
import { svgI } from './ui/icons.js';
import { SP, GROUP_MIN, SOLO, AREA_SOURCES, areaShare, realMinM2, minAreaM2, goodAreaM2, bestAreaM2 } from './animal-catalog.js';
import { IDEALS, idealName, idealAmount } from './welfare.js';
import { strings } from './content/strings.js';
import { activities } from './activities.js';

const AREA = strings.area;

const measure = (kind, value) => idealName(kind) + ': ' + idealAmount(kind, value);

const ZONE_NAMES = { na: 'Norteamérica', sa: 'Sudamérica', eu: 'Europa', as: 'Asia', af: 'África', oc: 'Oceanía' };
const HAB_TONE = { granja: 'lime', bambu: 'lime', bosque: 'green', lobo: 'green', zorro: 'green', selva: 'green', mono: 'green', sabana: 'sand', desierto: 'sand', rio: 'blue', pantano: 'blue', polar: 'blue', montana: 'blue', refugio: 'green' };
const listEs = (items) => (items.length > 1 ? items.slice(0, -1).join(', ') + ' y ' + items.at(-1) : items[0] || '');

function rangeMap(id, zones) {
  const [w, h] = WORLD_VIEW;
  const land = Object.entries(WORLD_LAND).map(([zone, d]) => `<path d="${d}" data-on="${zones.includes(zone)}"/>`).join('');
  const pins = zones.filter((zone) => WORLD_PINS[zone]).slice(0, 1).map((zone) => {
    const [x, y] = WORLD_PINS[zone];
    return `<g class="sp-pin" transform="translate(${x} ${y})"><circle r="22"/><image href="sprites/${id}.webp" x="-18" y="-18" width="36" height="36"/></g>`;
  }).join('');
  return `<svg class="sp-map" viewBox="0 0 ${w} ${h}" role="img" aria-label="Mapa: ${listEs(zones.map((zone) => ZONE_NAMES[zone]))}">${land}${pins}</svg>`;
}

function spaceRow(id) {
  const animal = SP[id], { group, src } = animal.area;
  const stops = [[AREA.cardMin, minAreaM2(id, group)], [AREA.cardGood, goodAreaM2(id, group)], [AREA.cardBest, bestAreaM2(id, group)]];
  const share = areaShare(id);
  const tell = share < 1 ? AREA.cardLess : share > 1 ? AREA.cardMore : null;
  const half = tell ? `<p class="sp-note">${tell(AREA.realM2(realMinM2(id, group)), AREA.m2(minAreaM2(id, group)))}</p>` : '';
  return `<section class="sp-block"><h4>${AREA.cardFor(group, animal.pl).replace(/[.:]$/, '')}</h4><ol class="sp-space">${stops.map(([label, m2], index) => `<li data-step="${index}"><b class="zu-num">${AREA.m2(m2)}</b><span>${label}</span></li>`).join('')}</ol>${half}<p class="sp-note">${AREA.cardSource}: ${AREA_SOURCES[src]}</p></section>`;
}

function companionship(id) {
  if (SOLO.has(id)) return 'Debe vivir solo en su corral.';
  if (GROUP_MIN[id] > 1) return `Necesita al menos ${GROUP_MIN[id]} de su especie.`;
  return 'Puede vivir solo o con compañía compatible.';
}

function ladder(id, score) {
  const animal = SP[id], ideal = IDEALS[id];
  const comfort = [
    'piso cómodo (' + Object.entries(animal.terr).map(([t, n]) => Math.round(n * 100) + '% ' + t).join(', ') + ')',
    animal.browse && 'un árbol adentro',
    (animal.toy || animal.star) && 'un juguete',
    animal.shy && 'plantas para esconderse',
    animal.calm && 'poco ruido: gente de un solo lado',
    animal.star && 'belleza 30',
  ].filter(Boolean);
  const steps = [
    [6, 'Lo básico', 'Comida, agua, espacio mínimo, limpieza y convivencia segura.' + (animal.heat ? ' Con calor, sombra.' : '')],
    [7, 'Cómodo', listEs(comfort).replace(/^./, (c) => c.toUpperCase()) + '.'],
    [8, 'Con lugar', 'Un 50% más de espacio que el mínimo.'],
    [9, 'Como en casa', ideal.label.replace(/^./, (c) => c.toUpperCase()) + ': ' + idealAmount(ideal.kind, ideal.nine) + '.'],
    [10, 'Excepcional', 'El doble de espacio, ' + ideal.label + ': ' + idealAmount(ideal.kind, ideal.ten) + ' y ' + measure(...ideal.extra).toLowerCase() + '.'],
  ];
  return `<section class="sp-block"><h4>Cómo hacerlo feliz</h4><ol class="sp-ladder">${steps.map(([n, title, text]) => `<li${score != null && n <= score ? ' data-done' : ''}${score != null && n === Math.max(6, score + 1) ? ' data-next' : ''}><b class="sp-rung zu-num">${n}</b><div><b>${title}</b><span>${text}</span></div>${score != null && n <= score ? svgI('check', 18) : ''}</li>`).join('')}</ol><p class="sp-note">${activities[id][2]}</p></section>`;
}

export function speciesCard(id, { score = null } = {}) {
  const animal = SP[id], facts = GUIDE[id];
  const hunters = Object.keys(PREDATION).filter((k) => PREDATION[k].includes(id)).map((k) => SP[k].pl);
  const alerts = [hunters.length && 'No lo mezcles con ' + listEs(hunters) + ': pueden cazarlo.', PREDATION[id]?.length && 'Si comparte corral con una presa, se la come.'].filter(Boolean);
  const tags = [
    [ 'map', listEs(facts.zones.map((zone) => ZONE_NAMES[zone])) ],
    [ 'gente', SOLO.has(id) ? 'Vive solo' : GROUP_MIN[id] > 1 ? 'En grupo de ' + GROUP_MIN[id] + ' o más' : 'Solo o acompañado' ],
    [ 'comida', facts.food.replace(/\.$/, '') ],
  ];
  return `<div class="sp" data-hab="${HAB_TONE[animal.hab] || 'green'}">
    <div class="sp-hero"><span class="sp-art"><img src="sprites/${id}.webp" alt=""></span><div class="sp-hero-text"><p class="sp-habitat">${facts.habitat}</p>
    <ul class="sp-tags">${tags.map(([icon, text]) => `<li>${svgI(icon, 18)}<span>${text}</span></li>`).join('')}</ul></div></div>
    <figure class="sp-fact"><figcaption>¿Sabías?</figcaption><blockquote>${facts.fact}</blockquote></figure>
    <p class="sp-want">${svgI('feliz', 22)}<span>${animal.d}</span></p>
    ${alerts.map((text) => `<p class="sp-alert">${svgI('miss', 20)}<span>${text}</span></p>`).join('')}
    <section class="sp-block"><h4>${facts.home.replace(/\.$/, '')}</h4>${rangeMap(id, facts.zones)}<p class="sp-note">El mapa marca regiones amplias. En los animales de granja, muestra de dónde vienen.</p></section>
    ${ladder(id, score)}
    ${spaceRow(id)}
  </div>`;
}
