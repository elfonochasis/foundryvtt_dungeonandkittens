/** Convierte contenido/ en documentos de Foundry. Lo usan el compilador, las pruebas y las capturas. */
import fs from "node:fs";
import { createHash } from "node:crypto";
import { SENDAS } from "../module/config.mjs";
import { INFANCIAS } from "../contenido/infancias.mjs";
import { HECHIZOS } from "../contenido/hechizos.mjs";
import { EXTRAS, GRUPOS, PREGENERADOS } from "../contenido/extras.mjs";
import { GRUPOS_TABLA, TABLAS } from "../contenido/tablas.mjs";
import { PAGINAS } from "../contenido/reglas.mjs";
import { ICONO_OBJETO, objetosTodos } from "./objetos.mjs";
import { slug } from "./slug.mjs";

const T = JSON.parse(fs.readFileSync(new URL("../lang/es.json", import.meta.url), "utf8")).DK, R = "systems/dungeonandkittens/assets";
const id = s => createHash("sha256").update(s).digest("base64").replace(/[^A-Za-z0-9]/g, "").slice(0, 16);
const doc = (col, d, clave) => { const _id = id(`${col}:${clave}`); return { _id, _key: `!${col}!${_id}`, flags: {}, ownership: { default: 0 }, _stats: { coreVersion: "13.351", systemId: "dungeonandkittens" }, ...d }; };
const carpetas = (tipo, o, pack) => Object.entries(o).map(([k, name], i) => doc("folders", { name, type: tipo, sorting: "m", sort: (i + 1) * 100, color: null, folder: null, description: "" }, `${pack}:${k}`));
const p = t => (t ? `<p>${t}</p>` : "");
const inf = ([name, original, categoria, pagina, texto, g, go, gt, objetos, x = {}]) => ({ name, type: "infancia", img: `${R}/iconos/infancia-${slug(name)}.svg`, system: { original, categoria, pagina, descripcion: p(texto), gatributo: { nombre: g, original: go, texto: p(gt) }, objetos: objetos.map(([nombre, original, arma]) => ({ nombre, original, arma: !!arma })), moneda: !!x.moneda, huecos: x.huecos ?? 0, hechizos: x.hechizos ?? 0, aElegir: x.aElegir ?? 0 } });
const hec = ([name, original, senda, nivel, duracion, texto, efecto = ""]) => ({ name, type: "hechizo", img: `${R}/iconos/hechizo-${slug(name)}.svg`, system: { original, senda, nivel, duracion, efecto, pagina: { fuerte: 39, listo: 40, mono: 41 }[SENDAS[senda]], descripcion: p(texto) } });
const limpio = n => n.replace(/^\*/, "");
const obj = (nombre, pagina, original = "", de = "") => ({ name: limpio(nombre), type: "objeto", img: `${R}/iconos/objeto-${ICONO_OBJETO(limpio(nombre))}.svg`, system: { purrecioso: true, arma: nombre.startsWith("*"), pagina, original, descripcion: de ? p(de) : "" } });
const dentro = (l, duenio) => l.map((o, i) => { const d = doc("items", { effects: [], folder: null, sort: (i + 1) * 100, ...o }, `${duenio}:${i}:${o.name}`); return { ...d, _key: `!actors.items!${id(`actors:${duenio}`)}.${d._id}` }; });
const unHechizo = o => { const h = HECHIZOS.find(h => h[1] === o); if (!h) throw new Error(`Hechizo ${o}`); return hec(h); };

function extra([name, original, pagina, descripcion, fuerte, listo, mono, corazon, habs, hechizos, objetos, _icono, grupo, bando], i) {
  const img = `${R}/iconos/extra-${slug(name)}.svg`, disposition = { rivales: -1, neutrales: 0, amigos: 1 }[bando];
  const items = dentro([...(hechizos === "todos" ? HECHIZOS.map(h => h[1]) : hechizos).map(unHechizo), ...objetos.map(o => obj(o, pagina))], `extra:${name}`);
  return doc("actors", { name, type: "extra", img, folder: id(`folders:extras:${grupo}`), sort: (i + 1) * 100, effects: [], items, prototypeToken: { name, disposition, texture: { src: img }, bar1: { attribute: "corazon" }, bar2: { attribute: null }, displayBars: 20, displayName: 20 },
    system: { original, pagina, descripcion, bando, atributos: { fuerte, listo, mono }, corazon: { value: corazon, tope: corazon === fuerte + listo ? null : corazon, extra: 0 }, habilidades: habs.split(" ").filter(Boolean) } }, `extra:${name}`);
}
function pregenerado(g, i) {
  const f = INFANCIAS.find(x => x[0] === g.infancia), [fuerte, listo, mono] = g.atributos, img = `${R}/iconos/infancia-${slug(g.infancia)}.svg`;
  const petate = Object.entries(T.petate).filter(([k]) => k !== "titulo").map(([, name]) => ({ name, type: "objeto", img: `${R}/iconos/objeto.svg`, system: { purrecioso: false, pagina: 23 } }));
  return doc("actors", { name: g.nombre, type: "gatito", img, folder: null, sort: (i + 1) * 100, effects: [], items: dentro([inf(f), ...g.hechizos.map(unHechizo), ...g.objetos.map(([n, o]) => obj(n, f[3], o)), ...petate], `gatito:${g.nombre}`),
    prototypeToken: { name: g.nombre, actorLink: true, disposition: 1, texture: { src: img.replace(".svg", ".svg") }, bar1: { attribute: "corazon" }, bar2: { attribute: "amiaustad" }, displayBars: 20, displayName: 30 },
    system: { creado: true, rasgo: g.rasgo, atributos: { fuerte, listo, mono }, corazon: { value: fuerte + listo, tope: null, extra: 0 }, amiaustad: { value: mono }, habilidades: g.habilidades } }, `gatito:${g.nombre}`);
}
function tabla([grupo, nombre, original, pagina, dado, filas], i) {
  const _id = id(`tables:${grupo}:${nombre}`);
  return { ...doc("tables", { name: nombre, img: `${R}/iconos/tabla.svg`, description: p(`${original}, pág. ${pagina}.`), formula: dado, replacement: true, displayRoll: true, folder: id(`folders:tablas:${grupo}`), sort: (i + 1) * 100, flags: { dungeonandkittens: { clave: `${grupo}.${nombre}` } },
    results: filas.map(([a, b, t], j) => { const r = id(`resultado:${grupo}:${nombre}:${j}`); return { _id: r, _key: `!tables.results!${_id}.${r}`, type: "text", name: "", description: t, img: null, weight: b - a + 1, range: [a, b], drawn: false, flags: {} }; }) }, `${grupo}:${nombre}`), _id, _key: `!tables!${_id}` };
}
export function compendios() {
  const varios = (l, col = "items") => l.map((o, i) => doc(col, { effects: [], folder: null, sort: (i + 1) * 100, ...o }, `${o.type}:${o.name}`));
  const jid = id("journal:reglas");
  return {
    gatitos: PREGENERADOS.map(pregenerado),
    infancias: [...carpetas("Item", { reino: T.categoria.reino, raros: T.categoria.raros, animales: T.categoria.animales }, "infancias"), ...varios(INFANCIAS.map(i => ({ ...inf(i), folder: id(`folders:infancias:${i[2]}`) })))],
    hechizos: [...carpetas("Item", T.senda, "hechizos"), ...varios(HECHIZOS.map(h => ({ ...hec(h), folder: id(`folders:hechizos:${h[2]}`) })))],
    objetos: varios(objetosTodos().sort((a, b) => a.nombre.localeCompare(b.nombre, "es")).map(o => obj((o.arma ? "*" : "") + o.nombre, o.pagina, o.original, `De ${o.de}.`))),
    extras: [...carpetas("Actor", GRUPOS, "extras"), ...EXTRAS.map(extra)],
    tablas: [...carpetas("RollTable", GRUPOS_TABLA, "tablas"), ...TABLAS.map(tabla)],
    reglas: [{ ...doc("journal", { name: "Reglas y ayuda", folder: null, sort: 0, pages: PAGINAS.map(([name, content], i) => { const x = id(`pagina:${name}`); return { _id: x, _key: `!journal.pages!${jid}.${x}`, name, type: "text", title: { show: true, level: 1 }, text: { content, format: 1 }, sort: (i + 1) * 100, ownership: { default: -1 }, flags: {} }; }) }, "reglas"), _id: jid, _key: `!journal!${jid}` }]
  };
}
