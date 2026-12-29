import { GUIDE, HUNTS, PREDATION } from './fieldguide.js';
import { WORLD_VIEW, WORLD_LAND } from './content/world-land.js';
import { RANGES } from './content/ranges.js';
import { svgI } from './ui/icons.js';
import { SP, GROUP_MIN, SOLO, LONERS, AREA_SOURCES, cardGroup, realMinM2, minAreaM2, goodAreaM2, bestAreaM2 } from './animal-catalog.js';
import { IDEALS, idealName, idealAmount } from './welfare.js';
import { strings } from './content/strings.js';
import { activities } from './activities.js';

const AREA = strings.area;

const measure = (kind, value) => idealName(kind) + ': ' + idealAmount(kind, value);

const HAB_TONE = { granja: 'lime', bambu: 'lime', bosque: 'green', lobo: 'green', zorro: 'green', selva: 'green', mono: 'green', sabana: 'sand', desierto: 'sand', rio: 'blue', pantano: 'blue', polar: 'blue', montana: 'blue', refugio: 'green' };
const listEs = (items) => (items.length > 1 ? items.slice(0, -1).join(', ') + ' y ' + items.at(-1) : items[0] || '');

const MAP_SCALE = 109, MAP_X = 299.6, MAP_Y = 171.9;

export function mapPoint(lon, lat) {
  const x = lon * Math.PI / 180, y = lat * Math.PI / 180, a = y * y, b = a * a;
  return [
    MAP_X + MAP_SCALE * x * (0.8707 - 0.131979 * a + b * (-0.013791 + b * (0.003971 * a - 0.001529 * b))),
    MAP_Y - MAP_SCALE * y * (1.007226 + a * (0.015085 + b * (-0.044475 + 0.028874 * a - 0.005916 * b))),
  ];
}

function rangeSpot([lon, lat, wide, tall]) {
  const [x, y] = mapPoint(lon, lat);
  if (!wide) return `<circle class="sp-isle" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5"/>`;
  const rx = mapPoint(lon + wide, lat)[0] - x, ry = (mapPoint(lon, lat - tall)[1] - mapPoint(lon, lat + tall)[1]) / 2;
  return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}"/>`;
}

function rangeMap(id, home) {
  const [w, h] = WORLD_VIEW, ranges = Object.entries(RANGES[id]);
  const land = Object.entries(WORLD_LAND).map(([zone, d]) => `<path id="sp-${id}-${zone}" d="${d}"/>`).join('');
  const clips = ranges.map(([zone]) => `<clipPath id="sp-in-${id}-${zone}"><use href="#sp-${id}-${zone}"/></clipPath>`).join('');
  const spots = ranges.map(([zone, list]) => `<g class="sp-range" fill="url(#sp-soft-${id})"${list[0].length > 2 ? ` clip-path="url(#sp-in-${id}-${zone})"` : ''}>${list.map(rangeSpot).join('')}</g>`).join('');
  const [lon, lat, , tall = 2] = ranges[0][1][0], drop = mapPoint(lon, lat + tall)[1] < 60 ? 1 : -1;
  const [x, y] = mapPoint(lon, lat - drop * tall);
  const pin = `<g class="sp-pin" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><path d="M0 0L-7 ${drop * 16}H7Z"/><circle cy="${drop * 30}" r="20"/><image href="sprites/${id}.webp" x="-16" y="${drop * 30 - 16}" width="32" height="32"/></g>`;
  return `<svg class="sp-map" viewBox="0 0 ${w} ${h}" role="img" aria-label="Mapa: ${home}"><defs>${clips}<radialGradient id="sp-soft-${id}"><stop offset=".6"/><stop offset="1" stop-opacity=".2"/></radialGradient></defs>${land}${spots}${pin}</svg>`;
}

function spaceRow(id) {
  const animal = SP[id], { src, proxy, norm } = animal.area, group = cardGroup(id);
  const cited = !proxy && src !== 'juego' && src !== 'leyenda';
  const least = minAreaM2(id, group), real = norm ?? realMinM2(id, group);
  const roomy = cited && real > least ? AREA.cardRoomy : AREA.cardBest;
  const stops = [[AREA.cardMin, least], [AREA.cardGood, goodAreaM2(id, group)], [roomy, bestAreaM2(id, group)]].reduce((steps, [label, m2]) => {
    const area = AREA.m2(m2), last = steps.at(-1);
    if (last?.area === area) last.label = last.label.replace(' y ', ', ') + ' y ' + label.toLowerCase();
    else steps.push({ label, area, index: steps.length });
    return steps;
  }, []);
  const versus = real === least ? '' : (real > least ? AREA.cardLess : AREA.cardMore)(AREA.realM2(real));
  const note = cited ? versus : proxy ? AREA.cardProxy(proxy) : AREA_SOURCES[src];
  return `<section class="sp-block"><h4>${AREA.cardFor(group, animal.pl).replace(/[.:]$/, '')}</h4><ol class="sp-space">${stops.map(({ label, area, index }) => `<li data-step="${index}"><b class="zu-num">${area}</b><span>${label}</span></li>`).join('')}</ol>${note ? `<p class="sp-note">${note}</p>` : ''}</section>`;
}

const COMPANY = { real: 'Uno por zoo', nessie: 'Una por zoo', elefante: 'En familia: 2 o más' };
const WILD = { CR: 'En peligro crítico', EN: 'En peligro', VU: 'Vulnerable', NT: 'Casi amenazada' };

function companyTag(id) {
  if (COMPANY[id]) return COMPANY[id];
  if (SOLO.has(id)) return 'Vive solo';
  if (LONERS.has(id)) return 'Mejor solo';
  if (GROUP_MIN[id] > 1) return 'En grupo de ' + GROUP_MIN[id] + ' o más';
  return SP[id].predator ? 'Solo o con los suyos' : 'Solo o acompañado';
}

function ladder(id, score) {
  const animal = SP[id], ideal = IDEALS[id];
  const comfort = [
    'suelo cómodo (' + Object.entries(animal.terr).map(([t, n]) => Math.round(n * 100) + '% ' + t).join(', ') + ')',
    animal.browse && 'un árbol dentro',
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
  const animal = SP[id], facts = GUIDE[id], home = facts.home.replace(/\.$/, '');
  const hunters = Object.keys(HUNTS).filter((k) => HUNTS[k].includes(id)).map((k) => SP[k].pl);
  const alerts = [hunters.length && 'No lo mezcles con ' + listEs(hunters) + ': pueden cazarlo.', PREDATION[id] ? 'Si comparte corral con una presa, se la come.' : HUNTS[id] && 'No lo mezcles con ' + listEs(HUNTS[id].map((k) => SP[k].pl)) + ': puede cazarlos.'].filter(Boolean);
  const tags = [
    animal.status && [ 'info', WILD[animal.status] + ' en la naturaleza' ],
    [ 'gente', companyTag(id) ],
    [ 'comida', facts.food.replace(/\.$/, '') ],
  ].filter(Boolean);
  return `<div class="sp" data-hab="${HAB_TONE[animal.hab] || 'green'}">
    <div class="sp-hero"><span class="sp-art"><img src="sprites/${id}.webp" alt=""></span><div class="sp-hero-text"><p class="sp-habitat">${facts.habitat}</p>
    <ul class="sp-tags">${tags.map(([icon, text]) => `<li>${svgI(icon, 18)}<span>${text}</span></li>`).join('')}</ul></div></div>
    <figure class="sp-fact"><figcaption>¿Sabías?</figcaption><blockquote>${facts.fact}</blockquote></figure>
    <p class="sp-want">${svgI('feliz', 22)}<span>${animal.d}</span></p>
    ${alerts.map((text) => `<p class="sp-alert">${svgI('miss', 20)}<span>${text}</span></p>`).join('')}
    <section class="sp-block"><h4>${home}</h4>${rangeMap(id, home)}</section>
    ${ladder(id, score)}
    ${spaceRow(id)}
  </div>`;
}
