/** La mesa: descansos, sesiones, experiencia, peticiones de tirada, tareas largas y el panel de la Narradora. */
import { ATRIBUTOS, DIFICULTADES, FUERZAS, HABILIDADES, ID, L, RUTA, SUGERIDO, cuantos } from "./config.mjs";
import { COSTES, grupoSale } from "./reglas.mjs";
import { gatitos, miGatito } from "./documentos.mjs";
import { BOTONES, PETICIONES, VISTAS, actorDe, avisar, boton, campo, caraDe, casilla, confirmar, crearTarjeta, datosDe, dialogo, esc, leer, lista, nota, otro, pedir, repintar, suyo, tarjeta } from "./tarjetas.mjs";
import { ajuste, compas, nombreDificultad, tirar } from "./tirada.mjs";
import { surtidoCrimsonfief } from "./crimsonfief.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
export const soloNarradora = fn => async (...a) => { if (!game.user.isGM) return avisar(L("avisos.soloNarradora")); return fn(...a); };
const elegirGatitos = (nombre, l, marcar = () => true, extra = a => cuantos("corazones", a.system.corazon.value)) => `<fieldset class="dk-quien"><legend>${esc(L("palabra.quienes"))}</legend>${l.map(a => casilla(nombre, `${a.name} (${extra(a)})`, marcar(a), a.id)).join("")}</fieldset>`;
const marcados = (b, n) => new FormData(b.form).getAll(n).map(id => game.actors.get(id)).filter(Boolean);
const sinGrupo = l => { if (!l.length) avisar(L("avisos.sinGrupo")); return !l.length; };

/* ---------- Descansos (53-54) ---------- */
/** Comer devuelve 1 punto de Corazón. También pasa media jornada: se puede volver a cuidar a cada uno. */
export const comida = soloNarradora(async () => {
  const l = gatitos(); if (sinGrupo(l)) return;
  const r = await dialogo(L("mesa.comida"), `<p>${esc(L("mesa.comidaTexto"))}</p>${elegirGatitos("a", l)}`, [boton("ok", L("mesa.comida"), "fa-bowl-food", (_e, b) => marcados(b, "a"), { default: true })], { icono: "fa-solid fa-bowl-food" });
  if (!r) return;
  const hechos = [];
  for (const a of r) {
    if (await a.curar(1)) hechos.push(L("mesa.masCorazon", { nombre: a.name, n: 1 }));
    if (a.system.heridas.some(h => h.tipo === 2)) await a.update({ "system.heridas": a.system.toObject().heridas.filter(h => h.tipo !== 2) }); // Dura hasta el próximo descanso (60).
  }
  for (const a of l) if (a.system.cuidado) await a.update({ "system.cuidado": false });
  await nota(L("mesa.comida"), hechos.length ? "" : L("mesa.nadieMejora"), { lista: hechos });
});
/** Una buena noche: +1 de Corazón y hechizos listos. En un sitio seguro y en buena compañía, además +1 de amiaustad. */
export const noche = soloNarradora(async () => {
  const l = gatitos(); if (sinGrupo(l)) return;
  const r = await dialogo(L("mesa.noche"), `<p>${esc(L("mesa.nocheTexto"))}</p>${elegirGatitos("a", l, a => !a.system.vela)}${casilla("segura", L("mesa.segura"))}`, [boton("ok", L("mesa.dormir"), "fa-moon", (_e, b) => ({ q: marcados(b, "a"), segura: b.form.elements.segura.checked }), { default: true })], { icono: "fa-solid fa-moon" });
  if (!r) return;
  const hechos = [];
  for (const a of l) {
    const duerme = r.q.includes(a), c = duerme ? await a.curar(1) : 0, m = duerme && r.segura ? await a.animar(1) : 0;
    await amanecer(a, duerme || a.system.vela, duerme);
    if (duerme || a.system.vela) hechos.push([a.name, c && L("mesa.uCorazon", { n: c }), m && L("mesa.uAmiaustad", { n: m }), L("mesa.uHechizos")].filter(Boolean).join(" · "));
  }
  await nota(L("mesa.amanece"), L("mesa.amaneceTexto"), { lista: hechos });
});
/** Lo que cambia al salir el sol: acaban los hechizos «hasta el amanecer», pasan los días de herida y se van los amuletos. */
async function amanecer(a, descansado, durmio) {
  const s = a.system, items = [];
  for (const i of a.de("hechizo")) { const u = {}; if (descansado && i.system.gastado) Object.assign(u, { "system.gastado": false, "system.gratis": false }); if (i.system.activo && ["alba", "antes"].includes(i.system.duracion)) u["system.activo"] = false; if (Object.keys(u).length) items.push({ _id: i.id, ...u }); }
  if (items.length) await a.updateEmbeddedDocuments("Item", items);
  const heridas = s.toObject().heridas.map(h => ({ ...h, dias: Math.max(0, h.dias - 1) })).filter(h => !(h.tipo === 2 && durmio) && !(h.tipo === 4 && h.dias === 0));
  await a.update({ "system.heridas": heridas, "system.cuidado": false, "system.vela": false, "system.corazon.extra": 0, "system.corazon.value": Math.min(s.corazon.value, s.corazon.max - s.corazon.extra), ...(durmio ? { "system.fuera": false } : {}) });
}
export const anochecer = soloNarradora(async () => {
  for (const a of game.actors.filter(a => a.system.corazon)) {
    const u = a.de("hechizo").filter(i => i.system.activo && ["anochecer", "antes"].includes(i.system.duracion)).map(i => ({ _id: i.id, "system.activo": false }));
    if (u.length) await a.updateEmbeddedDocuments("Item", u);
    if (a.system.cuidado) await a.update({ "system.cuidado": false });
  }
  await nota(L("mesa.anochece"), L("mesa.anocheceTexto"));
});
/** Una velada con amigos o un buen espectáculo suben la amiaustad (54). */
export const velada = soloNarradora(async () => {
  const l = gatitos(); if (sinGrupo(l)) return;
  const r = await dialogo(L("mesa.velada"), `<p>${esc(L("mesa.veladaTexto"))}</p>${elegirGatitos("a", l, () => true, a => cuantos("amiaustad", a.system.amiaustad.value))}`, [boton("ok", L("mesa.velada"), "fa-champagne-glasses", (_e, b) => marcados(b, "a"), { default: true })], { icono: "fa-solid fa-champagne-glasses" });
  if (!r) return;
  const hechos = [];
  for (const a of r) if (await a.animar(1)) hechos.push(L("mesa.masAmiaustad", { nombre: a.name, n: 1 }));
  await nota(L("mesa.velada"), hechos.length ? "" : L("mesa.nadieMejora"), { lista: hechos });
});
export const finEscena = soloNarradora(async () => {
  const vuelven = [];
  for (const a of gatitos()) { const u = {}; if (a.system.fuera) { u["system.fuera"] = false; vuelven.push(a.name); } if (a.system.ventaja) u["system.ventaja"] = 0; if (a.system.desventaja) u["system.desventaja"] = 0; if (Object.keys(u).length) await a.update(u); }
  await nota(L("mesa.finEscena"), vuelven.length ? L("mesa.vuelven") : L("mesa.finEscenaTexto"), { lista: vuelven });
});

/* ---------- Sesiones y aventuras (24, 42) ---------- */
export const nuevaSesion = soloNarradora(async () => {
  const l = gatitos(), regalos = []; if (sinGrupo(l)) return;
  for (const a of l) {
    await a.update({ "system.rasgoBien": false, "system.rasgoMal": false });
    if (a.infancia?.system.moneda) { await a.createEmbeddedDocuments("Item", [{ name: L("moneda.nombre"), type: "objeto", img: `${RUTA}/assets/iconos/moneda.svg`, system: { purrecioso: true, libre: true, pagina: 26, descripcion: `<p>${L("moneda.texto")}</p>` } }]); regalos.push(L("mesa.herencia", { nombre: a.name })); }
  }
  await nota(L("mesa.nuevaSesion"), L("mesa.nuevaSesionTexto"), { lista: regalos });
});
export const finSesion = soloNarradora(async () => {
  const l = gatitos(); if (sinGrupo(l)) return;
  const r = await dialogo(L("mesa.finSesion"), `<p>${esc(L("mesa.finSesionTexto"))}</p>${elegirGatitos("a", l, () => true, a => a.system.meta || L("mesa.sinMeta"))}<fieldset class="dk-quien"><legend>${esc(L("mesa.meta"))}</legend>${l.map(a => casilla("m", a.name, false, a.id)).join("")}</fieldset>${casilla("aventura", L("mesa.aventura"))}`,
    [boton("ok", L("mesa.repartir"), "fa-star", (_e, b) => ({ a: marcados(b, "a"), m: marcados(b, "m"), aventura: b.form.elements.aventura.checked }), { default: true })], { icono: "fa-solid fa-star", ancho: 520 });
  if (!r) return;
  const hechos = [];
  for (const a of r.a) {
    const n = 1 + (r.aventura || r.m.includes(a) ? 1 : 0), x = a.system.experiencia, u = { "system.experiencia.value": x.value + n, "system.experiencia.total": x.total + n };
    if (r.aventura) u["system.heridas"] = a.system.toObject().heridas.filter(h => h.dias > 0 && ![3].includes(h.tipo)); // Las que duran «hasta el final de la aventura» se curan (60).
    await a.update(u); hechos.push(L("mesa.masExperiencia", { nombre: a.name, n }));
  }
  await nota(L("mesa.finSesion"), r.aventura ? L("mesa.finAventura") : "", { lista: hechos });
});

/* ---------- Cosas entre gatitos ---------- */
/** Un abrazo: 1 de amiaustad por 1 de Corazón para un amigo; en una riña no se puede (54, 281). */
PETICIONES.abrazo = async ({ de, uuid }, usuario) => {
  const a = suyo(de, usuario), x = otro(uuid);
  if (game.combat?.started && game.combat.combatants.some(c => c.actor?.uuid === a.uuid)) throw new Error(L("avisos.enRina"));
  if (x.system.corazon.value >= x.system.corazon.max) throw new Error(L("avisos.lleno", { nombre: x.name }));
  if (!await a.gastarAmiaustad()) throw new Error(L("avisos.sinAmiaustad", { nombre: a.name }));
  await x.curar(1);
  await nota(L("accion.abrazar"), L("mesa.abrazo", { nombre: a.name, otro: x.name }), { actor: a });
};
const aQuien = async (titulo, texto, todos, icono, l = todos.filter(o => o.system.corazon.value < o.system.corazon.max)) => (todos.length && !l.length ? avisar(L("avisos.todosBien")) : l.length ? dialogo(titulo, `<p>${esc(texto)}</p>${campo(L("palabra.aQuien"), lista("uuid", Object.fromEntries(l.map(o => [o.uuid, `${o.name} (${o.system.corazon.value}/${o.system.corazon.max})`]))))}`, [boton("ok", titulo, icono, (_e, b) => b.form.elements.uuid.value, { default: true })], { icono: `fa-solid ${icono}` }) : avisar(L("avisos.sinCompas")));
export async function abrazar(a) { if (!a.system.amiaustad?.value) return avisar(L("avisos.sinAmiaustad", { nombre: a.name })); const u = await aQuien(L("accion.abrazar"), L("mesa.abrazarTexto"), compas(a), "fa-heart"); return u && pedir("abrazo", { de: a.uuid, uuid: u }); }
/** Cuidar (53): una tirada de Listo con éxito cura 1, una vez por media jornada. */
export async function cuidar(a) {
  const u = await aQuien(L("accion.cuidar"), L("mesa.cuidarTexto"), compas(a), "fa-kit-medical"), x = u && actorDe(u);
  if (!x) return;
  if (x.system.cuidado) return avisar(L("avisos.yaCuidado", { nombre: x.name }));
  return tirar(a, { atributo: "listo", atributos: ["listo"], habilidad: a.sabe("curar") ? "curar" : "", dificultad: 1, motivo: L("mesa.cuidarA", { nombre: x.name }), datos: { titulo: L("accion.cuidar"), cuidaA: u } });
}
PETICIONES.cuidado = async ({ id }, usuario) => {
  const m = tarjeta(id, "tirada"), d = datosDe(m), x = otro(d.cuidaA); suyo(d.uuid, usuario);
  if (d.aplicado) throw new Error(L("avisos.yaAplicado"));
  if (x.system.cuidado) throw new Error(L("avisos.yaCuidado", { nombre: x.name }));
  const n = await x.curar(1); await x.update({ "system.cuidado": true });
  await repintar(m, { aplicado: true, curado: L("mesa.masCorazon", { nombre: x.name, n }) });
};
BOTONES.cuidado = { puede: d => d.cuidaA && !d.aplicado && VISTAS.tirada(d).resultado === "exito" && (game.user.isGM || !!actorDe(d.uuid)?.isOwner), hacer: m => pedir("cuidado", { id: m.id }) };
/** El rasgo te mete en un lío: 1 de amiaustad para un compañero, una vez por sesión (24). */
PETICIONES.lio = async ({ de, uuid }, usuario) => {
  const a = suyo(de, usuario), x = otro(uuid);
  if (a.system.rasgoMal) throw new Error(L("avisos.rasgoUsado"));
  await a.update({ "system.rasgoMal": true }); await x.animar?.(1);
  await nota(L("accion.lio"), L("mesa.lio", { nombre: a.name, rasgo: a.system.rasgo, otro: x.name }), { actor: a });
};
export async function lio(a) {
  if (a.system.rasgoMal) return avisar(L("avisos.rasgoUsado"));
  const l = compas(a).filter(x => x.esGatito);
  if (!l.length) return avisar(L("avisos.sinCompas"));
  const u = await dialogo(L("accion.lio"), `<p>${esc(L("mesa.lioTexto", { rasgo: a.system.rasgo }))}</p>${campo(L("palabra.aQuien"), lista("uuid", Object.fromEntries(l.map(o => [o.uuid, `${o.name} (${o.system.amiaustad.value}/${o.system.amiaustad.max})`]))))}`, [boton("ok", L("accion.lio"), "fa-face-grin-beam-sweat", (_e, b) => b.form.elements.uuid.value, { default: true })]);
  return u && pedir("lio", { de: a.uuid, uuid: u });
}
/** Vender un objeto purrecioso: media moneda; comprarlo cuesta una (23). */
export async function vender(a, i) {
  if (!await confirmar(L("accion.vender"), L("mesa.venderTexto", { objeto: i.name }))) return;
  await a.update({ "system.monedas": a.system.monedas + 0.5 }); await i.delete();
  return nota(L("accion.vender"), L("mesa.vendido", { nombre: a.name, objeto: i.name }), { actor: a });
}
/** Dejar o prestar un objeto a otro gatito (23). */
PETICIONES.pasar = async ({ de, uuid, id }, usuario) => {
  const a = suyo(de, usuario), x = otro(uuid), i = a.items.get(id);
  if (!i || i.type !== "objeto") throw new Error(L("avisos.yaNoEsta"));
  const o = i.toObject(); delete o._id;
  await x.createEmbeddedDocuments("Item", [o]); await i.delete();
  await nota(L("accion.pasar"), L("mesa.pasado", { nombre: a.name, otro: x.name, objeto: o.name }), { actor: a });
};
export async function pasar(a, i) { const u = await aQuien(L("accion.pasar"), i.name, compas(a), "fa-hand-holding"); return u && pedir("pasar", { de: a.uuid, uuid: u, id: i.id }); }

/* ---------- Experiencia (42) ---------- */
export async function mejorar(a) {
  const s = a.system, x = s.experiencia.value, hueco = Number(ajuste("costeHueco")) || COSTES.hueco, l = [];
  for (const k of ATRIBUTOS) { const v = s.atributos[k] + 1; if (v <= 5) l.push({ g: "atributos", id: `atr:${k}`, t: `${L(`atr.${k}`)} ${v}`, c: COSTES.atributo(v) }); }
  l.push({ g: "mochila", id: "hueco", t: L("mejora.hueco"), c: hueco });
  for (const h of HABILIDADES.filter(h => !a.sabe(h))) l.push({ g: "habilidades", id: `hab:${h}`, t: L(`hab.${h}`), c: COSTES.habilidad });
  const p = game.packs.get(`${ID}.hechizos`), ya = new Set(a.de("hechizo").map(i => i.name)), indice = p ? await p.getIndex({ fields: ["system.senda", "system.nivel"] }) : [];
  for (const h of [...indice].filter(h => !ya.has(h.name))) l.push({ g: "hechizos", id: `hec:${h._id}`, t: `${h.name} (${L(`senda.${h.system.senda}`)}, ${h.system.nivel})`, c: COSTES.hechizo });
  const grupo = g => `<fieldset class="dk-mejoras"><legend>${esc(L(`mejora.${g}`))}</legend>${l.filter(q => q.g === g).sort((q, w) => (g === "atributos" ? 0 : q.t.localeCompare(w.t, "es"))).map(q => `<label class="${q.c > x ? "caro" : ""}"><input type="radio" name="que" value="${q.id}"${q.c > x ? " disabled" : ""}><span>${esc(q.t)}</span><b>${q.c}</b></label>`).join("")}</fieldset>`;
  const id = await dialogo(L("mejora.titulo", { n: x }), `<div class="dk-tienda">${["atributos", "mochila", "habilidades", "hechizos"].map(grupo).join("")}</div>`, [boton("ok", L("mejora.gastar"), "fa-star", (_e, b) => new FormData(b.form).get("que"), { default: true })], { icono: "fa-solid fa-star", ancho: 560 });
  const q = l.find(q => q.id === id);
  if (!q || a.system.experiencia.value < q.c) return;
  const ahora = a.system, [t, k] = q.id.split(":"), u = { "system.experiencia.value": a.system.experiencia.value - q.c };
  if (t === "atr") { u[`system.atributos.${k}`] = ahora.atributos[k] + 1; if (k === "mono") u["system.amiaustad.value"] = ahora.amiaustad.value + 1; else u["system.corazon.value"] = ahora.corazon.value + 1; } // Suben también los puntos (42).
  if (t === "hab") u["system.habilidades"] = [...ahora.habilidades, k];
  if (t === "hueco") u["system.huecos"] = ahora.huecos + 1;
  if (t === "hec") { const o = (await p.getDocument(k)).toObject(); delete o._id; await a.createEmbeddedDocuments("Item", [o]); }
  await a.update(u);
  return nota(L("mejora.hecho"), L("mejora.hechoTexto", { nombre: a.name, que: q.t, n: q.c }), { actor: a });
}

/* ---------- Pedir tiradas: normal, en grupo, enfrentada o tarea larga (50-52) ---------- */
export const pedirTirada = soloNarradora(async (previo = {}) => {
  const habs = [...HABILIDADES].sort((x, y) => L(`hab.${x}`).localeCompare(L(`hab.${y}`), "es"));
  const r = await dialogo(L("peticion.titulo"), `
    <div class="dk-dos">${campo(L("peticion.tipo"), lista("tipo", Object.fromEntries(["normal", "grupo", "enfrentada", "larga"].map(k => [k, L(`peticion.${k}`)])), previo.tipo))}${campo(L("palabra.dificultad"), lista("dificultad", Object.fromEntries([0, ...DIFICULTADES].map(d => [d, nombreDificultad(d)])), 1))}
    ${campo(L("palabra.atributo"), lista("atributo", Object.fromEntries(ATRIBUTOS.map(k => [k, L(`atr.${k}`)]))))}${campo(L("palabra.habilidad"), lista("habilidad", { "": L("palabra.ninguna"), ...Object.fromEntries(habs.map(h => [h, L(`hab.${h}`)])) }))}</div>
    ${campo(L("palabra.motivo"), `<input type="text" name="motivo" placeholder="${esc(L("peticion.motivoEj"))}">`)}
    <div data-t="larga" class="dk-dos" hidden>${campo(L("peticion.meta"), '<input type="number" name="meta" min="1" max="99" value="4">')}${campo(L("peticion.cada"), `<input type="text" name="cada" placeholder="${esc(L("peticion.cadaEj"))}">`)}${campo(L("peticion.limite"), '<input type="number" name="limite" min="0" max="99" value="0">')}</div>
    <p class="dk-pie" data-ayuda></p>`,
  [boton("ok", L("peticion.pedir"), "fa-bullhorn", (_e, b) => leer(b, "tipo", "dificultad", "atributo", "habilidad", "motivo", "meta", "cada", "limite"), { default: true })], {
    icono: "fa-solid fa-bullhorn", ancho: 540, render: (_e, d) => {
      const f = (d.element ?? d).querySelector("form"), ver = ev => { const t = f.elements.tipo.value; f.querySelector("[data-t=larga]").hidden = t !== "larga"; f.querySelector("[data-ayuda]").textContent = L(`peticion.${t}Texto`); if (ev?.target.name === "habilidad" && SUGERIDO[ev.target.value]) f.elements.atributo.value = SUGERIDO[ev.target.value]; };
      f.addEventListener("change", ver); ver();
    }
  });
  if (!r) return;
  return crearTarjeta("peticion", { ...r, dificultad: ["larga", "enfrentada"].includes(r.tipo) ? 0 : Number(r.dificultad), meta: Math.max(1, Number(r.meta) || 4), limite: Math.max(0, Number(r.limite) || 0), respuestas: [], cerrada: false }, { alias: L("narradora"), modo: "public" });
});
VISTAS.peticion = d => {
  const l = d.respuestas, suma = l.reduce((s, r) => s + r.exitos, 0), bien = l.filter(r => !d.dificultad || r.exitos >= d.dificultad).length, mejor = Math.max(0, ...l.map(r => r.exitos)), punteros = l.filter(r => r.exitos === mejor);
  const fin = d.tipo === "larga" ? (suma >= d.meta ? L("peticion.larga2", { n: l.length }) : d.limite && l.length >= d.limite ? L("peticion.largaMal") : "") : d.tipo === "grupo" && l.length > 1 ? L(grupoSale(bien, l.length) ? "peticion.grupoBien" : "peticion.grupoMal", { bien, total: l.length }) : d.tipo === "enfrentada" && l.length > 1 ? (punteros.length > 1 ? L("peticion.empate") : L("peticion.gana", { nombre: punteros[0].nombre })) : "";
  return { ...d, atrTexto: L(`atr.${d.atributo}`), habTexto: d.habilidad ? L(`hab.${d.habilidad}`) : "", tipoTexto: L(`peticion.${d.tipo}`), difTexto: d.tipo === "larga" ? L("peticion.metaTexto", { n: d.meta }) : nombreDificultad(d.dificultad), suma, pct: Math.min(100, (suma / d.meta) * 100), fin, filas: l.map(r => ({ ...r, bien: d.dificultad ? r.exitos >= d.dificultad : r.exitos > 0, texto: cuantos("exitos", r.exitos) })) };
};
PETICIONES.responder = async ({ id, r }, usuario) => {
  suyo(r.uuid, usuario);
  const m = tarjeta(id, "peticion"), d = datosDe(m), i = d.respuestas.findIndex(x => x.mensaje === r.mensaje || (d.tipo !== "larga" && x.uuid === r.uuid));
  const limpio = { mensaje: String(r.mensaje), uuid: String(r.uuid), nombre: String(r.nombre).slice(0, 80), img: String(r.img), exitos: Math.max(0, Math.min(4, Number(r.exitos) || 0)), triple: !!r.triple };
  if (i < 0) d.respuestas.push(limpio); else d.respuestas[i] = limpio;
  await repintar(m, { respuestas: d.respuestas });
};
const yaContesto = d => { const a = miGatito(); return d.tipo !== "larga" && !game.user.isGM && !!a && d.respuestas.some(r => r.uuid === a.uuid); };
const puedeResponder = (d, ...x) => (d => !d.cerrada && !(d.tipo === "larga" && (VISTAS.peticion(d).suma >= d.meta || (d.limite && d.respuestas.length >= d.limite))))(d, ...x) && !yaContesto(d);
BOTONES.responder = {
  puede: puedeResponder,
  async hacer(m, d, _x, ev) {
    const a = miGatito();
    if (!a) return avisar(L("avisos.sinGatito"));
    if (d.tipo !== "larga" && d.respuestas.some(r => r.uuid === a.uuid)) return avisar(L("avisos.yaTiro", { nombre: a.name }));
    await tirar(a, { atributo: d.atributo, habilidad: d.habilidad, dificultad: d.dificultad, fija: true, motivo: d.motivo, peticion: m.id }, { rapido: ev?.shiftKey });
  }
};
BOTONES.cerrarPeticion = { puede: d => game.user.isGM && !d.cerrada, hacer: m => repintar(m, { cerrada: true }) };

/* ---------- Extras al vuelo (65) ---------- */
export const nuevoExtra = soloNarradora(async () => {
  const r = await dialogo(L("mesa.nuevoExtra"), `${campo(L("palabra.nombre"), `<input type="text" name="nombre" value="${esc(L("mesa.extra"))}">`)}${campo(L("mesa.fuerza"), lista("fuerza", Object.fromEntries(Object.entries(FUERZAS).map(([k, [p, h, m, o]]) => [k, L("mesa.fuerzaTexto", { nombre: L(`fuerza.${k}`), p, h, m: m[0] === m[1] ? (k === "tremendo" ? L("mesa.oMas", { n: m[0] }) : m[0]) : `${m[0]}-${m[1]}`, o: o[0] === o[1] ? o[0] : `${o[0]}-${o[1]}` })])), "normal"))}<div class="dk-dos tres">${ATRIBUTOS.map(k => campo(L(`atr.${k}`), `<input type="number" name="${k}" min="1" max="9" value="2">`)).join("")}</div><p class="dk-pie" data-cuenta></p>`,
    [boton("ok", L("palabra.crear"), "fa-plus", (_e, b) => leer(b, "nombre", "fuerza", ...ATRIBUTOS), { default: true })], { render: (_e, d) => { const f = (d.element ?? d).querySelector("form"), ver = () => { const n = ATRIBUTOS.reduce((s, k) => s + (Number(f.elements[k].value) || 0), 0); f.querySelector("[data-cuenta]").textContent = L("mesa.cuenta", { n, total: FUERZAS[f.elements.fuerza.value][0] }); }; f.addEventListener("input", ver); ver(); } });
  if (!r) return;
  const at = Object.fromEntries(ATRIBUTOS.map(k => [k, Math.max(0, Math.min(9, Number(r[k]) || 1))]));
  const a = await Actor.implementation.create({ name: r.nombre.trim() || L("mesa.extra"), type: "extra", system: { atributos: at, corazon: { value: at.fuerte + at.listo } } });
  return a?.sheet.render({ force: true });
});
/** Quitar o dar puntos a los tokens elegidos, o al grupo si no hay ninguno. */
export const repartir = soloNarradora(async () => {
  const t = (canvas?.tokens?.controlled ?? []).map(t => t.actor).filter(a => a?.system?.corazon), l = t.length ? t : gatitos(); if (sinGrupo(l)) return;
  const r = await dialogo(L("mesa.repartirPuntos"), `<p>${esc(L("mesa.repartirTexto", { nombres: l.map(a => a.name).join(", ") }))}</p><div class="dk-dos">${campo(L("palabra.corazon"), '<input type="number" name="c" value="-1" min="-20" max="20">')}${campo(L("palabra.amiaustad"), '<input type="number" name="m" value="0" min="-20" max="20">')}</div>`, [boton("ok", L("palabra.aplicar"), "fa-heart-crack", (_e, b) => leer(b, "c", "m"), { default: true })]);
  if (!r) return;
  const c = Number(r.c) || 0, m = Number(r.m) || 0, hechos = [];
  for (const a of l) { const x = c < 0 ? -(await a.herir(-c)) : await a.curar(c); let y = 0; if (a.esGatito && m) { const v = Math.max(0, Math.min(a.system.amiaustad.max, a.system.amiaustad.value + m)); y = v - a.system.amiaustad.value; await a.update({ "system.amiaustad.value": v }); } if (x || y) hechos.push([a.name, x && L("mesa.uCorazon", { n: signo(x) }), y && L("mesa.uAmiaustad", { n: signo(y) })].filter(Boolean).join(" · ")); }
  if (hechos.length) await nota(L("mesa.repartirPuntos"), "", { lista: hechos });
});
const signo = n => (n > 0 ? n : `−${-n}`);

/* ---------- Panel ---------- */
const ACCIONES_PANEL = { pedirTirada: () => pedirTirada(), comida, noche, anochecer, velada, finEscena, nuevaSesion, finSesion, repartir, nuevoExtra, crimsonfief: () => surtidoCrimsonfief() };
export class Panel extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "dk-panel", classes: [ID, "dk-ventana", "dk-panel"], position: { width: 640, height: 720 }, window: { title: "DK.mesa.panel", icon: "fa-solid fa-book-open-reader", resizable: true },
    actions: { hacer(_e, el) { return ACCIONES_PANEL[el.dataset.que]?.(); }, abrirFicha(_e, el) { game.actors.get(el.dataset.id)?.sheet.render({ force: true }); }, abrirCompendio(_e, el) { game.packs.get(`${ID}.${el.dataset.pack}`)?.render({ force: true }); },
      async punto(_e, el) { const a = game.actors.get(el.dataset.id), d = Number(el.dataset.d); if (!a) return; if (el.dataset.que === "corazon") return d > 0 ? a.curar(1) : a.herir(1); return d > 0 ? a.animar(1) : a.gastarAmiaustad(1); } }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/panel.hbs`, scrollable: [""] } };
  async _prepareContext() {
    return { grupo: gatitos().map(a => ({ id: a.id, nombre: a.name, img: caraDe(a), s: a.system, infancia: a.infancia?.name ?? "", heridas: a.system.heridas.length, gastados: a.de("hechizo").filter(i => i.system.gastado).length, hechizos: a.de("hechizo").length, activos: a.de("hechizo").filter(i => i.system.activo).map(i => i.name).join(", "), rasgo: a.system.rasgo, bien: a.system.rasgoBien, mal: a.system.rasgoMal })),
      bloques: [["dia", [["comida", "fa-bowl-food"], ["noche", "fa-moon"], ["anochecer", "fa-cloud-sun"], ["velada", "fa-champagne-glasses"]]], ["juego", [["pedirTirada", "fa-bullhorn"], ["repartir", "fa-heart-crack"], ["finEscena", "fa-clapperboard"]]], ["sesion", [["nuevaSesion", "fa-sun"], ["finSesion", "fa-star"]]], ["preparar", [["nuevoExtra", "fa-user-plus"], ["crimsonfief", "fa-dungeon"]]]].map(([k, b]) => ({ nombre: L(`panel.${k}`), botones: b.map(([que, icono]) => ({ que, icono, texto: L(`panel.b.${que}`), ayuda: L(`panel.t.${que}`) })) })),
      packs: ["extras", "tablas", "hechizos", "objetos", "infancias", "reglas"].map(k => ({ k, nombre: L(`pack.${k}`) })) };
  }
}
let panel;
export const abrirPanel = soloNarradora(async () => (panel ??= new Panel()).render({ force: true }));
let reloj;
export const refrescarPanel = () => { if (!panel?.rendered) return; clearTimeout(reloj); reloj = setTimeout(() => panel.render(), 60); };
