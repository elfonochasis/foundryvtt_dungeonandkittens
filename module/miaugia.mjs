/** Miaugia (37-41): lanzar hechizos, accidentes y los efectos que se resuelven con cuentas. */
import { L, SENDAS } from "./config.mjs";
import { accidente } from "./reglas.mjs";
import { BOTONES, PETICIONES, actorDe, avisar, boton, campo, confirmar, dado6, datosDe, dialogo, esMio, lista, nota, otro, pedir, repintar, suyo } from "./tarjetas.mjs";
import { compas, cuentas, tirar } from "./tirada.mjs";

/** Reactivar un hechizo ya lanzado hoy cuesta 1 punto de Corazón (38). */
export async function reactivar(a, i) {
  if (!i.system.gastado) return true;
  if (i.system.gratis) { await i.update({ "system.gastado": false, "system.gratis": false }); return true; }
  if (!a.system.corazon.value) { avisar(L("avisos.sinCorazon", { nombre: a.name })); return false; }
  if (!await confirmar(L("miaugia.reactivar"), L("miaugia.reactivarTexto", { hechizo: i.name }))) return false;
  await a.herir(1);
  await i.update({ "system.gastado": false });
  return true;
}
export async function lanzar(a, i, { rapido = false } = {}) {
  if (!a?.isOwner) return avisar(L("avisos.sinGatito"));
  if (a.system.sinMiaugia) return avisar(L("avisos.sinMiaugia", { nombre: a.name }));
  if (a.system.fuera || a.system.inutil) return avisar(L("avisos.fuera", { nombre: a.name }));
  if (!await reactivar(a, i)) return null;
  if (a.system.fuera) return avisar(L("avisos.fuera", { nombre: a.name })); // Reactivar pudo costarle el último punto.
  const atributo = SENDAS[i.system.senda];
  const m = await tirar(a, { modo: "hechizo", titulo: i.name, atributo, atributos: [atributo], dificultad: i.system.nivel, fija: true, datos: { titulo: i.name, hechizo: i.id, icono: i.img, resumen: i.system.descripcion, efecto: i.system.efecto, duracion: i.system.duracion } }, { rapido });
  if (m) await i.update({ "system.gastado": true, "system.gratis": false }); // Salga bien o mal, hoy ya no se repite (38).
  return m;
}
const esHechizo = d => d.modo === "hechizo" && !d.decision && !d.aplicado;
const sale = d => cuentas(d).resultado === "exito";
BOTONES.aceptar = { puede: d => esHechizo(d) && !sale(d) && esMio(d.uuid), hacer: m => repintar(m, { decision: "noFunciona", final: L("miaugia.noFunciona") }) };
BOTONES.accidente = {
  puede: d => esHechizo(d) && !sale(d) && esMio(d.uuid),
  async hacer(m, d) {
    const a = actorDe(d.uuid), i = a?.items.get(d.hechizo), n = await dado6(), r = accidente(n);
    if (r.corazon) await a.herir(r.corazon);
    if (r.gratis) await i?.update({ "system.gratis": true });
    await repintar(m, { accidente: n, decision: r.funciona ? "funciona" : "noFunciona", final: L(`accidente.a${n}`) });
    if (r.funciona) await surtir(a, i, datosDe(m));
  }
};
BOTONES.surtir = { puede: d => esHechizo(d) && sale(d) && esMio(d.uuid), async hacer(m, d) { const a = actorDe(d.uuid), i = a?.items.get(d.hechizo); await repintar(m, { decision: "funciona", final: L("miaugia.funciona") }); await surtir(a, i, d); } };

const elegir = async (titulo, l) => dialogo(titulo, campo(L("palabra.aQuien"), lista("uuid", Object.fromEntries(l.map(o => [o.uuid, o.name])))), [boton("ok", titulo, "fa-wand-magic-sparkles", (_e, b) => b.form.elements.uuid.value, { default: true })], { icono: "fa-solid fa-wand-magic-sparkles" });

/** Lo que se puede contar se aplica; el resto lo narra la mesa. */
export async function surtir(a, i, d) {
  if (!i) return;
  if (i.system.duracion) await i.update({ "system.activo": true });
  switch (i.system.efecto) {
    case "auxilios": { const l = compas(a); if (!l.length) return avisar(L("avisos.sinCompas")); const u = await elegir(i.name, l); return u && pedir("dar", { de: a.uuid, uuid: u, hechizo: i.id }); }
    case "amuleto": { const u = await elegir(i.name, compas(a, true)); return u && pedir("dar", { de: a.uuid, uuid: u, hechizo: i.id }); }
    case "vela": return a.update({ "system.vela": true });
    case "temor": case "mimos": {
      if (!a.system.amiaustad?.value) return;
      const l = compas(a).filter(x => i.system.efecto === "temor" || x.system.corazon.value < x.system.corazon.max);
      if (!l.length || !await confirmar(i.name, L(`miaugia.${i.system.efecto}`, { n: l.length })) || !await a.gastarAmiaustad()) return;
      if (i.system.efecto === "mimos") for (const x of l) await pedir("dar", { de: a.uuid, uuid: x.uuid, hechizo: i.id });
      return nota(i.name, L(`miaugia.${i.system.efecto}Hecho`, { nombre: a.name }), { actor: a, lista: l.map(x => x.name) });
    }
    case "apano": { const n = cuentas(d).exitos - i.system.nivel; return nota(i.name, L(`miaugia.apano${Math.max(0, Math.min(2, n))}`), { actor: a }); }
  }
}
/** Corazón que llega de un hechizo ajeno. */
PETICIONES.dar = async ({ de, uuid, hechizo }, usuario) => {
  const a = suyo(de, usuario), i = a.items.get(hechizo), x = otro(uuid);
  if (!["auxilios", "amuleto", "mimos"].includes(i?.system.efecto)) throw new Error(L("avisos.noSePudo"));
  if (i.system.efecto === "amuleto") { await x.update({ "system.corazon.extra": x.system.corazon.extra + 1, "system.corazon.value": x.system.corazon.value + 1, "system.fuera": false }); }
  else if (!await x.curar(1)) throw new Error(L("avisos.lleno", { nombre: x.name }));
  if (i.system.efecto !== "mimos") await nota(i.name, L(`miaugia.${i.system.efecto}Hecho`, { nombre: a.name, otro: x.name }), { actor: a });
};
