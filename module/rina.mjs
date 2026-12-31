/** Riñas gatunas (56-64): la iniciativa pasa de un bando a otro según las acciones, sin números. */
import { ACCIONES, HERIDAS, ID, L, cuantos } from "./config.mjs";
import { siguienteBando } from "./reglas.mjs";
import { BOTONES, PETICIONES, VISTAS, actorDe, avisar, boton, casilla, dado6, dialogo, esMio, esc, nota, pedir, repintar } from "./tarjetas.mjs";

const LADOS = ["gatitos", "rivales"];
export class DKCombat extends Combat {
  get tipo() { return this.getFlag(ID, "tipo") ?? "colmillos"; }
  get bando() { return this.getFlag(ID, "bando") ?? "gatitos"; }
  get reserva() { return { gatitos: 0, rivales: 0, ...(this.getFlag(ID, "reserva") ?? {}) }; }
  lado(c) { return c?.actor?.type === "gatito" || c?.hasPlayerOwner || (c?.token?.disposition ?? -1) === 1 ? "gatitos" : "rivales"; }
  ladoDe(uuid) { return this.lado(this.combatants.find(c => c.actor?.uuid === uuid)); }
  actuo(c) { return c.getFlag(ID, "actuo") === this.round; }
  /** Pueden actuar los que no están fuera ni han actuado ya en este turno. */
  disponible(c) { return !c.isDefeated && !c.actor?.system?.fuera && !c.actor?.system?.inutil && !this.actuo(c); }
  get quedan() { return Object.fromEntries(LADOS.map(l => [l, this.combatants.filter(c => this.lado(c) === l && this.disponible(c)).length])); }
  /** La iniciativa solo ordena la lista: gatitos arriba, rivales debajo. */
  async rollInitiative(ids) {
    const l = (typeof ids === "string" ? [ids] : [...ids]).map(id => this.combatants.get(id)).filter(Boolean).map(c => ({ _id: c.id, initiative: this.lado(c) === "gatitos" ? 2 : 1 }));
    if (l.length) await this.updateEmbeddedDocuments("Combatant", l);
    return this;
  }
  async startCombat() {
    const r = await empezar(this);
    if (!r) return this;
    await this.rollInitiative(this.combatants.map(c => c.id));
    await super.startCombat();
    await this.update({ [`flags.${ID}`]: { tipo: r.tipo, bando: r.sorpresa ? "rivales" : "gatitos", reserva: { gatitos: 0, rivales: 0 } } });
    await nota(L(`rina.${r.tipo}`), L(r.sorpresa ? "rina.empiezanRivales" : "rina.empiezanGatitos"));
    if (r.tipo === "garras") await sacarGarras(this, r.quienes);
    return this;
  }
  /** «Siguiente» en el rastreador da por acabada la acción de quien tiene el turno. */
  async nextTurn() { return pedir("terminar", { agresiva: !!ACCIONES[this.combatant?.getFlag(ID, "accion")]?.agresiva }); }
}

/** Antes de empezar: qué tipo de riña es, si pillan por sorpresa a los gatitos y quién saca las garras. */
async function empezar(c) {
  const g = c.combatants.filter(x => x.actor?.type === "gatito");
  return dialogo(L("rina.empezar"), `
    <div class="dk-opciones"><label><input type="radio" name="tipo" value="colmillos" checked><span><b>${esc(L("rina.colmillos"))}</b>${esc(L("rina.colmillosTexto"))}</span></label><label><input type="radio" name="tipo" value="garras"><span><b>${esc(L("rina.garras"))}</b>${esc(L("rina.garrasTexto"))}</span></label></div>
    ${casilla("sorpresa", L("rina.sorpresa"))}
    <fieldset data-t="garras" hidden><legend>${esc(L("rina.quienPelea"))}</legend>${g.map(x => casilla("quien", `${x.name} (${cuantos("amiaustad", x.actor.system.amiaustad.value)})`, x.actor.system.amiaustad.value > 0, x.id)).join("")}</fieldset>`,
  [boton("ok", L("rina.aRenir"), "fa-paw", (_e, b) => { const v = new FormData(b.form); return { tipo: v.get("tipo"), sorpresa: v.has("sorpresa"), quienes: v.getAll("quien") }; }, { default: true })], {
    ancho: 520, render: (_e, d) => { const f = (d.element ?? d).querySelector("form"); f.addEventListener("change", () => { f.querySelector("[data-t]").hidden = f.elements.tipo.value !== "garras"; }); }
  });
}
/** Meterse en una riña de garras cuesta 1 punto de amiaustad; quien no lo tiene, debe huir (56). */
async function sacarGarras(c, ids) {
  const l = [];
  for (const x of c.combatants.filter(x => x.actor?.type === "gatito" && !x.actor.system.fuera)) {
    if (!ids.includes(x.id)) { l.push(L("rina.noEntra", { nombre: x.name })); continue; }
    l.push(await x.actor.gastarAmiaustad() ? L("rina.entra", { nombre: x.name }) : L("rina.debeHuir", { nombre: x.name }));
  }
  if (l.length) await nota(L("rina.garras"), L("rina.garrasPrecio"), { lista: l });
}
/** Una riña de colmillos puede ir a peor (57). */
export async function irAPeor(c) {
  if (!game.user.isGM) return avisar(L("avisos.soloNarradora"));
  const g = c.combatants.filter(x => x.actor?.type === "gatito" && !x.actor.system.fuera && !x.isDefeated);
  const r = await dialogo(L("rina.irAPeor"), `<p>${esc(L("rina.irAPeorTexto"))}</p>${g.map(x => casilla("quien", `${x.name} (${cuantos("amiaustad", x.actor.system.amiaustad.value)})`, x.actor.system.amiaustad.value > 0, x.id)).join("")}${casilla("calmar", L("rina.calmar"))}`,
    [boton("ok", L("rina.irAPeor"), "fa-hand-back-fist", (_e, b) => { const v = new FormData(b.form); return { quienes: v.getAll("quien"), calmar: v.has("calmar") }; }, { default: true })], { ancho: 500 });
  if (!r) return;
  if (!r.calmar) await c.setFlag(ID, "tipo", "garras");
  return sacarGarras(c, r.calmar ? g.map(x => x.id) : r.quienes);
}

/* ---------- Peticiones: solo la Narradora escribe en la riña ---------- */
const activa = () => { const c = game.combat; if (!c?.started) throw new Error(L("avisos.sinRina")); return c; };
const deQuien = (c, id, usuario) => { const x = c.combatants.get(id); if (!x) throw new Error(L("avisos.yaNoEsta")); if (usuario && !usuario.isGM && !x.actor?.testUserPermission(usuario, "OWNER")) throw new Error(L("avisos.noEsTuyo")); return x; };
PETICIONES.anotar = async ({ id, accion }, usuario) => { const x = deQuien(activa(), id, usuario); if (Object.hasOwn(ACCIONES, accion)) await x.setFlag(ID, "accion", accion); };
/** Alguien del bando con la iniciativa da un paso al frente. */
PETICIONES.tomar = async ({ id }, usuario) => {
  const c = activa(), x = deQuien(c, id, usuario);
  if (!c.disponible(x)) throw new Error(L("rina.yaActuo", { nombre: x.name }));
  if (c.lado(x) !== c.bando && !(x.actor?.infancia?.name === "Miaulobo")) throw new Error(L("rina.noLesToca")); // El miaulobo actúa aunque no sea su turno (30).
  await c.update({ turn: c.turns.findIndex(t => t.id === x.id) }, { direction: 1 });
};
PETICIONES.terminar = async ({ agresiva }, usuario) => {
  const c = activa(), x = c.combatant;
  if (!x) return;
  deQuien(c, x.id, usuario);
  await x.update({ [`flags.${ID}`]: { actuo: c.round, accion: "" } });
  const r = siguienteBando(c.lado(x), !!agresiva, c.quedan);
  if (!r.nuevo) return c.setFlag(ID, "bando", r.bando);
  // Turno completo: todos han actuado. La defensa solo valía para este turno.
  await c.update({ round: c.round + 1, [`flags.${ID}.bando`]: r.bando, [`flags.${ID}.reserva`]: { gatitos: 0, rivales: 0 } }, { direction: 1 });
};

/* ---------- Heridas (60) ---------- */
VISTAS.herida = d => ({ ...d, texto: d.tipo ? L(`herida.${HERIDAS[d.tipo].clave}.texto`) : "", rotulo: d.tipo ? L(`herida.${HERIDAS[d.tipo].clave}.nombre`) : "" });
BOTONES.herida = {
  puede: d => !d.tipo && esMio(d.uuid),
  async hacer(m, d) {
    const a = actorDe(d.uuid), tipo = await dado6(), h = HERIDAS[tipo], dias = h.dias === "1d6" ? await dado6() : h.dias ?? 0;
    if (tipo > 1) await a.update({ "system.heridas": [...a.system.toObject().heridas, { id: foundry.utils.randomID(), tipo, dias }] });
    await repintar(m, { tipo, dias, pierde: !!h.pierde });
  }
};
for (const k of ["fuerte", "listo", "mono"]) BOTONES[`pierde-${k}`] = {
  puede: d => d.pierde && esMio(d.uuid),
  async hacer(m, d) {
    const a = actorDe(d.uuid), v = Math.max(0, a.system.atributos[k] - 1);
    await a.update({ [`system.atributos.${k}`]: v });
    const s = a.system, cambios = {};
    if (s.corazon.value > s.corazon.max) cambios["system.corazon.value"] = s.corazon.max;
    if (s.amiaustad && s.amiaustad.value > s.amiaustad.max) cambios["system.amiaustad.value"] = s.amiaustad.max;
    if (Object.keys(cambios).length) await a.update(cambios);
    await repintar(m, { pierde: false, perdido: L(`atr.${k}`) });
  }
};
export const quitarHerida = (a, id) => a.update({ "system.heridas": a.system.toObject().heridas.filter(h => h.id !== id) });

/* ---------- Rastreador ---------- */
export function vestirRastreador(app, html) {
  const c = app.viewed ?? game.combat, raiz = html instanceof HTMLElement ? html : html?.[0];
  raiz?.querySelector(".dk-iniciativa")?.remove(); // También al acabar la riña.
  if (!raiz || !(c instanceof DKCombat)) return;
  raiz.classList.add("dk-rastreador");
  const doc = raiz.ownerDocument, crea = (t, clase, texto) => Object.assign(doc.createElement(t), { className: clase, textContent: texto ?? "" });
  const listaEl = raiz.querySelector(".combat-tracker") ?? raiz.querySelector("ol");
  if (c.started && listaEl) {
    const caja = crea("section", `dk-iniciativa ${c.bando} ${c.tipo}`), t = crea("p", "", L(`rina.${c.tipo}`));
    caja.append(t, crea("strong", "", L(c.bando === "gatitos" ? "rina.iniciativaGatitos" : "rina.iniciativaRivales")));
    const r = LADOS.filter(l => c.reserva[l]).map(l => L("rina.reserva", { bando: L(`rina.bando.${l}`), n: c.reserva[l] }));
    if (r.length) caja.append(crea("small", "", r.join(" · ")));
    const x = c.combatant, fila = crea("div", "dk-fila");
    if (x && c.disponible(x) && c.lado(x) === c.bando && x.isOwner) {
      const accion = x.getFlag(ID, "accion"), sugiere = accion ? !!ACCIONES[accion].agresiva : null;
      for (const [agresiva, k] of [[false, "rina.finNoAgresiva"], [true, "rina.finAgresiva"]]) { const b = crea("button", sugiere === agresiva ? "sugerido" : "", L(k)); b.type = "button"; b.dataset.tooltip = L(`${k}Texto`); b.addEventListener("click", () => pedir("terminar", { agresiva })); fila.append(b); }
      caja.append(crea("em", "", L("rina.actua", { nombre: x.name })));
    }
    if (game.user.isGM && c.tipo === "colmillos") { const b = crea("button", "", L("rina.irAPeor")); b.type = "button"; b.addEventListener("click", () => irAPeor(c)); fila.append(b); }
    if (fila.children.length) caja.append(fila);
    listaEl.before(caja);
  }
  for (const li of raiz.querySelectorAll("[data-combatant-id]")) {
    const x = c.combatants.get(li.dataset.combatantId);
    if (!x) continue;
    li.classList.add(`dk-${c.lado(x)}`);
    li.classList.toggle("dk-actuo", c.started && !c.disponible(x));
    const ini = li.querySelector(".token-initiative");
    if (!ini) continue;
    ini.replaceChildren();
    if (!c.started) continue;
    if (!c.disponible(x)) { ini.append(crea("i", "fa-solid fa-check")); ini.dataset.tooltip = L("rina.yaActuo", { nombre: x.name }); }
    else if (x.isOwner && x.id !== c.combatant?.id && (c.lado(x) === c.bando || x.actor?.infancia?.name === "Miaulobo")) {
      const b = crea("button", "dk-tomar"); b.type = "button"; b.dataset.tooltip = L("rina.tomar"); b.setAttribute("aria-label", L("rina.tomar")); b.append(crea("i", "fa-solid fa-paw"));
      b.addEventListener("click", ev => { ev.stopPropagation(); pedir("tomar", { id: x.id }); }); ini.append(b);
    }
  }
}
export function alCambiarTurno(c, _previo, ahora) {
  const x = c.combatants.get(ahora?.combatantId);
  if (x?.isOwner && !game.user.isGM && c instanceof DKCombat && c.started && c.disponible(x) && c.lado(x) === c.bando && game.settings.get(ID, "avisoTurno")) ui.notifications.info(L("rina.teToca", { nombre: x.name }));
}
/** Al acabar la riña se quitan las ayudas y estorbos que no llegaron a usarse. */
export async function alAcabar(c) {
  if (game.user !== game.users.activeGM) return;
  for (const x of c.combatants) if (x.actor?.system?.corazon && (x.actor.system.ventaja || x.actor.system.desventaja)) await x.actor.update({ "system.ventaja": 0, "system.desventaja": 0 });
}

