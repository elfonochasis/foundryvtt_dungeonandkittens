// Genera assets/iconos a partir de game-icons.net (CC BY 3.0): el dibujo en tinta sobre una mancha de color. Uso: node tools/iconos.mjs
import fs from "node:fs";
import { createRequire } from "node:module";
import { Lamina } from "./tinta.mjs";
import { slug } from "./slug.mjs";
import { HECHIZOS } from "../contenido/hechizos.mjs";
import { SENDAS } from "../module/config.mjs";
import { ICONO_OBJETO, objetosTodos } from "./objetos.mjs";
import { EXTRAS } from "../contenido/extras.mjs";
const G = createRequire(import.meta.url)("@iconify-json/game-icons/icons.json"), D = new URL("../assets/iconos/", import.meta.url).pathname;
fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
const usados = new Set();
const dibujo = (n, color) => { const i = G.icons[n] ?? G.icons[G.aliases?.[n]?.parent]; if (!i) throw new Error(`No existe el icono ${n}`); usados.add(n); return i.body.replace(/currentColor/g, color); };
let k = 0;
function icono(archivo, n, color, redondo = false) {
  const l = new Lamina(128, 128, 900 + ++k);
  // Papel de la hoja oficial, línea ocre a mano y la tinta en el color de cada cosa.
  l.trazo(l.curva(Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2, r = 57 * (1 + l.n(-0.03, 0.03)); return [64 + Math.cos(a) * r, 64 + Math.sin(a) * r]; })), "#fdf7e4", 5, "#cb9867");
  l.pon(`<g transform="translate(${redondo ? 24 : 22} ${redondo ? 24 : 22}) scale(${(redondo ? 80 : 84) / 512})">${dibujo(n, color)}</g>`);
  fs.writeFileSync(`${D}${archivo}.svg`, l.svg());
}
const COLOR = { fuerte: "#c9372f", listo: "#3f66b0", mono: "#3b8a3f", oro: "#b9741c", papel: "#6b4a2f" };
const HECHIZO = { "Slipper Patrol": "boots", "Earthworks": "dig-hole", "Loud Speaker": "megaphone", "Cat Haven": "bed", "First Aid": "heart-plus", "Long Night": "night-sky", "Blessing of Honor": "laurel-crown", "Fearless": "lion", "Heart Charm": "heart-necklace", "Words of Wisdom": "conversation", "Endless Feed": "meal", "Sense Trouble": "nose-side", "Leather Apron": "leather-armor", "Slice and Dice": "sharp-axe", "Safety at Work": "miner", "Summon Tools": "toolbox", "Quick Fix": "auto-repair", "Animate Object": "table", "The Color of Grass": "high-grass", "Treating Beasts": "sitting-dog", "Leave no Trace": "paw-print", "Quick as a Flash": "lightning-trio", "Bug Swarm": "bee", "Talk to Trees": "oak", "Clean and Tidy": "broom", "Cat’s Eyes": "cat", "Sound & Vision": "musical-notes", "Enchanting Voice": "sing", "Balancing Cat": "tightrope", "Care": "hearts", "Preserving Resources": "canned-fish", "Breathe Under Water": "bubbles", "Talk to Beasts": "talk", "Long View": "spyglass", "Hide Things": "swap-bag", "Feel the Path": "trail" };
for (const h of HECHIZOS) icono(`hechizo-${slug(h[0])}`, HECHIZO[h[1]], COLOR[SENDAS[h[2]]]);
for (const n of new Set(objetosTodos().map(o => ICONO_OBJETO(o.nombre)))) icono(`objeto-${n}`, n, COLOR.papel);
const COL = { rivales: "#8e2f22", neutrales: "#6b4a2f", amigos: "#2f6f45" };
const INFANCIA = { "Joven noble": "crown", "Gatito de campo": "wheat", "Gatito mercader": "backpack", "Hijo de soldado": "visored-helm", "Miauprendiz": "spanner", "Gatito abandonado": "hood", "Miaugo": "pointy-hat", "Gatito ululante": "evil-bat", "Miaulobo": "wolf-howl", "Miaumia": "mummy-head", "Gastaña": "oak-leaf", "Gatito del futuro": "astronaut-helmet", "Cachorro": "sitting-dog", "Gorrioncillo": "sparrow", "Mapache": "raccoon-head", "Osezno": "bear-head", "Pez gatito": "tropical-fish", "Ericito": "hedgehog" };
for (const [n, i] of Object.entries(INFANCIA)) icono(`infancia-${slug(n)}`, i, "#6a4596");
for (const e of EXTRAS) { const n = ["hurón", "weasel"].includes(e[11]) ? "squirrel" : e[11]; icono(`extra-${slug(e[0])}`, n === "cat" ? "hollow-cat" : n, COL[e[13]], true); }
for (const [a, n, c, r] of [["extra", "hollow-cat", "#6b4a2f", true], ["infancia", "baby-face", COLOR.oro], ["hechizo", "fairy-wand", "#6a4596"], ["objeto", "swap-bag", COLOR.papel], ["moneda", "crown-coin", COLOR.oro], ["tabla", "rolling-dices", COLOR.papel], ["tirada", "paw", COLOR.oro],
  ["fuera", "sleepy", "#8e2f22"], ["herido", "bandage-roll", "#c9372f"], ["ayudado", "thumb-up", "#2f6f45"], ["estorbado", "thumb-down", "#8e2f22"]]) icono(a, n, c, r);
const autores = G.info?.author?.name ?? "game-icons.net";
fs.writeFileSync(`${D}LICENCIA.txt`, `Iconos de https://game-icons.net (${autores}), licencia CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/).\nRecoloreados y puestos sobre un disco de papel por tools/iconos.mjs.\n\n${[...usados].sort().join("\n")}\n`);
console.log(fs.readdirSync(D).length, "archivos");
