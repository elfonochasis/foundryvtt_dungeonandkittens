import { ID, L, RUTA, icono } from "./module/config.mjs";
import { ACTORES, ITEMS } from "./module/datos.mjs";
import { DKActor, DKItem, miGatito } from "./module/documentos.mjs";
import { atender, avisar, prepararMensaje } from "./module/tarjetas.mjs";
import { atacar, defenderse, tirar } from "./module/tirada.mjs";
import { lanzar } from "./module/miaugia.mjs";
import { DKCombat, alAcabar, alCambiarTurno, vestirRastreador } from "./module/rina.mjs";
import { HojaExtra, HojaGatito, HojaObjeto, consejo, rotulo } from "./module/hojas.mjs";
import { abrirPanel, pedirTirada, refrescarPanel } from "./module/mesa.mjs";
import { crear } from "./module/creacion.mjs";
import { MenuArte, alImportarActor, aplicarArte, buscarArte } from "./module/arte.mjs";
import { configurarEstados } from "./module/compat.mjs";
import { registrarSoporte } from "./module/soporte.mjs";

registrarSoporte({ id: ID, tipo: "system", titulo: "Dungeons & Kittens", repo: "https://github.com/elfonochasis/foundryvtt_dungeonandkittens" });

Hooks.once("init", () => {
  const conMio = fn => (...x) => { const a = miGatito(); return a ? fn(a, ...x) : avisar(L("avisos.sinGatito")); };
  game.dungeonandkittens = {
    tirar: conMio(tirar), atacar: conMio(atacar), defenderse: conMio(defenderse), crear: conMio(crear), panel: abrirPanel, pedirTirada,
    /** Para la barra de macros: un hechizo, una habilidad o un atributo. */
    usar: async (uuid, que = "") => { const d = await fromUuid(uuid), rapido = !!globalThis.event?.shiftKey; if (!d) return avisar(L("avisos.yaNoEsta")); if (d.type === "hechizo") return lanzar(d.actor, d, { rapido }); const [t, k] = que.split(":"); return que ? tirar(d, { [t]: k }, { rapido }) : d.sheet.render({ force: true }); }
  };
  CONFIG.Actor.documentClass = DKActor; CONFIG.Item.documentClass = DKItem; CONFIG.Combat.documentClass = DKCombat;
  Object.assign(CONFIG.Actor.dataModels, ACTORES); Object.assign(CONFIG.Item.dataModels, ITEMS);
  CONFIG.Actor.trackableAttributes = { gatito: { bar: ["corazon", "amiaustad"], value: [] }, extra: { bar: ["corazon"], value: [] } };
  CONFIG.Combat.initiative = { formula: "1", decimals: 0 };
  CONFIG.queries[`${ID}.pedir`] = atender;
  configurarEstados(["fuera", "herido", "ayudado", "estorbado"].map(id => ({ id, name: `DK.estado.${id}`, img: icono(id) })));
  CONFIG.specialStatusEffects.DEFEATED = "fuera";

  const { DocumentSheetConfig } = foundry.applications.apps, hoja = (doc, clase, types, label) => DocumentSheetConfig.registerSheet(doc, ID, clase, { types, makeDefault: true, label: `DK.hoja.${label}` });
  hoja(Actor, HojaGatito, ["gatito"], "gatito"); hoja(Actor, HojaExtra, ["extra"], "extra"); hoja(Item, HojaObjeto, Object.keys(ITEMS), "objeto");

  const ajuste = (scope, k, type, d, x = {}) => game.settings.register(ID, k, { scope, config: x.config ?? true, type, default: d, name: `DK.ajuste.${k}`, hint: `DK.ajuste.${k}Texto`, ...x });
  ajuste("world", "reglas", String, "4", { choices: Object.fromEntries([4, 3, 2, 1].map(n => [n, `DK.ajuste.reglas${n}`])) });
  ajuste("world", "costeHueco", String, "4", { choices: { 4: "DK.ajuste.costeHueco4", 5: "DK.ajuste.costeHueco5" } });
  ajuste("world", "relanzarVarios", Boolean, false);
  ajuste("world", "arte", Object, {}, { config: false, onChange: aplicarArte });
  ajuste("world", "arteOfrecido", Number, 0, { config: false });
  ajuste("client", "avisoTurno", Boolean, true);
  ajuste("client", "ultima", Object, {}, { config: false });
  game.settings.registerMenu(ID, "menuArte", { name: "DK.arte.titulo", label: "DK.arte.importar", hint: "DK.arte.ayuda", icon: "fa-solid fa-image", type: MenuArte, restricted: true });

  game.keybindings.register(ID, "ficha", { name: "DK.tecla.ficha", editable: [{ key: "KeyG", modifiers: ["Shift"] }], onDown: () => { miGatito()?.sheet.render({ force: true }); return true; } });
  game.keybindings.register(ID, "panel", { name: "DK.tecla.panel", editable: [{ key: "KeyN", modifiers: ["Shift"] }], restricted: true, onDown: () => { abrirPanel(); return true; } });

  Handlebars.registerHelper("L", (k, o) => L(k, Object.keys(o.hash).length ? o.hash : undefined));
  Handlebars.registerHelper("dkRotulo", rotulo);
  Handlebars.registerHelper("dkLista", (...x) => x.slice(0, -1));
  Handlebars.registerHelper("dkConsejo", i => consejo(i));
  return foundry.applications.handlebars.loadTemplates({ dkGato: `${RUTA}/templates/parte-gato.hbs`, dkObjeto: `${RUTA}/templates/parte-objeto.hbs` });
});

Hooks.once("ready", async () => { await buscarArte(); aplicarArte(); });
Hooks.on("renderChatMessageHTML", prepararMensaje);
Hooks.on("preCreateActor", alImportarActor);
Hooks.on("renderCombatTracker", vestirRastreador);
Hooks.on("combatTurnChange", alCambiarTurno);
Hooks.on("deleteCombat", alAcabar);
for (const h of ["updateActor", "createActor", "deleteActor", "createItem", "updateItem", "deleteItem"]) Hooks.on(h, d => { if ((d.actor ?? d)?.type === "gatito") refrescarPanel(); });
/** Al cambiar la riña se repintan las hojas abiertas, que enseñan de quién es la iniciativa. */
for (const h of ["updateCombat", "deleteCombat", "combatStart"]) Hooks.on(h, () => { for (const a of foundry.applications.instances.values()) if (a instanceof HojaGatito || a instanceof HojaExtra) a.render(); });

/** Arrastrar a la barra de macros hechizos, habilidades y atributos. */
Hooks.on("hotbarDrop", (_barra, d, hueco) => {
  const crea = async (name, img, command) => { const m = game.macros.find(m => m.command === command && m.isOwner) ?? await Macro.implementation.create({ name, img, type: "script", command }); await game.user.assignHotbarMacro(m, hueco); };
  if (d.type === "DKPrueba") { crea(d.nombre, icono("tirada"), `game.dungeonandkittens.usar("${d.uuid}", "${d.que}");`); return false; }
  if (d.type === "Item") { const i = fromUuidSync(d.uuid); if (i?.actor && i.type === "hechizo") { crea(i.name, i.img, `game.dungeonandkittens.usar("${d.uuid}");`); return false; } }
});
Hooks.on("getSceneControlButtons", controles => {
  const t = controles.tokens?.tools;
  if (t && game.user.isGM) t.dkPanel = { name: "dkPanel", title: "DK.mesa.panel", icon: "fa-solid fa-book-open-reader", order: 90, button: true, visible: true, onChange: () => abrirPanel() };
});
