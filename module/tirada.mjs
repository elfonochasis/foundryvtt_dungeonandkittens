/** Tiradas (16, 45-52): el diálogo, los dados y todo lo que se puede hacer después desde la tarjeta. */
import { ATAQUE, ATRIBUTOS, DEFENSA, DIFICULTADES, HABILIDADES, ID, L, SUGERIDO, cuantos } from "./config.mjs";
import { conAmiaustad, cuantosDados, esExito, exitosDe, hayTriple, resultado } from "./reglas.mjs";
import { modosMensaje } from "./compat.mjs";
import { gatitos, miGatito } from "./documentos.mjs";
import { BOTONES, PETICIONES, VISTAS, actorDe, avisar, boton, campo, caraDe, crearTarjeta, dado6, datosDe, dialogo, esMio, esc, lista, nota, otro, pedir, pintar, repintar, suyo, tarjeta } from "./tarjetas.mjs";

export const ajuste = k => game.settings.get(ID, k);
/** Reglas para los más pequeños (277): 1 lo mínimo, 2 con triples, 3 con relanzar, 4 todo. */
export const nivelReglas = () => Number(ajuste("reglas")) || 4;
export const nombreDificultad = d => L(`dificultad.d${d}`);
export const rina = () => (game.combat?.started ? game.combat : null);
export const tipoRina = () => rina()?.getFlag(ID, "tipo") ?? null;

/** Motivos de ventaja y desventaja que el sistema ya conoce. `fijo` no se puede quitar. */
function circunstancias(a, { habilidad }) {
  const s = a.system, l = [];
  if (habilidad && a.sabe(habilidad)) l.push({ id: "habilidad", signo: 1, nombre: L(`hab.${habilidad}`), marcado: true });
  if (s.ventaja > 0) l.push({ id: "ayuda", signo: 1, nombre: L("tirada.ayuda"), marcado: true });
  if (a.esGatito && s.rasgo && !s.rasgoBien) l.push({ id: "rasgo", signo: 1, nombre: L("tirada.rasgo", { rasgo: s.rasgo }) });
  if (a.esGatito && a.infancia) l.push({ id: "gatributo", signo: 1, nombre: L("tirada.gatributo", { nombre: a.infancia.system.gatributo.nombre }) });
  l.push({ id: "favor", signo: 1, nombre: L("tirada.favor"), ejemplo: L("tirada.favorEj") });
  if (s.desventajaHerida) l.push({ id: "herida", signo: -1, nombre: L("tirada.herida"), marcado: true });
  if (s.desventaja > 0) l.push({ id: "estorbo", signo: -1, nombre: L("tirada.estorbo"), marcado: true });
  l.push({ id: "contra", signo: -1, nombre: L("tirada.contra"), ejemplo: L("tirada.contraEj") });
  return l;
}

/**
 * Lanza una tirada. Opciones: atributo, habilidad, dificultad (0 = abierta), motivo, modo (accion, hechizo, ataque, defensa, estorbo, huir, rendirse),
 * atributos y habilidades permitidos, fija (no se cambia la dificultad), datos extra para la tarjeta y peticion a la que responde.
 */
export async function tirar(a, o = {}, { rapido = false } = {}) {
  if (!a?.isOwner) return avisar(L("avisos.sinGatito"));
  if (a.system.fuera && !o.aunqueFuera) return avisar(L("avisos.fuera", { nombre: a.name }));
  if (a.system.inutil) return avisar(L("avisos.inutil", { nombre: a.name }));
  const nivel = nivelReglas(), ultimo = ajuste("ultima") ?? {};
  const e = {
    modo: "accion", motivo: "", dificultad: ultimo.dificultad ?? 1, ...o,
    atributos: o.atributos ?? ATRIBUTOS, habilidad: o.habilidad ?? ""
  };
  if (e.habilidades?.length < 5 && !e.habilidad) e.habilidad = e.habilidades.find(h => a.sabe(h)) ?? "";
  e.atributo = o.atributo ?? (SUGERIDO[e.habilidad] && e.atributos.includes(SUGERIDO[e.habilidad]) ? SUGERIDO[e.habilidad] : [...e.atributos].sort((x, y) => a.system.atributos[y] - a.system.atributos[x])[0]);
  if (nivel < 4) { e.dificultad = e.modo === "hechizo" ? e.dificultad : ["ataque", "defensa"].includes(e.modo) ? 0 : 1; e.fija = true; }
  let marcados = circunstancias(a, e).filter(c => c.marcado).map(c => c.id), visibilidad;
  if (nivel < 4) marcados = [];
  if (!rapido) {
    const r = await preguntar(a, e, nivel);
    if (!r) return null;
    Object.assign(e, { atributo: r.atributo, habilidad: r.habilidad, dificultad: r.dificultad, motivo: r.motivo });
    marcados = r.marcados; visibilidad = r.visibilidad;
    if (!e.fija) await game.settings.set(ID, "ultima", { dificultad: e.dificultad });
  }
  const c = circunstancias(a, e).filter(x => marcados.includes(x.id)), mas = c.filter(x => x.signo > 0), menos = c.filter(x => x.signo < 0);
  const n = cuantosDados(mas.length, menos.length), roll = await new Roll(`${n}d6`).evaluate(), dados = roll.dice[0].results.map(r => ({ v: r.result }));
  const cambios = {};
  if (marcados.includes("ayuda")) cambios["system.ventaja"] = a.system.ventaja - 1;
  if (marcados.includes("estorbo")) cambios["system.desventaja"] = a.system.desventaja - 1;
  if (marcados.includes("rasgo")) cambios["system.rasgoBien"] = true;
  if (Object.keys(cambios).length) await a.update(cambios);
  const datos = {
    uuid: a.uuid, nombre: a.name, img: caraDe(a), modo: e.modo, motivo: e.motivo, atributo: e.atributo, valor: a.system.atributos[e.atributo], habilidad: e.habilidad, sabe: a.sabe(e.habilidad),
    dados, dificultad: e.dificultad, fija: !!e.fija, mas: mas.map(x => x.nombre), menos: menos.map(x => x.nombre), usadas: [], amiaustad: 0, quien: [], decision: "", nivel, peticion: e.peticion ?? "", ...e.datos
  };
  const m = await crearTarjeta("tirada", datos, { actor: a, rolls: [roll], modo: visibilidad });
  if (e.modo !== "accion" || rina()) await anotarAccion(a, e.modo);
  if (e.peticion) await informar(m);
  return m;
}

async function preguntar(a, e, nivel) {
  const permitidas = e.habilidades ?? HABILIDADES, ordena = (x, y) => L(`hab.${x}`).localeCompare(L(`hab.${y}`), "es");
  const cuerpo = await pintar("dialogo-tirada", {
    e, nivel, completo: nivel >= 4, atributos: ATRIBUTOS.filter(k => e.atributos.includes(k)).map(k => ({ k, v: a.system.atributos[k], sel: k === e.atributo })),
    sabidas: permitidas.filter(h => a.sabe(h)).sort(ordena), otras: permitidas.filter(h => !a.sabe(h)).sort(ordena), dificultades: [0, ...DIFICULTADES].map(d => ({ d, nombre: nombreDificultad(d), sel: d === e.dificultad })),
    circunstancias: circunstancias(a, e), modos: modosMensaje()
  });
  const recoger = f => {
    const v = new FormData(f), h = v.get("habilidad") ?? "", marcados = v.getAll("c").filter(x => x !== "habilidad");
    if (h && a.sabe(h)) marcados.push("habilidad");
    return { atributo: v.get("atributo") ?? e.atributo, habilidad: h, dificultad: e.fija ? e.dificultad : Number(v.get("dificultad") ?? e.dificultad), motivo: String(v.get("motivo") ?? "").trim(), marcados, visibilidad: v.get("visibilidad") };
  };
  return dialogo(e.titulo ?? L("tirada.titulo", { nombre: a.name }), cuerpo, [boton("ok", L("tirada.lanzar"), "fa-dice", (_e, b) => recoger(b.form), { default: true })], {
    icono: "fa-solid fa-dice", ancho: 500,
    render: (_e, d) => {
      const raiz = d.element ?? d, f = raiz.querySelector("form") ?? raiz.closest?.("form") ?? raiz, sale = f.querySelector(".dk-cuantos");
      const ver = tocada => {
        const h = f.elements.habilidad?.value ?? "", s = SUGERIDO[h];
        if (tocada === "habilidad" && s && e.atributos.includes(s)) { const q = f.querySelector(`[name=atributo][value=${s}]`); if (q) q.checked = true; }
        const r = recoger(f), signo = x => circunstancias(a, { habilidad: h }).find(c => c.id === x)?.signo ?? 0, n = nivel < 4 ? 3 : cuantosDados(r.marcados.filter(x => signo(x) > 0).length, r.marcados.filter(x => signo(x) < 0).length);
        if (sale) { sale.dataset.n = n; sale.querySelector("b").textContent = n; for (const [i, x] of [...sale.querySelectorAll("i")].entries()) x.hidden = i >= n; }
      };
      f.addEventListener("change", ev => ver(ev.target.name)); ver();
    }
  });
}

/* ---------- La tarjeta ---------- */

/** Cuentas de una tirada a partir de sus datos guardados. */
export function cuentas(d) {
  const v = d.dados.map(x => x.v), propios = exitosDe(v, d.valor), exitos = conAmiaustad(propios, d.amiaustad), triple = d.nivel >= 2 && hayTriple(v);
  return { propios, exitos, triple, resultado: resultado(exitos, d.dificultad) };
}
VISTAS.tirada = d => {
  const c = cuentas(d), clave = d.modo === "hechizo" ? (c.resultado === "exito" ? "hechizoSi" : "hechizoNo") : d.modo === "ataque" ? (c.exitos ? "ataque" : "ataqueNo") : d.modo === "defensa" ? "defensa" : d.decision || c.resultado;
  return {
    ...d, ...c, clave, habTexto: d.habilidad ? L(`hab.${d.habilidad}`) : "", atrTexto: L(`atr.${d.atributo}`), difTexto: nombreDificultad(d.dificultad), titulo: d.titulo || (d.habilidad ? L(`hab.${d.habilidad}`) : L(`atr.${d.atributo}`)),
    caras: d.dados.map((x, i) => ({ ...x, i, bien: esExito(x.v, d.valor) })), rotulo: L(`resultado.${clave}`), explica: L(`explica.${clave}`), exitosTexto: cuantos("exitos", c.exitos),
    motivos: [...d.mas.map(t => ({ t, mas: true })), ...d.menos.map(t => ({ t }))], notas: [...d.usadas.map(u => L("tirada.uso", { de: u.de, a: u.a, nombre: u.nombre })), ...d.quien.map(q => L("tirada.puso", { nombre: q }))],
    anulan: d.modo === "ataque" && d.anulados ? cuantos("anulados", d.anulados) : "", dano: Math.max(0, c.exitos - (d.anulados ?? 0))
  };
};
const abierta = d => !d.decision && !d.aplicado;

/** De dónde puede salir un dado repetido (47): objetos purreciosos, gatributo, la descripción de un extra o una buena idea. */
export function fuentes(a, d) {
  const usadas = new Set(ajuste("relanzarVarios") ? [] : d.usadas.map(u => u.id)), l = a.purreciosos.map(i => ({ id: i.id, nombre: i.name, clase: "objeto", arma: i.system.arma }));
  const g = a.infancia?.system.gatributo.nombre;
  if (g) l.push({ id: "gatributo", nombre: g, clase: "gatributo" });
  if (!a.esGatito) l.push({ id: "descripcion", nombre: L("tirada.descripcion"), clase: "gatributo" });
  l.push({ id: "idea", nombre: L("tirada.idea"), clase: "idea" });
  const deArma = d.modo === "ataque" && d.rina === "garras";
  return l.filter(x => !usadas.has(x.id)).sort((x, y) => (deArma ? Number(!!y.arma) - Number(!!x.arma) : 0));
}
BOTONES.relanzar = {
  puede: d => d.nivel >= 3 && abierta(d) && esMio(d.uuid),
  async hacer(m, d, { i }) {
    const a = actorDe(d.uuid), x = d.dados[i];
    if (!a || !x) return;
    const l = fuentes(a, d);
    const id = await dialogo(L("tirada.relanzar", { n: x.v }), `<p>${esc(L("tirada.relanzarCon"))}</p><div class="dk-fuentes">${l.map((f, k) => `<label class="dk-fuente ${f.clase}"><input type="radio" name="fuente" value="${esc(f.id)}"${k ? "" : " checked"}><span>${esc(f.nombre)}</span></label>`).join("")}</div>`,
      [boton("ok", L("tirada.relanzarBoton"), "fa-rotate-right", (_e, b) => b.form.elements.fuente.value ?? new FormData(b.form).get("fuente"), { default: true })], { icono: "fa-solid fa-rotate-right", ancho: 420 });
    const f = l.find(q => q.id === id);
    if (!f) return;
    const v = await dado6(), ahora = datosDe(m);
    ahora.usadas.push({ id: f.id, nombre: f.nombre, de: ahora.dados[i].v, a: v });
    ahora.dados[i] = { v, otra: true };
    await repintar(m, { dados: ahora.dados, usadas: ahora.usadas });
    await informar(m);
  }
};
/** Un punto de amiaustad, propio o de un compañero, es un éxito más (54). */
PETICIONES.amiaustad = async ({ id, uuid }, usuario) => {
  const a = suyo(uuid, usuario), m = tarjeta(id, "tirada"), d = datosDe(m);
  if (!abierta(d) || cuentas(d).exitos >= 4) throw new Error(L("avisos.tope"));
  if (!await a.gastarAmiaustad()) throw new Error(L("avisos.sinAmiaustad", { nombre: a.name }));
  await repintar(m, { amiaustad: d.amiaustad + 1, quien: [...d.quien, a.name] });
  await informar(m, true);
};
BOTONES.amiaustad = {
  puede: d => d.nivel >= 4 && abierta(d) && cuentas(d).exitos < 4 && !!pagador(d), // Los rivales no tienen Amiaustad.
  async hacer(m, d) {
    const a = pagador(d);
    if (!a) return avisar(L("avisos.sinGatito"));
    if (!a.system.amiaustad.value) return avisar(L("avisos.sinAmiaustad", { nombre: a.name }));
    await pedir("amiaustad", { id: m.id, uuid: a.uuid });
  }
};
/** Paga quien tira si es tuyo; si no, tu gatito. */
function pagador(d) {
  const a = actorDe(d.uuid);
  if (a?.isOwner && a.esGatito) return a;
  const mio = miGatito();
  return mio?.esGatito && a?.esGatito ? mio : null;
}
/** Menos éxitos que dificultad (49): la jugadora elige. */
for (const k of ["conformarse", "complicarse"]) BOTONES[k] = {
  puede: d => abierta(d) && d.modo !== "hechizo" && cuentas(d).resultado === "parcial" && esMio(d.uuid),
  hacer: m => repintar(m, { decision: k })
};

/* ---------- Riñas (59) ---------- */
export const blancos = () => [...(game.user.targets ?? [])].filter(t => t.actor?.system?.corazon).map(t => ({ uuid: t.actor.uuid, nombre: t.name ?? t.actor.name }));
export async function atacar(a, { rapido = false } = {}) {
  let tipo = tipoRina();
  if (!tipo) tipo = await dialogo(L("rina.queRina"), `<p>${esc(L("rina.queRinaTexto"))}</p>`, [boton("colmillos", L("rina.colmillos"), "fa-teeth-open", () => "colmillos", { default: true }), boton("garras", L("rina.garras"), "fa-hand-back-fist", () => "garras")]);
  if (!ATAQUE[tipo]) return null;
  const b = blancos();
  if (!b.length) avisar(L("avisos.sinBlanco"));
  const R = ATAQUE[tipo];
  return tirar(a, { modo: "ataque", titulo: L("rina.ataqueDe", { tipo: L(`rina.${tipo}`) }), atributos: R.atributos, habilidades: R.habilidades ?? HABILIDADES, habilidad: R.habilidades ? undefined : ["bufar", "encantar", "labia", "culete", "calma"].find(h => a.sabe(h)), dificultad: 0, fija: true, datos: { titulo: L("rina.ataqueDe", { tipo: L(`rina.${tipo}`) }), rina: tipo, blancos: b, anulados: 0, dadoA: [] } }, { rapido });
}
export const defenderse = (a, o = {}) => tirar(a, { modo: "defensa", titulo: L("accion.defender"), atributos: DEFENSA.atributos, habilidades: DEFENSA.habilidades, dificultad: 0, fija: true, datos: { titulo: L("accion.defender") } }, o);
export const estorbar = (a, o = {}) => tirar(a, { modo: "estorbo", titulo: L("accion.estorbar"), dificultad: 1, fija: true, datos: { titulo: L("accion.estorbar"), blancos: blancos() } }, o);
export const huir = (a, o = {}) => tirar(a, { modo: "huir", titulo: L("accion.huir"), atributo: "listo", atributos: ["listo"], habilidad: "culete", dificultad: 1, datos: { titulo: L("accion.huir") } }, o);
export const rendirse = (a, o = {}) => tirar(a, { modo: "rendirse", titulo: L("accion.rendirse"), atributo: "mono", atributos: ["mono"], habilidad: "encantar", dificultad: 1, datos: { titulo: L("accion.rendirse") } }, o);
const anotarAccion = async (a, modo) => {
  const k = { ataque: "atacar", estorbo: "estorbar", defensa: "defender", hechizo: "hechizo", accion: "interactuar", huir: "moverse", rendirse: "interactuar" }[modo], c = rina()?.combatants.find(c => c.actor?.uuid === a.uuid);
  if (c && k) await pedir("anotar", { id: c.id, accion: k });
};

/** La reserva de defensa del bando atacado absorbe éxitos (59, 63-64). */
PETICIONES.absorber = async ({ id }) => {
  const m = tarjeta(id, "tirada"), d = datosDe(m), c = rina();
  if (!c || !abierta(d)) throw new Error(L("avisos.sinDefensa"));
  const lado = c.ladoDe(d.uuid) === "gatitos" ? "rivales" : "gatitos", reserva = c.reserva[lado], faltan = cuentas(d).exitos - (d.anulados ?? 0), n = Math.min(reserva, faltan);
  if (n <= 0) throw new Error(L("avisos.sinDefensa"));
  await c.setFlag(ID, `reserva.${lado}`, reserva - n);
  await repintar(m, { anulados: (d.anulados ?? 0) + n });
};
const ladoAtacado = d => (rina()?.ladoDe(d.uuid) === "gatitos" ? "rivales" : "gatitos");
BOTONES.absorber = {
  puede: d => d.modo === "ataque" && abierta(d) && !!rina() && rina().reserva[ladoAtacado(d)] > 0 && cuentas(d).exitos > (d.anulados ?? 0) && (game.user.isGM || ladoAtacado(d) === "gatitos"),
  hacer: m => pedir("absorber", { id: m.id })
};
PETICIONES.golpear = async ({ id, uuid }, usuario) => {
  const m = tarjeta(id, "tirada"), d = datosDe(m), a = otro(uuid);
  suyo(d.uuid, usuario);
  if (d.modo !== "ataque" || d.aplicado) throw new Error(L("avisos.yaAplicado"));
  const n = await a.herir(Math.max(0, cuentas(d).exitos - (d.anulados ?? 0)));
  await repintar(m, { aplicado: true, dadoA: [{ uuid, nombre: a.name, n }] });
  if (n && a.system.corazon.value === 0) await caer(a, d.rina);
};
BOTONES.golpear = {
  puede: d => d.modo === "ataque" && !d.aplicado && cuentas(d).exitos > (d.anulados ?? 0) && esMio(d.uuid),
  hacer(m, d, { uuid }) {
    const u = uuid || blancos()[0]?.uuid;
    return u ? pedir("golpear", { id: m.id, uuid: u }) : avisar(L("avisos.sinBlanco"));
  }
};
BOTONES.deshacer = {
  puede: d => game.user.isGM && d.aplicado && d.dadoA?.length > 0,
  async hacer(m, d) { for (const x of d.dadoA) await actorDe(x.uuid)?.curar(x.n); await repintar(m, { aplicado: false, dadoA: [] }); }
};
/** Quedarse a 0 (60). En una riña de garras se tira la herida; los extras simplemente quedan fuera. */
export async function caer(a, tipo) {
  if (tipo === "garras" && a.esGatito) return crearTarjeta("herida", { uuid: a.uuid, nombre: a.name, img: caraDe(a), tipo: 0 }, { actor: a });
  return nota(L("rina.fuera", { nombre: a.name }), L(tipo === "garras" ? "rina.fueraGarras" : tipo === "colmillos" ? "rina.fueraColmillos" : "rina.fueraTexto"), { actor: a });
}
PETICIONES.guardar = async ({ id }, usuario) => {
  const m = tarjeta(id, "tirada"), d = datosDe(m), a = suyo(d.uuid, usuario), c = rina();
  if (d.aplicado) throw new Error(L("avisos.yaAplicado"));
  if (!c) throw new Error(L("avisos.sinRina"));
  const lado = c.ladoDe(a.uuid), n = cuentas(d).exitos;
  await c.setFlag(ID, `reserva.${lado}`, c.reserva[lado] + n);
  await repintar(m, { aplicado: true, guardados: n });
};
BOTONES.guardar = { puede: d => d.modo === "defensa" && !d.aplicado && !!rina() && cuentas(d).exitos > 0 && esMio(d.uuid), hacer: m => pedir("guardar", { id: m.id }) };
PETICIONES.estorbar = async ({ id, uuid }, usuario) => {
  const m = tarjeta(id, "tirada"), d = datosDe(m), a = otro(uuid);
  suyo(d.uuid, usuario);
  if (d.aplicado || cuentas(d).exitos < 1) throw new Error(L("avisos.yaAplicado"));
  await a.update({ "system.desventaja": a.system.desventaja + 1 });
  await repintar(m, { aplicado: true, estorbado: a.name });
};
BOTONES.estorbar = {
  puede: d => d.modo === "estorbo" && !d.aplicado && cuentas(d).exitos > 0 && esMio(d.uuid),
  hacer(m, d, { uuid }) { const u = uuid || blancos()[0]?.uuid; return u ? pedir("estorbar", { id: m.id, uuid: u }) : avisar(L("avisos.sinBlanco")); }
};
/** Ayudar (58): sale siempre y da ventaja a la próxima tirada del compañero. */
PETICIONES.ayudar = async ({ de, uuid }, usuario) => { suyo(de, usuario); const a = otro(uuid); await a.update({ "system.ventaja": a.system.ventaja + 1 }); };
export async function ayudar(a) {
  const otros = compas(a);
  if (!otros.length) return avisar(L("avisos.sinCompas"));
  const uuid = await dialogo(L("accion.ayudar"), `<p>${esc(L("rina.ayudarTexto"))}</p>${campo(L("palabra.aQuien"), lista("uuid", Object.fromEntries(otros.map(o => [o.uuid, o.name]))))}`, [boton("ok", L("accion.ayudar"), "fa-handshake-angle", (_e, b) => b.form.elements.uuid.value, { default: true })]);
  if (!uuid || !await pedir("ayudar", { de: a.uuid, uuid })) return;
  await anotarAyuda(a);
  return nota(L("accion.ayudar"), L("rina.ayudado", { nombre: a.name, otro: actorDe(uuid)?.name }), { actor: a });
}
const anotarAyuda = async a => { const c = rina()?.combatants.find(c => c.actor?.uuid === a.uuid); if (c) await pedir("anotar", { id: c.id, accion: "ayudar" }); };
/** Compañeros a mano: el grupo y los tokens aliados que haya en la riña. */
export function compas(a, conmigo = false) {
  const l = [...gatitos(), ...(rina()?.combatants.filter(c => c.actor && rina().ladoDe(c.actor.uuid) === rina().ladoDe(a.uuid)).map(c => c.actor) ?? [])];
  return l.filter((x, i) => l.findIndex(y => y.uuid === x.uuid) === i && (conmigo || x.uuid !== a.uuid));
}

/* ---------- Respuestas a una petición de la Narradora ---------- */
/** Lleva el resultado a la tarjeta de la petición, y lo corrige si después se relanza o se gasta amiaustad. */
export async function informar(m, directo = false) {
  const d = m.flags[ID].datos;
  if (!d.peticion) return;
  const c = cuentas(d);
  const datos = { id: d.peticion, r: { mensaje: m.id, uuid: d.uuid, nombre: d.nombre, img: d.img, exitos: c.exitos, triple: c.triple } };
  return directo ? PETICIONES.responder(datos) : pedir("responder", datos); // Dentro de otra petición no se puede volver a la cola: se esperaría a sí misma.
}
