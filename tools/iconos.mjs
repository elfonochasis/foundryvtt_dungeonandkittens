// Genera assets/iconos a partir de game-icons.net (CC BY 3.0): el dibujo en tinta sobre una mancha de color. Uso: node tools/iconos.mjs
import fs from "node:fs";
import { createRequire } from "node:module";
import { Lamina, TINTA } from "./tinta.mjs";
import { slug } from "./slug.mjs";
import { HECHIZOS } from "../contenido/hechizos.mjs";
import { SENDAS } from "../module/config.mjs";
import { ICONO_OBJETO, objetosTodos } from "./objetos.mjs";
import { EXTRAS } from "../contenido/extras.mjs";
const G = createRequire(import.meta.url)("@iconify-json/game-icons/icons.json"), D = new URL("../assets/iconos/", import.meta.url).pathname;
fs.rmSync(D, { recursive: true, force: true }); fs.mkdirSync(D, { recursive: true });
const usados = new Set();
const dibujo = n => { const i = G.icons[n] ?? G.icons[G.aliases?.[n]?.parent]; if (!i) throw new Error(`No existe el icono ${n}`); usados.add(n); return i.body.replace(/currentColor/g, TINTA); };
let k = 0;
function icono(archivo, n, color, redondo = false) {
  const l = new Lamina(128, 128, 900 + ++k);
  if (redondo) l.pon(`<circle cx="64" cy="64" r="58" fill="${color}" stroke="${TINTA}" stroke-width="5"/><circle cx="64" cy="64" r="58" fill="none" stroke="#f6c453" stroke-width="2.4"/>`);
  else l.mancha(64, 64, 57, 56, color, 4, 11, 0.045);
  l.pon(`<g transform="translate(${redondo ? 24 : 22} ${redondo ? 24 : 22}) scale(${(redondo ? 80 : 84) / 512})">${dibujo(n)}</g>`);
  fs.writeFileSync(`${D}${archivo}.svg`, l.svg());
}
const COLOR = { fuerte: "#f0877f", listo: "#7fa9e6", mono: "#8ed07f", oro: "#f6c453", papel: "#f6e3bd", rosa: "#f0a3c4" };
const HECHIZO = { "Slipper Patrol": "boots", "Earthworks": "dig-hole", "Loud Speaker": "megaphone", "Cat Haven": "bed", "First Aid": "heart-plus", "Long Night": "night-sky", "Blessing of Honor": "laurel-crown", "Fearless": "lion", "Heart Charm": "heart-necklace", "Words of Wisdom": "conversation", "Endless Feed": "meal", "Sense Trouble": "nose-side", "Leather Apron": "leather-armor", "Slice and Dice": "sharp-axe", "Safety at Work": "miner", "Summon Tools": "toolbox", "Quick Fix": "auto-repair", "Animate Object": "table", "The Color of Grass": "high-grass", "Treating Beasts": "sitting-dog", "Leave no Trace": "paw-print", "Quick as a Flash": "lightning-trio", "Bug Swarm": "bee", "Talk to Trees": "oak", "Clean and Tidy": "broom", "Cat’s Eyes": "cat", "Sound & Vision": "musical-notes", "Enchanting Voice": "sing", "Balancing Cat": "tightrope", "Care": "hearts", "Preserving Resources": "canned-fish", "Breathe Under Water": "bubbles", "Talk to Beasts": "talk", "Long View": "spyglass", "Hide Things": "swap-bag", "Feel the Path": "trail" };
for (const h of HECHIZOS) icono(`hechizo-${slug(h[0])}`, HECHIZO[h[1]], COLOR[SENDAS[h[2]]]);
for (const n of new Set(objetosTodos().map(o => ICONO_OBJETO(o.nombre)))) icono(`objeto-${n}`, n, COLOR.papel);
const COL = { rivales: "#ef8a6a", neutrales: "#f2d38b", amigos: "#9fd3a4" };
for (const e of EXTRAS) { const n = ["hurón", "weasel"].includes(e[11]) ? "squirrel" : e[11]; icono(`extra-${slug(e[0])}`, n === "cat" ? "hollow-cat" : n, COL[e[13]], true); }
for (const [a, n, c, r] of [["extra", "hollow-cat", "#f2d38b", true], ["infancia", "baby-face", COLOR.oro], ["hechizo", "fairy-wand", "#c9a6ea"], ["objeto", "swap-bag", COLOR.papel], ["moneda", "crown-coin", COLOR.oro], ["tabla", "rolling-dices", COLOR.papel], ["tirada", "paw", COLOR.oro],
  ["fuera", "sleepy", "#e6a0a0"], ["herido", "bandage-roll", "#f3e6c8"], ["ayudado", "thumb-up", "#9fd3a4"], ["estorbado", "thumb-down", "#ef8a6a"]]) icono(a, n, c, r);
const autores = G.info?.author?.name ?? "game-icons.net";
fs.writeFileSync(`${D}LICENCIA.txt`, `Iconos de https://game-icons.net (${autores}), licencia CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/).\nRecoloreados y puestos sobre una mancha de color por tools/iconos.mjs.\n\n${[...usados].sort().join("\n")}\n`);
console.log(fs.readdirSync(D).length, "archivos");
