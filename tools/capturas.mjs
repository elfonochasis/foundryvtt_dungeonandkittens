// Pinta las plantillas reales con datos de los compendios y hace las capturas de docs/capturas/. Avisa de textos cortados.
// Uso: node tools/capturas.mjs [carpeta]   Variables: CHROMIUM, FA (Font Awesome), ARTE (recortes del PDF, solo para mirar en local), SOLO, ESCALA.
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { chromium } from "playwright-core";
import { cargar, director, esperar, leerPack, pintar, pulsar, simulador as sim } from "../tests/simulador.mjs";
import { slug } from "./slug.mjs";
const raiz = path.resolve(new URL("..", import.meta.url).pathname), salida = path.resolve(process.argv[2] ?? `${raiz}/docs/capturas`), ARTE = process.env.ARTE;
fs.mkdirSync(salida, { recursive: true });
const B = await cargar();
if (ARTE) game.settings.set("x", "arte", { listo: true, version: 2 });
const arte = (d, n) => { const s = slug(n); if (ARTE && fs.existsSync(`${ARTE}/${s}.webp`)) { d.img = `/dungeonandkittens-manual/${s}.webp`; (d.prototypeToken ??= {}).texture = { src: `/dungeonandkittens-manual/${s}-cara.webp` }; } return d; };
const abs = h => h.replace(/(src|href)="(systems|dungeonandkittens-manual)\//g, '$1="/$2/');
const G = (n, inf) => new B.DKActor(arte(structuredClone(leerPack("gatitos").find(a => a.name === n)), inf ?? n)), X = n => new B.DKActor(arte(structuredClone(leerPack("extras").find(a => a.name === n)), n));
const P = (m, k, x) => pulsar(B.prepararMensaje, m, k, x), ultimo = () => game.messages.contents.at(-1), token = a => ({ actor: a, name: a.name }), D = (...d) => sim.dados.push(...d);

const misty = G("Misty", "Miaugo"), bibi = G("Bibi", "Gastaña"), caramel = G("Caramel", "Gatito mercader"), blunk = G("Blunk", "Miauprendiz"), grizzle = G("Grizzle");
await misty.update({ "system.corazon.value": 4, "system.experiencia": { value: 5, total: 11 }, "system.meta": "Encontrar a Milena, la archimiauga", "system.rasgoBien": true, "system.monedas": 1.5, "system.notas": "<p>Se fue de la Ciudad Rascador con el fantasma de su profesor pisándole la cola. No se fía de los perros del Desguace.</p>" });
{ const h = misty.de("hechizo"); await h[0].update({ "system.gastado": true, "system.activo": true }); await h[2].update({ "system.gastado": true }); }
await misty.createEmbeddedDocuments("Item", [{ name: "Capa irrompible que se camufla en cualquier sitio", type: "objeto", img: "systems/dungeonandkittens/assets/iconos/objeto-cape.svg", system: { cofre: true } }]);
await bibi.herir(5); await caramel.update({ "system.heridas": [{ id: "a", tipo: 3, dias: 0 }, { id: "b", tipo: 5, dias: 3 }], "system.corazon.value": 0, "system.fuera": true });
const brutus = X("Brutus, jefe de la manada"), guardia = X("Guardia real"), albino = X("Cocodrilo albino"), nuevo = new B.DKActor({ name: "Gatito nuevo", type: "gatito" });
const largo = G("Blunk", "Miauprendiz"); await largo.update({ name: "Sgt. Pepper Rumbabba de Todos los Tejados", "system.atributos": { fuerte: 5, listo: 5, mono: 5 }, "system.corazon.value": 10, "system.amiaustad.value": 5 });

const T = {};
D(2, 5, 6, 1); await B.tirar(misty, { habilidad: "curar", dificultad: 3, motivo: "Vendar a Bibi antes de que vuelvan los guardias" }, { rapido: true }); T.tirada = ultimo();
sim.respuestas.push(misty.purreciosos[1].id); D(3); await P(T.tirada, "relanzar", { i: 1 });
D(1, 1, 5); await B.tirar(misty, { atributo: "mono", dificultad: 3, motivo: "Convencer al barquero" }, { rapido: true }); T.parcial = ultimo();
D(5, 5, 5); await B.lanzar(misty, misty.de("hechizo").find(h => h.name.startsWith("Hablar")), { rapido: true }); T.hechizo = ultimo();
game.combat = new B.DKCombat([misty, bibi, brutus]); sim.respuestas.push({ tipo: "colmillos", sorpresa: false, quienes: [] }); await game.combat.startCombat(); await esperar(); T.inicio = ultimo();
game.user.targets = [token(brutus)]; D(1, 2, 6); await B.atacar(misty, { rapido: true }); T.ataque = ultimo();
D(1, 4, 4); await B.defenderse(misty, { rapido: true }); T.defensa = ultimo(); await P(T.defensa, "guardar");
await B.crearTarjeta("herida", { uuid: bibi.uuid, nombre: "Bibi", img: B.caraDe(bibi), tipo: 0 }, { actor: bibi }); T.herida = ultimo();
sim.respuestas.push({ tipo: "larga", dificultad: "1", atributo: "listo", habilidad: "cacharrear", motivo: "Construir una balsa con chatarra", meta: "12", cada: "una hora de trabajo", limite: "0" }); await B.pedirTirada(); T.larga = ultimo();
for (const [a, d] of [[misty, [1, 2, 5]], [grizzle, [3, 3, 3]], [blunk, [1, 2, 6]]]) { D(...d); await B.tirar(a, { atributo: "listo", dificultad: 0, peticion: T.larga.id }, { rapido: true }); }
sim.respuestas.push({ q: [misty, blunk], segura: true }); const guardado = game.actors.contents.map(a => [a, a.system.toObject()]); const rand = Math.random; Math.random = () => 0.42; T.crimson = null; Math.random = rand; sim.respuestas.length = 0; void guardado;

const nucleo = `*{box-sizing:border-box} body{margin:0;background:#26303a;font:14px Signika,sans-serif;color:#eee}
button{display:flex;align-items:center;justify-content:center;gap:4px;height:32px;width:100%;padding:0 8px;background:#333;color:#eee;border:1px solid #777;border-radius:4px;font-size:14px;line-height:1}
input[type=text],input[type=number],select{height:32px;width:100%;padding:0 8px;background:rgba(0,0,0,.2);color:#eee;border:1px solid #777;border-radius:4px}
h1,h2,h3{margin:0 0 .5rem;font-weight:bold;border-bottom:1px solid #999;color:#ccc} ul,ol{margin:.5em 0;padding-left:20px} li{margin-bottom:.5em} p{margin:.5em 0} img{border:1px solid #000;max-width:100%} fieldset{border:1px solid #999;border-radius:4px;padding:8px} label{display:block}
.application{display:flex;flex-direction:column;position:relative;border-radius:6px;overflow:hidden} .window-header{display:flex;align-items:center;height:36px;padding:0 8px;flex:none} .window-title{flex:1} .window-content{flex:1;display:flex;flex-direction:column;padding:16px;overflow:hidden;min-height:0} .window-content>*{min-height:0} .form-footer{display:flex;gap:8px}
.chat{display:grid;gap:10px;align-content:start} .chat-message{padding:8px;border:2px solid #888} prose-mirror{display:block} [hidden]{display:none!important} .message-header{display:flex;justify-content:space-between;margin-bottom:6px}`;
const pagina = c => `<!DOCTYPE html><meta charset="utf-8"><base href="/"><style>@layer core{${nucleo}}</style><link rel="stylesheet" href="/fa/css/all.min.css"><style>@import url("/systems/dungeonandkittens/styles/dungeonandkittens.css") layer(system);</style><style>${ARTE ? `:root{${fs.readdirSync(ARTE).filter(f => !f.includes("-cara")).map(f => `--dk-p-${f.slice(0, -5)}:url("/dungeonandkittens-manual/${f}")`).join(";")}}` : ""}</style><body class="${ARTE ? "dk-con-arte" : ""}">${abs(c)}`;
const ventana = (clases, titulo, w, h, cuerpo) => `<form class="application dungeonandkittens ${clases}" style="width:${w}px;${h ? `height:${h}px` : ""}"><header class="window-header"><span class="window-title">${titulo}</span></header><section class="window-content">${cuerpo}</section></form>`;
const hoja = async (C, d, w, h, op = {}) => { const x = new C(d); Object.assign(x, op); return ventana(`dk-ventana dk-personaje ${C === B.HojaGatito ? "dk-gatito" : "dk-extra"} ${op.editando ? "dk-editando" : ""}`, d.name, w, h, pintar("templates/gatito.hbs", await x._prepareContext({}))); };
const item = async (d, w = 540, h = 620, op = {}) => { const i = new B.DKItem(d); const x = new B.HojaObjeto(i); Object.assign(x, op); return ventana("dk-ventana dk-objeto", i.name, w, h, pintar("templates/objeto.hbs", await x._prepareContext({}))); };
const app = async (o, t, c, titulo, w, h) => ventana(`dk-ventana ${c}`, titulo, w, h, pintar(`templates/${t}.hbs`, await o._prepareContext()));
const chat = l => `<div class="chat" style="width:300px">${l.map(m => `<li class="chat-message message dk-mensaje" data-id="${m.id}" style="list-style:none"><header class="message-header"><h4 class="message-sender" style="margin:0">${m._source.speaker?.alias ?? ""}</h4><time>hace 1 min</time></header><div class="message-content">${m.content}</div></li>`).join("")}</div>`;
const sobran = {}; for (const m of Object.values(T).filter(Boolean)) sobran[m.id] = [...m.content.matchAll(/data-dk="([\w-]+)"/g)].map(x => x[1]).filter(k => B.BOTONES[k]?.puede && !B.BOTONES[k].puede(m.flags.dungeonandkittens.datos, m, { i: 0 }));
const dlg = async (f, w) => { sim.respuestas.push(null); await f(); const o = sim.ultimoDialogo; return ventana("dk-dialogo", o.window.title, o.position?.width ?? w, 0, `<div class="dialog-form"><div class="dialog-content">${o.content}</div><footer class="form-footer">${o.buttons.map(b => `<button type="button" class="${b.default ? "default" : ""}"><i class="${b.icon}"></i>${b.label}</button>`).join("")}</footer></div>`); };
const cr = new B.Creacion({ actor: nuevo }), docs = await cr.docs(), inf = docs.infancias.find(i => i.name === "Miaulobo"); Object.assign(cr.e, { nombre: "Schrödinger", infancia: inf.id, atributos: { fuerte: 4, listo: 2, mono: 1 }, habilidades: ["bufar"], hechizos: [docs.hechizos[1].id, docs.hechizos[4].id], rasgo: "Cabezota" });
const combate = game.combat; game.combat = null; const portada = await hoja(B.HojaGatito, misty, 900, 860);
const flotas = s => `<div style="display:flex;gap:16px;padding:16px;align-items:start;flex-wrap:wrap">${s}</div>`;
const escenas = {
  portada: [`<div style="display:flex;gap:22px;padding:22px;align-items:start">${portada}${chat([T.tirada, T.hechizo])}</div>`, 1266, 904],
  hoja: [await hoja(B.HojaGatito, misty, 900, ARTE ? 4300 : 3420), 900, ARTE ? 4300 : 3420], editar: [await hoja(B.HojaGatito, misty, 900, 3500, { editando: true }), 900, 3500], estrecha: [await hoja(B.HojaGatito, misty, 560, 3900), 560, 3900],
  largo: [await hoja(B.HojaGatito, largo, 900, 720), 900, 720], nueva: [await hoja(B.HojaGatito, nuevo, 900, 860), 900, 860], caido: [await hoja(B.HojaGatito, caramel, 900, 860), 900, 860], pregen: [await hoja(B.HojaGatito, grizzle, 900, 720), 900, 720],
  extra: [await hoja(B.HojaExtra, brutus, 860, 2150), 860, 2150], extra2: [await hoja(B.HojaExtra, albino, 860, 800), 860, 800],
  creacion: [await app(cr, "creacion", "dk-creacion", "Crear un gatito", 880, 3150), 880, 3150], panel: [await app(new B.Panel(), "panel", "dk-panel", "El libro de la Narradora", 640, 1250), 640, 1250],
  objetos: [flotas(`${await item(structuredClone(leerPack("hechizos").find(h => h.name === "Primeros auxilios")), 500, 470)}${await item(structuredClone(leerPack("infancias").find(h => h.name === "Osezno")), 540, 760)}${await item(structuredClone(leerPack("objetos").find(h => h.name === "Hacha de leñador")), 500, 470)}`), 1620, 800],
  chat: [flotas([[T.tirada, T.parcial], [T.hechizo, T.herida], [T.ataque, T.defensa], [T.larga, T.inicio]].map(chat).join("")), 1290, 10],
  dialogos: [flotas(`${await dlg(() => B.tirar(misty, { habilidad: "curar" }))}${await dlg(() => B.pedirTirada())}${await dlg(() => B.noche())}`), 1580, 10],
  dialogos2: [flotas(`${await dlg(async () => { await misty.update({ "system.experiencia.value": 5 }); return B.mejorar(misty); })}${await dlg(() => B.nuevoExtra())}${await dlg(() => new B.DKCombat([misty, bibi, brutus]).startCombat())}`), 1640, 10]
};
game.combat = combate; escenas.rina = [await hoja(B.HojaGatito, misty, 900, 900), 900, 900];
const MIME = { ".css": "text/css", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2" };
const servidor = http.createServer((q, s) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  if (u.startsWith("/v/")) { s.setHeader("content-type", "text/html"); return s.end(pagina(escenas[u.slice(3)][0])); }
  const f = u.startsWith("/fa/") ? path.join(process.env.FA ?? `${raiz}/node_modules/@fortawesome/fontawesome-free`, u.slice(4)) : u.startsWith("/dungeonandkittens-manual/") ? path.join(ARTE ?? "/nada", path.basename(u)) : path.join(raiz, u.replace("/systems/dungeonandkittens/", "/"));
  if (!fs.existsSync(f)) { s.statusCode = 404; if (!u.includes("favicon")) console.log("404", u); return s.end(); }
  s.setHeader("content-type", MIME[path.extname(f)] ?? "application/octet-stream"); s.end(fs.readFileSync(f));
}).listen(0);
const nav = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ["--no-sandbox"] }), p = await nav.newPage({ deviceScaleFactor: Number(process.env.ESCALA ?? 1.5) }), solo = process.env.SOLO?.split(",");
let avisos = 0;
for (const [n, [, width, height]] of Object.entries(escenas)) {
  if (solo && !solo.includes(n)) continue;
  await p.setViewportSize({ width, height: height === 10 ? 1000 : height });
  await p.goto(`http://127.0.0.1:${servidor.address().port}/v/${n}`); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(s => {
    for (const m of document.querySelectorAll("[data-id]")) { for (const k of s[m.dataset.id] ?? []) for (const b of m.querySelectorAll(`[data-dk="${k}"]`)) if (!("dkFijo" in b.dataset)) b.remove(); else b.disabled = true; }
    for (const g of document.querySelectorAll(".dk-botones")) if (!g.children.length) g.remove();
    for (const f of document.querySelectorAll(".dk-personaje .dk-figura")) if (/manual/.test(f.firstElementChild.src)) { const i = f.firstElementChild, c = document.createElement("canvas"); c.width = c.height = 24; const g = c.getContext("2d"); g.drawImage(i, 0, 0, 24, 24); const d = g.getImageData(0, 0, 24, 24).data; f.classList.toggle("dk-marco", [0, 23, 145, 166].filter(k => d[k * 4 + 3] < 40).length < 3); } else f.classList.remove("dk-marco");
    for (const el of document.querySelectorAll(".dk-nombre")) { let t = innerWidth < 720 ? 130 : 190; const w = el.parentElement.clientWidth; do { el.style.setProperty("font-size", `${t}px`, "important"); t -= 4; } while (!(el.scrollWidth <= w + 1) && t > 30); }
  }, sobran);
  await p.waitForTimeout(400);
  const mal = await p.evaluate(() => { const r = []; for (const e of document.querySelectorAll("button,span,h1,h2,h3,h4,b,p,input,select,li,em,small")) { if (!e.offsetParent || getComputedStyle(e).display === "inline") continue; const t = String(e.matches("input,select") ? e.value : e.textContent).trim().slice(0, 40); if (e.scrollWidth > e.clientWidth + 3 && t && !e.querySelector("svg") && !e.closest("svg") && !e.matches(".dk-lanzar, .dk-oculto")) r.push(`cortado ${e.className || e.tagName}: ${t}`); if (t && parseFloat(getComputedStyle(e).fontSize) < 12) r.push(`pequeño ${e.className || e.tagName}: ${t}`); } for (const e of document.querySelectorAll(".window-content > *, .dk-torre, .dk-crear, .dk-tablero, .dk-ficha")) if (e.scrollWidth > e.clientWidth + 1) r.push(`scroll horizontal en ${e.className}`); return [...new Set(r)]; });
  if (mal.length) { avisos += mal.length; console.log(n, "→", mal.slice(0, 8)); }
  await p.screenshot({ path: `${salida}/${n}.jpg`, type: "jpeg", quality: 84, ...(height === 10 ? { clip: { x: 0, y: 0, width, height: await p.evaluate(() => Math.ceil(document.querySelector("body > div").getBoundingClientRect().height)) } } : {}) });
}
await nav.close(); servidor.close();
console.log(`Capturas en ${salida}. Avisos: ${avisos}`);
process.exit(0);
