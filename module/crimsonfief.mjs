/** Genera un Crimsonfief de cinco salas con las tablas de las páginas 250 a 252. */
import { ID, L } from "./config.mjs";
import { avisar, nota } from "./tarjetas.mjs";
export async function surtidoCrimsonfief() {
  const p = game.packs.get(`${ID}.tablas`), docs = await p?.getDocuments() ?? [], de = n => docs.find(t => t.getFlag(ID, "clave") === `crimsonfief.${n}`);
  const saca = async n => { const r = await de(n)?.roll(), x = r?.results?.[0]; return x?.description || x?.name || x?.text || "—"; }; // v13: el texto está en `description` o `text`.
  if (!de("Tema")) return avisar(L("avisos.sinTablas"));
  const tema = await saca("Tema"), orden = ["Prueba", "Elección", "Guardián", "Espejo", "Trampa"].map(k => [Math.random(), k]).sort((a, b) => a[0] - b[0]).map(x => x[1]), lista = [];
  for (const k of orden) lista.push(`${await saca("Sala")}. ${k}: ${(await saca(k)).toLowerCase()}.`);
  return nota(L("mesa.crimsonfief", { tema }), L("mesa.crimsonfiefTexto"), { lista, numerada: true, whisper: game.users.filter(u => u.isGM).map(u => u.id) });
}
