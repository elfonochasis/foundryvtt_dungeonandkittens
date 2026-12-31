/** Tarjetas de chat, diálogos y peticiones. Lo que un jugador no puede escribir se lo pide al cliente de la Narradora activa. */
import { ID, L, RUTA } from "./config.mjs";
import { aplicarModo } from "./compat.mjs";

const { DialogV2 } = foundry.applications.api;
export const pintar = (t, d) => foundry.applications.handlebars.renderTemplate(`${RUTA}/templates/${t}.hbs`, d);
export const avisar = t => { ui.notifications.warn(t); };
export const esc = t => foundry.utils.escapeHTML(String(t ?? ""));
export const dialogo = (titulo, content, buttons, { icono = "fa-solid fa-paw", ancho = 460, render } = {}) =>
  DialogV2.wait({ classes: [ID, "dk-dialogo"], window: { title: titulo, icon: icono, resizable: true }, position: { width: ancho }, content, buttons, rejectClose: false, render });
export const confirmar = (titulo, texto) => DialogV2.confirm({ classes: [ID, "dk-dialogo"], window: { title: titulo }, content: `<p>${esc(texto)}</p>`, rejectClose: false });
export const boton = (action, label, icon, callback, extra = {}) => ({ action, label, icon: `fa-solid ${icon}`, callback, ...extra });
export const campo = (rotulo, control) => `<label class="dk-campo"><span>${esc(rotulo)}</span>${control}</label>`;
export const lista = (nombre, o, sel) => `<select name="${nombre}">${Object.entries(o).map(([k, t]) => `<option value="${esc(k)}"${k === String(sel) ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
export const casilla = (nombre, rotulo, marcada = false, valor = "") => `<label class="dk-casilla"><input type="checkbox" name="${esc(nombre)}"${valor ? ` value="${esc(valor)}"` : ""}${marcada ? " checked" : ""}><span>${esc(rotulo)}</span></label>`;
export const leer = (b, ...n) => Object.fromEntries(n.map(k => { const e = b.form.elements[k]; return [k, e?.type === "checkbox" ? e.checked : e?.value ?? ""]; }));

/** Cada tipo de tarjeta dice cómo se ven sus datos antes de pintarlos. */
export const VISTAS = {};
const contenido = (tipo, datos) => pintar(`chat-${tipo}`, VISTAS[tipo]?.(datos) ?? datos);
export async function crearTarjeta(tipo, datos, { actor = null, rolls = [], whisper = null, alias, modo } = {}) {
  const C = ChatMessage.implementation, d = {
    speaker: alias ? { alias } : C.getSpeaker({ actor, token: actor?.token }), content: await contenido(tipo, datos), rolls,
    sound: rolls.length ? CONFIG.sounds?.dice : undefined, flags: { [ID]: { tipo, datos } }
  };
  if (whisper) d.whisper = whisper; else aplicarModo(d, modo);
  return C.create(d);
}
export const datosDe = m => foundry.utils.deepClone(m.flags[ID].datos);
export async function repintar(m, cambios) {
  const datos = { ...datosDe(m), ...cambios };
  await m.update({ content: await contenido(m.flags[ID].tipo, datos), [`flags.${ID}.datos`]: datos });
  return datos;
}
export const nota = (titulo, texto, { actor = null, whisper, ...extra } = {}) => crearTarjeta("nota", { titulo, texto, img: actor ? caraDe(actor) : "", ...extra }, { actor, alias: actor ? undefined : L("narradora"), whisper });
/** La cara del token cabe mejor en una tarjeta que el retrato entero. */
export const caraDe = a => { const t = a.token?.texture?.src ?? a.prototypeToken?.texture?.src; return t && !t.includes("*") ? t : a.img; };
export const actorDe = uuid => { const d = foundry.utils.fromUuidSync?.(uuid) ?? fromUuidSync(uuid); return d?.actor ?? d ?? null; };
export const mostrarDados = async roll => { if (roll && game.dice3d) await game.dice3d.showForRoll(roll, game.user, true); };
export async function dado6() { const r = await new Roll("1d6").evaluate(); await mostrarDados(r); return r.total; }

/* ---------- Peticiones ---------- */
let cola = Promise.resolve();
/** Los cambios van en serie, para que dos jugadores a la vez no se pisen. */
export const enCola = fn => { const p = cola.then(fn); cola = p.catch(() => {}); return p; };
export const suyo = (uuid, usuario) => {
  const a = actorDe(uuid);
  if (!a) throw new Error(L("avisos.yaNoEsta"));
  if (usuario && !usuario.isGM && !a.testUserPermission(usuario, "OWNER")) throw new Error(L("avisos.noEsTuyo"));
  return a;
};
export const otro = uuid => { const a = actorDe(uuid); if (!a?.system?.corazon) throw new Error(L("avisos.yaNoEsta")); return a; };
export const tarjeta = (id, ...tipos) => { const m = game.messages.get(id); if (!tipos.includes(m?.flags?.[ID]?.tipo)) throw new Error(L("avisos.sinTarjeta")); return m; };
/** Acción → función(datos, usuario). Cada módulo añade las suyas; en v13 `usuario` puede llegar vacío. */
export const PETICIONES = {};
export async function atender({ accion, datos } = {}, { user } = {}) {
  try {
    if (!Object.hasOwn(PETICIONES, accion)) throw new Error(L("avisos.peticionRara"));
    const r = await enCola(() => PETICIONES[accion](datos ?? {}, user?.id ? user : null));
    return { ok: true, valor: typeof r === "number" || typeof r === "string" ? r : null };
  } catch (e) { return { ok: false, error: e.message }; }
}
/** Devuelve true, o lo que conteste, si se ha hecho; si no, avisa. */
export async function pedir(accion, datos = {}) {
  const dj = game.users.activeGM;
  if (!dj) { avisar(L("avisos.sinNarradora")); return false; }
  let r;
  try { r = game.user === dj ? await atender({ accion, datos }, { user: game.user }) : await dj.query(`${ID}.pedir`, { accion, datos }, { timeout: 15000 }); }
  catch (e) { r = { ok: false, error: L("avisos.noResponde", { error: e.message }) }; }
  if (!r?.ok) avisar(r?.error ?? L("avisos.noSePudo"));
  return r?.ok ? r.valor ?? true : false;
}

/* ---------- Botones de las tarjetas ---------- */
/** accion → { puede(datos, mensaje, dataset), hacer(mensaje, datos, dataset, evento) } */
export const BOTONES = {};
export const esMio = uuid => game.user.isGM || !!actorDe(uuid)?.isOwner;
const CABEZA = () => { const p = Handlebars.partials.dkGato; return typeof p === "function" ? p({}) : p ?? ""; };
export function prepararMensaje(mensaje, html) {
  const f = mensaje.flags?.[ID];
  if (!f) return;
  const raiz = html instanceof HTMLElement ? html : html[0];
  raiz.classList.add("dk-mensaje");
  // Foundry quita los SVG del contenido al guardarlo: la cabeza de cada dado se pone al pintar.
  for (const d of raiz.querySelectorAll(".dk-dado:not(.pata)")) if (!d.querySelector("svg")) d.insertAdjacentHTML("afterbegin", CABEZA());
  for (const el of raiz.querySelectorAll("[data-dk]")) {
    const b = BOTONES[el.dataset.dk];
    if (!b || (b.puede && !b.puede(f.datos, mensaje, el.dataset))) { if ("dkFijo" in el.dataset) { el.disabled = true; continue; } el.remove(); continue; }
    el.addEventListener("click", async ev => {
      ev.preventDefault();
      if (el.disabled) return;
      el.disabled = true;
      try { await b.hacer(mensaje, datosDe(mensaje), { ...el.dataset }, ev); }
      catch (e) { console.error("Dungeons & Kittens |", e); avisar(e.message); }
      finally { if (el.isConnected) el.disabled = false; }
    });
  }
  for (const g of raiz.querySelectorAll(".dk-botones")) if (!g.children.length) g.remove();
}
