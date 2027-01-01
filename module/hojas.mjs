import { ATRIBUTOS, HABILIDADES, HERIDAS, ID, L, RUTA, SENDAS, SUGERIDO, cuantos } from "./config.mjs";
import { PAISAJES, generica, hayPaisajes, importarArte, retratoDe, slug } from "./arte.mjs";
import { ponerInfancia, crear, objetoVacio } from "./creacion.mjs";
import { lanzar } from "./miaugia.mjs";
import { abrazar, cuidar, lio, mejorar, pasar, vender } from "./mesa.mjs";
import { quitarHerida } from "./rina.mjs";
import { atacar, ayudar, defenderse, estorbar, huir, nivelReglas, rendirse, rina, tirar } from "./tirada.mjs";
import { avisar, confirmar, crearTarjeta, esc, nota } from "./tarjetas.mjs";

import { delFormulario } from "./guardado.mjs";
const { HandlebarsApplicationMixin } = foundry.applications.api;
const { ActorSheetV2, ItemSheetV2 } = foundry.applications.sheets;
const enriquecer = (t, doc) => foundry.applications.ux.TextEditor.implementation.enrichHTML(t ?? "", { relativeTo: doc, secrets: doc.isOwner });
const itemDe = (h, el) => h.document.items.get(el.closest("[data-item-id]")?.dataset.itemId);
const suave = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");
const PISOS = [["alturas", "fa-cat"], ["escuela", "fa-dice"], ["biblioteca", "fa-wand-magic-sparkles"], ["mercado", "fa-bag-shopping"], ["taberna", "fa-fire"], ["mazmorra", "fa-feather"]];

const Comun = Base => class extends HandlebarsApplicationMixin(Base) {
  /** Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar. */
  _processFormData(ev, form, fd) { return delFormulario(this, super._processFormData(ev, form, fd)); }
  static DEFAULT_OPTIONS = {
    classes: [ID, "dk-ventana"], window: { resizable: true }, form: { submitOnChange: true, closeOnSubmit: false },
    actions: {
      modo() { this.editando = !this.editando; this.render(); },
      abrirItem(_e, el) { itemDe(this, el)?.sheet.render({ force: true }); },
      async borrarItem(_e, el) { const i = itemDe(this, el); if (i && await confirmar(L("palabra.borrar"), L("palabra.borrarTexto", { nombre: i.name }))) await i.delete(); }
    }
  };
  editando = false;
  async _prepareContext(o) {
    const c = await super._prepareContext(o), d = this.document;
    return Object.assign(c, { doc: d, source: d._source, s: d.system, editable: this.isEditable, editando: this.editando && this.isEditable, esDJ: game.user.isGM });
  }
};

/** Quien solo mira la hoja (o la abre de un compendio) también puede moverse por ella y abrir lo que lleva: Foundry apaga todos los botones. */
const encender = hoja => { if (!hoja.isEditable) for (const b of hoja.element.querySelectorAll("[data-action=piso], [data-action=abrirItem], [data-action=compendio], [data-action=contar]")) b.disabled = false; };
/** Rótulo como los del manual: las íes llevan orejas de gato en vez de punto. */
export function rotulo(t) { const s = foundry.utils.escapeHTML?.(String(t ?? "")) ?? esc(t); return new Handlebars.SafeString(`<span class="dk-oculto">${s}</span><span aria-hidden="true">${s.replace(/i(?![a-z]*;)/g, '<i class="dk-i">ı</i>')}</span>`); }
/* ---------- Gatitos: el camino, tramo a tramo ---------- */
class HojaPersonaje extends Comun(ActorSheetV2) {
  static DEFAULT_OPTIONS = {
    classes: ["dk-personaje"], position: { width: 900, height: 860 },
    actions: {
      piso(_e, el) { this.element.querySelector(`[data-piso="${el.dataset.a}"]`)?.scrollIntoView({ behavior: suave(), block: "start" }); },
      atributo(ev, el) { tirar(this.document, { atributo: el.dataset.k }, { rapido: ev.shiftKey }); },
      habilidad(ev, el) { const h = el.dataset.k; if (!this.editando) return tirar(this.document, { habilidad: h }, { rapido: ev.shiftKey }); const l = this.document.system.habilidades; this.document.update({ "system.habilidades": l.includes(h) ? l.filter(x => x !== h) : [...l, h] }); },
      lanzar(ev, el) { lanzar(this.document, itemDe(this, el), { rapido: ev.shiftKey }); },
      gastado(_e, el) { const i = itemDe(this, el); i.update({ "system.gastado": !i.system.gastado, "system.gratis": false }); },
      apagar(_e, el) { itemDe(this, el)?.update({ "system.activo": false }); },
      punto(_e, el) { const k = el.dataset.k, n = Number(el.dataset.n), v = this.document.system[k].value, nuevo = v === n ? n - 1 : n; if (k === "corazon") return nuevo < v ? this.document.herir(v - nuevo) : this.document.curar(nuevo - v); this.document.update({ [`system.${k}.value`]: nuevo }); },
      atacar(ev) { atacar(this.document, { rapido: ev.shiftKey }); }, defender(ev) { defenderse(this.document, { rapido: ev.shiftKey }); }, estorbar(ev) { estorbar(this.document, { rapido: ev.shiftKey }); }, ayudar() { ayudar(this.document); }, huir() { huir(this.document); }, rendirse() { rendirse(this.document); },
      moverse(ev) { tirar(this.document, { habilidad: "culete", titulo: L("accion.moverse"), atributos: ["fuerte", "listo"], datos: { titulo: L("accion.moverse") } }, { rapido: ev.shiftKey }); },
      async levantar() { const a = this.document; if (await confirmar(L("accion.levantar"), L("rina.levantarTexto"))) { await a.update({ "system.fuera": true }); await nota(L("accion.levantar"), L("rina.levanta", { nombre: a.name }), { actor: a }); } },
      abrazar() { abrazar(this.document); }, cuidar() { cuidar(this.document); }, lio() { lio(this.document); }, mejorar() { mejorar(this.document); }, crear() { crear(this.document); },
      rasgoMarca(_e, el) { const k = el.dataset.k; this.document.update({ [`system.${k}`]: !this.document.system[k] }); },
      contar(_e, el) { const i = itemDe(this, el); if (i) crearTarjeta("nota", { titulo: i.name, html: i.system.descripcion, img: i.img, pie: pieDe(i) }, { actor: this.document }); },
      contarGatributo() { const i = this.document.infancia; if (i) crearTarjeta("nota", { titulo: i.system.gatributo.nombre, html: i.system.gatributo.texto, img: this.document.prototypeToken?.texture?.src ?? this.document.img, pie: L("palabra.pagina", { n: i.system.pagina }) }, { actor: this.document }); },
      async cofre(_e, el) { const i = itemDe(this, el), a = this.document; if (i.system.cofre && !i.system.libre && a.esGatito && a.ocupados >= a.huecos) return avisar(L("avisos.sinHueco", { n: a.huecos })); await i.update({ "system.cofre": !i.system.cofre }); },
      vender(_e, el) { vender(this.document, itemDe(this, el)); }, pasar(_e, el) { pasar(this.document, itemDe(this, el)); },
      moneda(_e, el) { this.document.update({ "system.monedas": Math.max(0, this.document.system.monedas + Number(el.dataset.d)) }); },
      nuevo(_e, el) { const t = el.dataset.tipo; this.document.createEmbeddedDocuments("Item", [t === "hechizo" ? { name: L("palabra.hechizoNuevo"), type: "hechizo" } : t === "comun" ? { name: L("palabra.objetoNuevo"), type: "objeto", system: { purrecioso: false } } : objetoVacio(L("palabra.objetoNuevo"))]).then(l => { const h = l?.[0]?.sheet; if (h) { h.editando = true; h.render({ force: true }); } }); },
      compendio(_e, el) { game.packs.get(`${ID}.${el.dataset.pack}`)?.render({ force: true }); },
      quitarHerida(_e, el) { quitarHerida(this.document, el.dataset.id); },
      importar() { importarArte(); },
      paisaje() { const l = PAISAJES, v = this.document.getFlag(ID, "paisaje") ?? this.paisaje; this.document.setFlag(ID, "paisaje", l[(l.indexOf(v) + 1) % l.length]); },
      fuera() { this.document.update({ "system.fuera": !this.document.system.fuera }); }
    }
  };
  /** Portada propuesta; cada hoja puede llevar otra (botón del modo de edición). */
  get paisaje() { const a = this.document; return a.esGatito ? "arbol" : { rivales: "nido", amigos: "prado" }[a.system.bando] ?? "desguace"; }
  static PARTS = { torre: { template: `${RUTA}/templates/gatito.hbs`, scrollable: [".dk-torre"] } };
  async _prepareContext(o) {
    const c = await super._prepareContext(o), a = this.document, s = a.system, g = a.esGatito, combate = rina(), mio = combate?.combatants.find(x => x.actor?.uuid === a.uuid);
    const puntos = (k, x) => Array.from({ length: Math.min(200, Math.max(x.max, x.value)) }, (_, i) => ({ n: i + 1, lleno: i < x.value, extra: k === "corazon" && i >= x.max - (s.corazon.extra ?? 0) }));
    const obj = i => ({ i, id: i.id, nombre: i.name, img: i.img, s: i.system, pie: pieDe(i) });
    const purr = a.purreciosos, enHueco = purr.filter(i => !i.system.libre), habs = HABILIDADES.map(k => ({ k, nombre: L(`hab.${k}`), texto: L(`habTexto.${k}`), sabe: a.sabe(k), atributo: SUGERIDO[k] })).sort((x, y) => x.nombre.localeCompare(y.nombre, "es"));
    return Object.assign(c, {
      a, g, completo: nivelReglas() >= 4, infancia: a.infancia, inf: a.infancia?.system, propia: retratoDe(a.infancia?.name ?? ""), pisos: PISOS.filter(([k]) => g || k !== "taberna").map(([k, icono]) => ({ k, icono, nombre: L(`piso.${k}`) })),
      paisaje: a.getFlag(ID, "paisaje") ?? this.paisaje, conArte: hayPaisajes(), pideArte: game.user.isGM && !hayPaisajes(), conFigura: !generica(a.img),
      nueva: g && !s.creado && !a.infancia,
      atributos: ATRIBUTOS.map(k => ({ k, v: s.atributos[k], base: a._source.system.atributos[k], nombre: L(`atr.${k}`), texto: L(`atrTexto.${k}`), alto: Math.min(6, s.atributos[k]) })),
      corazones: puntos("corazon", s.corazon), patitas: g ? puntos("amiaustad", s.amiaustad) : [], corazonTexto: L("palabra.de", { v: s.corazon.value, max: s.corazon.max }), amiaustadTexto: g ? L("palabra.de", { v: s.amiaustad.value, max: s.amiaustad.max }) : "",
      sabidas: habs.filter(h => h.sabe), otras: habs.filter(h => !h.sabe), todas: habs,
      hechizos: a.de("hechizo").sort((x, y) => x.system.nivel - y.system.nivel || x.name.localeCompare(y.name, "es")).map(i => ({ ...obj(i), atributo: SENDAS[i.system.senda], senda: L(`senda.${i.system.senda}`), dura: i.system.duracion ? L(`duracion.${i.system.duracion}`) : "" })), sinMiaugia: s.sinMiaugia,
      activos: a.de("hechizo").filter(i => i.system.activo).map(i => ({ id: i.id, nombre: i.name, dura: L(`duracion.${i.system.duracion || "sin"}`) })),
      mochila: enHueco.map(obj), libres: purr.filter(i => i.system.libre).map(obj), vacios: g ? Array.from({ length: Math.min(200, Math.max(0, a.huecos - enHueco.length)) }) : [], ocupados: enHueco.length, huecos: g ? a.huecos : 0, demas: g && enHueco.length > a.huecos,
      comunes: a.de("objeto").filter(i => !i.system.purrecioso && !i.system.cofre).map(obj), cofre: a.de("objeto").filter(i => i.system.cofre).map(obj),
      heridas: s.heridas.map(h => ({ ...h, nombre: L(`herida.${HERIDAS[h.tipo].clave}.nombre`), texto: L(`herida.${HERIDAS[h.tipo].clave}.texto`), quedan: h.dias ? cuantos("dias", h.dias) : "" })),
      rina: mio && { tipo: L(`rina.${combate.tipo}`), garras: combate.tipo === "garras", leToca: combate.disponible(mio) && combate.lado(mio) === combate.bando, reserva: combate.reserva[combate.lado(mio)] },
      bando: g ? "" : L(`bando.${s.bando}`), bandos: Object.fromEntries(["rivales", "neutrales", "amigos"].map(k => [k, L(`bando.${k}`)])), monedas: g ? cuantos("monedas", s.monedas, { n: String(s.monedas).replace(".", ",") }) : "",
      notasHTML: await enriquecer(s.notas, a), gatributoHTML: a.infancia ? await enriquecer(a.infancia.system.gatributo.texto, a) : ""
    });
  }
  async _onRender(c, o) {
    await super._onRender(c, o);
    encender(this);
    const el = this.element, torre = el.querySelector(".dk-torre");
    el.classList.toggle("dk-editando", c.editando);
    if (torre && this._torre !== torre) {
      this._torre = torre;
      const pisos = [...torre.querySelectorAll("[data-piso]")], botones = [...el.querySelectorAll(".dk-indice [data-a]")];
      // El índice marca por qué tramo se va.
      const mover = () => { const t = torre.scrollTop, k = t / Math.max(1, torre.scrollHeight - torre.clientHeight); const p = pisos.filter(p => p.offsetTop <= t + torre.clientHeight * 0.35).at(-1) ?? pisos[0]; for (const b of botones) b.toggleAttribute("aria-current", b.dataset.a === (k > 0.985 ? pisos.at(-1) : p)?.dataset.piso); };
      torre.addEventListener("scroll", mover, { passive: true }); mover();
      // Al pintar por primera vez la ventana aún no tiene su ancho, y después se puede estirar: se mide cuando cambia.
      this._medidor?.disconnect(); this._medidor = new ResizeObserver(() => { mover(); const n = torre.querySelector(".dk-nombre"); if (n) encajar(n); }); this._medidor.observe(torre);
    }
    const foto = el.querySelector(".dk-figura img");
    if (foto) { const ver = () => foto.closest(".dk-figura").classList.toggle("dk-marco", !recortada(foto)); foto.complete && foto.naturalWidth ? ver() : foto.addEventListener("load", ver, { once: true }); }
    const n = el.querySelector(".dk-nombre"); if (n) encajar(n);
    // Arrastrar un atributo o una habilidad a la barra crea su macro.
    for (const x of el.querySelectorAll("[data-prueba]")) x.addEventListener("dragstart", ev => { ev.stopPropagation(); ev.dataTransfer.setData("text/plain", JSON.stringify({ type: "DKPrueba", nombre: `${this.document.name}: ${x.dataset.nombre}`, uuid: this.document.uuid, que: x.dataset.prueba })); });
    for (const x of el.querySelectorAll("[data-suma]")) x.addEventListener("change", ev => { const t = ev.target.value.trim(), v = foundry.utils.getProperty(this.document, ev.target.name); if (/^[+-]\d+$/.test(t)) ev.target.value = Math.max(0, v + Number(t)); }, { capture: true });
  }
  _onClose(o) { this._medidor?.disconnect(); this._medidor = this._torre = null; super._onClose(o); }
  async _onDropItem(ev, item) {
    if (item?.type === "infancia" && this.isEditable) { if (!this.document.infancia || await confirmar(item.name, L("creacion.cambiar"))) await ponerInfancia(this.document, item, { objetos: !this.document.purreciosos.length }); return item; }
    if (item?.type === "hechizo" && item.parent !== this.document && this.document.items.some(i => i.type === "hechizo" && i.name === item.name)) { avisar(L("avisos.yaLoSabe", { nombre: this.document.name, hechizo: item.name })); return null; }
    return super._onDropItem(ev, item);
  }
}
const pieDe = i => [i.type === "hechizo" ? `${L(`senda.${i.system.senda}`)} · ${L("palabra.nivel", { n: i.system.nivel })}` : "", i.system.original, i.system.pagina ? L("palabra.pagina", { n: i.system.pagina }) : ""].filter(Boolean).join(" · ");
export const consejo = i => `<div class="dk-consejo"><h4>${esc(i.name)}</h4>${i.system.descripcion || ""}<small>${esc(pieDe(i))}</small></div>`;

/** ¿La imagen tiene las esquinas transparentes? Entonces es una figura suelta y se planta en el tejado sin marco. */
function recortada(img) {
  if (/\.svg(\?|$)/i.test(img.src)) return true;
  try {
    const c = Object.assign(img.ownerDocument.createElement("canvas"), { width: 24, height: 24 }), g = c.getContext("2d");
    g.drawImage(img, 0, 0, 24, 24);
    const d = g.getImageData(0, 0, 24, 24).data, a = (x, y) => d[(y * 24 + x) * 4 + 3];
    return [a(0, 0), a(23, 0), a(1, 6), a(22, 6)].filter(v => v < 40).length >= 3;
  } catch { return false; } // Una imagen de otro servidor no se puede leer.
}
/** El nombre es lo más grande de la hoja: se encoge hasta caber y, si quedaría pequeño, se parte en renglones. */
export function encajar(el) {
  const w = el.parentElement.clientWidth, mayor = Math.min(190, w * 0.25); if (!w) return;
  const medir = (renglones, minimo) => {
    el.style.setProperty("white-space", renglones ? "normal" : "nowrap", "important");
    for (let t = mayor; ; t -= 4) {
      el.style.setProperty("font-size", `${t}px`, "important");
      const cabe = el.scrollWidth <= w + 1 && el.offsetHeight <= (renglones ? (w < 520 ? 135 : 210) : Math.max(230, t * 1.3));
      if (cabe || t <= minimo) return cabe;
    }
  };
  if (!medir(false, 64)) medir(true, 26);
}

export class HojaGatito extends HojaPersonaje { static DEFAULT_OPTIONS = { classes: ["dk-gatito"] }; }
export class HojaExtra extends HojaPersonaje { static DEFAULT_OPTIONS = { classes: ["dk-extra"], position: { width: 860, height: 800 } }; }

/* ---------- Objetos, hechizos e infancias ---------- */
export class HojaObjeto extends Comun(ItemSheetV2) {
  static DEFAULT_OPTIONS = { classes: ["dk-objeto"], position: { width: 540, height: 620 }, actions: { contar() { const i = this.document; crearTarjeta("nota", { titulo: i.name, html: i.type === "infancia" ? i.system.gatributo.texto : i.system.descripcion, img: i.img, pie: pieDe(i) }, { actor: i.actor }); } } };
  static PARTS = { ficha: { template: `${RUTA}/templates/objeto.hbs`, scrollable: [""] } };
  async _onRender(c, o) { await super._onRender(c, o); encender(this); }
  async _prepareContext(o) {
    const c = await super._prepareContext(o), i = this.document, s = i.system;
    return Object.assign(c, {
      item: i, tipo: L(`tipo.${i.type}`), esInfancia: i.type === "infancia", esHechizo: i.type === "hechizo", esObjeto: i.type === "objeto", pie: pieDe(i), atributo: i.type === "hechizo" ? SENDAS[s.senda] : "",
      figura: i.type === "infancia" ? retratoDe(i.name)?.img ?? i.img : i.img,
      sendas: Object.fromEntries(Object.keys(SENDAS).map(k => [k, L(`senda.${k}`)])), duraciones: Object.fromEntries(["", "alba", "anochecer", "antes"].map(k => [k, L(`duracion.${k || "sin"}`)])), categorias: Object.fromEntries(["reino", "raros", "animales"].map(k => [k, L(`categoria.${k}`)])),
      objetos: s.objetos?.map(o => o.nombre) ?? [], html: await enriquecer(s.descripcion, i), gatributoHTML: s.gatributo ? await enriquecer(s.gatributo.texto, i) : ""
    });
  }
}
export { slug };
