/** Todos los objetos purreciosos del manual y el icono que les toca. */
import { INFANCIAS } from "../contenido/infancias.mjs";
import { EXTRAS, PREGENERADOS } from "../contenido/extras.mjs";
const REGLAS = [
  [/ropa|traje|pijama|uniforme|blusa|tabardo|chaqueta|chubasquero/i, "clothes"], [/champ|jab[oó]n|crema|brillantina|b[aá]lsamo|perfume/i, "soap"], [/bast[oó]n|escoba|palo/i, "walking-boot"], [/especias|salsa|sal(ero)|polvo/i, "salt-shaker"], [/ostentoso|joya|anillo|medall|cadena de alc|talism|amuleto|tiara|corona/i, "gem-necklace"],
  [/reclamo|cuerno|flauta/i, "flute"], [/barrita|comida|gatuch|bellota|embutido|caramelo|az[uú]car/i, "wrapped-sweet"], [/sombrero|gorra|casco|tocado|boina/i, "pointy-hat"], [/pa[nñ]uelo|bufanda|cinta/i, "ninja-heroic-stance"], [/baratija/i, "swap-bag"], [/balanza/i, "scales"], [/br[uú]jula/i, "compass"], [/reloj|hora/i, "pocket-watch"],
  [/armadura|coraza|peto|cota/i, "breastplate"], [/lanza|pica\b|alabarda/i, "spears"], [/pipa/i, "smoking-pipe"], [/llave(s)? inglesa|herramient|alicate|mult[ií]metro|analizador|tool/i, "spanner"], [/lupa|gafas|monocul/i, "spectacles"], [/delantal/i, "leather-armor"], [/aceit/i, "oil-drum"],
  [/capucha|capa/i, "cape"], [/cuerda|cordel|gancho|anzuelo|red para/i, "rope-coil"], [/cuchillo|navaja|daga|estilete|machete/i, "bowie-knife"], [/libr|cuaderno|libreta|recetas|gu[ií]a|ejemplar/i, "spell-book"], [/varita/i, "fairy-wand"], [/t[eé] de|taza/i, "coffee-cup"], [/tarot/i, "card-pick"], [/espejo|espejito/i, "mirror-mirror"],
  [/cepillo|peine/i, "comb"], [/bota|zapatilla/i, "boots"], [/m[aá]scara/i, "domino-mask"], [/cascabel/i, "ringing-bell"], [/pincel|l[aá]pi|pintura|tintero|papel/i, "pencil-brush"], [/coj[ií]n|almohada|alfombr/i, "pillow"], [/l[aá]tigo|cadena/i, "whip"], [/estatuilla/i, "stone-bust"], [/arco/i, "high-shot"], [/caldero|cuchar/i, "cauldron"],
  [/prism[aá]|catalejo/i, "spyglass"], [/foto|retrato/i, "photo-camera"], [/comunicador|micr[oó]fono/i, "walkie-talkie"], [/collar/i, "dog-bowl"], [/paraguas/i, "umbrella"], [/tocadiscos|organillo|shamisen|gaita|trompeta|vhs/i, "music-spell"], [/bal[oó]n|yoy[oó]|malabares/i, "soccer-ball"], [/humo|ahumador/i, "smoke-bomb"], [/mapa/i, "treasure-map"], [/cinta americana/i, "scotland"], [/monociclo/i, "unicycle"],
  [/hacha/i, "wood-axe"], [/pecera|petaca|licor/i, "round-bottom-flask"], [/flotador/i, "life-buoy"], [/faro|linterna|l[aá]mpara/i, "flashlight"], [/dardo|pincho|bichos/i, "thrown-daggers"], [/espada|estoque/i, "broadsword"], [/martillo|garrote|pico/i, "claw-hammer"], [/dientes/i, "sharp-smile"], [/botiqu[ií]n|ant[ií]doto|vend/i, "first-aid-kit"], [/bols|maleta|mochila|paraguas/i, "knapsack"], [/llave/i, "key"], [/calculadora/i, "abacus"], [/piedra/i, "rune-stone"], [/paloma/i, "dove"], [/grillo/i, "long-antennae-bug"], [/guante/i, "gloves"], [/armas/i, "crossed-swords"], [/plomada/i, "weight"]
];
const CAMBIO = { "walking-boot": "wizard-staff", "ninja-heroic-stance": "rolled-cloth", scotland: "measure-tape" };
export const ICONO_OBJETO = nombre => { const n = REGLAS.find(([r]) => r.test(nombre))?.[1] ?? "swap-bag"; return CAMBIO[n] ?? n; };
const limpio = n => n.replace(/^\*/, "");
export function objetosTodos() {
  const l = new Map(), pon = (nombre, original, arma, pagina, de) => { const k = limpio(nombre); if (!l.has(k)) l.set(k, { nombre: k, original: original ?? "", arma: !!arma || nombre.startsWith("*"), pagina, de }); };
  for (const i of INFANCIAS) for (const [n, o, a] of i[8]) pon(n, o, a, i[3], i[0]);
  for (const p of PREGENERADOS) for (const [n, o] of p.objetos) pon(n, o, false, 12, p.nombre);
  for (const e of EXTRAS) for (const n of e[10]) pon(n, "", false, e[2], e[0]);
  return [...l.values()];
}
