/** Creación guiada (13-35): una sola ventana, con las cuentas siempre a la vista. */
import { ATRIBUTOS, CATEGORIAS, HABILIDADES, ID, L, PETATE, RASGOS, RUTA, SENDAS, gato } from "./config.mjs";
import { casillaRasgo, categoriaInfancia, revisarCreacion } from "./reglas.mjs";
import { retratoDe, slug } from "./arte.mjs";
import { NOMBRES } from "./nombres.mjs";
import { avisar, confirmar, dado6, nota } from "./tarjetas.mjs";

const { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const cargar = async p => (await game.packs.get(`${ID}.${p}`)?.getDocuments() ?? []).sort((a, b) => a.sort - b.sort);
export const objetoVacio = (nombre, x = {}) => ({ name: nombre, type: "objeto", system: { purrecioso: true, ...x } });

/** Pone una infancia en la ficha: el gatributo, los cinco objetos y, si tocan, los huecos y objetos de más. */
export async function ponerInfancia(a, doc, { objetos = true } = {}) {
  const vieja = a.infancia, o = doc.toObject(); delete o._id;
  if (vieja) await vieja.delete();
  const lista = [o];
  if (objetos) {
    const p = await cargar("objetos"), de = x => { const d = p.find(d => d.name === x.nombre)?.toObject(); if (d) delete d._id; return d ?? objetoVacio(x.nombre, { arma: x.arma, original: x.original, pagina: doc.system.pagina }); };
    lista.push(...doc.system.objetos.map(de), ...Array.from({ length: doc.system.aElegir }, () => objetoVacio(L("creacion.aElegir"))));
    if (!a.de("objeto").some(i => !i.system.purrecioso)) lista.push(...PETATE.map(k => ({ name: L(`petate.${k}`), type: "objeto", system: { purrecioso: false, pagina: 23 } })));
  }
  await a.createEmbeddedDocuments("Item", lista, { dkSinLimite: true });
}

export class Creacion extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    classes: [ID, "dk-ventana", "dk-creacion"], tag: "form", position: { width: 880, height: 820 }, window: { title: "DK.creacion.titulo", icon: "fa-solid fa-cat", resizable: true },
    actions: {
      infancia(_e, el) { this.e.infancia = el.dataset.id; this.e.hechizos = this.e.hechizos.slice(0, 2); this.render(); },
      async azarInfancia() { const c = categoriaInfancia(await dado6()), n = await dado6(), d = await this.docs(); this.e.infancia = d.infancias.filter(i => i.system.categoria === c)[n - 1]?.id ?? ""; this.render(); },
      punto(_e, el) { const k = el.dataset.k, v = this.e.atributos[k] + Number(el.dataset.d), total = Object.values(this.e.atributos).reduce((a, b) => a + b, 0) + Number(el.dataset.d); if (v >= 1 && v <= 5 && total <= 8) this.e.atributos[k] = v; this.render(); },
      habilidad(_e, el) { this.#alternar("habilidades", el.dataset.k, 2); },
      async hechizo(_e, el) { this.#alternar("hechizos", el.dataset.k, 2 + (await this.elegida())?.system.hechizos || 2); },
      rasgo(_e, el) { this.e.rasgo = el.dataset.k; this.render(); },
      async azarRasgo() { const [f, c] = casillaRasgo(await dado6(), await dado6()); this.e.rasgo = L(`rasgo.${RASGOS[f][c]}`); this.render(); },
      azarNombre() { this.e.nombre = NOMBRES[Math.floor(Math.random() * NOMBRES.length)]; this.render(); },
      async terminar() { if (this._acabando) return; this._acabando = true; try { await this.#terminar(); } finally { this._acabando = false; } } // Dos clics no crean dos mochilas.
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/creacion.hbs`, scrollable: [""] } };
  constructor(o) {
    super(o);
    this.actor = o.actor;
    this.e = { nombre: o.actor.system.creado ? o.actor.name : "", infancia: "", atributos: { fuerte: 1, listo: 1, mono: 1 }, habilidades: [], hechizos: [], rasgo: "" };
  }
  async docs() { return this.cache ??= { infancias: await cargar("infancias"), hechizos: await cargar("hechizos") }; }
  async elegida() { return (await this.docs()).infancias.find(i => i.id === this.e.infancia); }
  #alternar(que, k, tope) {
    const l = this.e[que], i = l.indexOf(k);
    if (i >= 0) l.splice(i, 1); else if (l.length < tope) l.push(k); else return avisar(L(`creacion.tope.${que}`, { n: tope }));
    this.render();
  }
  async #cuentas() { const inf = await this.elegida(), pedidos = 2 + (inf?.system.hechizos ?? 0); return { inf, pedidos, r: revisarCreacion({ ...this.e, hechizosPedidos: pedidos, infancia: inf }) }; }
  async _prepareContext() {
    const d = await this.docs(), { inf, pedidos, r } = await this.#cuentas(), figura = i => retratoDe(i.name)?.img ?? gato(slug(i.name));
    return {
      e: this.e, r, listo: !r.faltas.length, faltas: r.faltas.map(f => L(`creacion.falta.${f}`)), infancia: inf && { nombre: inf.name, img: figura(inf), s: inf.system },
      categorias: CATEGORIAS.map(c => ({ nombre: L(`categoria.${c}`), texto: L(`categoria.${c}Texto`), l: d.infancias.filter(i => i.system.categoria === c).map(i => ({ id: i.id, nombre: i.name, img: figura(i), sel: i === inf })) })),
      atributos: ATRIBUTOS.map(k => ({ k, v: this.e.atributos[k], nombre: L(`atr.${k}`), texto: L(`atrTexto.${k}`) })), corazon: this.e.atributos.fuerte + this.e.atributos.listo, amiaustad: this.e.atributos.mono,
      habilidades: HABILIDADES.map(k => ({ k, nombre: L(`hab.${k}`), texto: L(`habTexto.${k}`), sel: this.e.habilidades.includes(k) })), quedanHab: 2 - this.e.habilidades.length,
      sendas: Object.entries(SENDAS).map(([k, atributo]) => ({ k, atributo, nombre: L(`senda.${k}`), l: d.hechizos.filter(h => h.system.senda === k).map(h => ({ id: h.id, nombre: h.name, nivel: h.system.nivel, html: h.system.descripcion, sel: this.e.hechizos.includes(h.id) })) })), quedanHec: pedidos - this.e.hechizos.length,
      rasgos: RASGOS.flat().map(k => L(`rasgo.${k}`)).map(n => ({ n, sel: n === this.e.rasgo }))
    };
  }
  _onRender(c, o) {
    super._onRender(c, o);
    if (this._listo === this.element) return;
    this._listo = this.element;
    this.element.addEventListener("submit", ev => ev.preventDefault());
    this.element.addEventListener("change", ev => { const k = ev.target.name; if (k in this.e) { this.e[k] = ev.target.value; this.render(); } });
  }
  async #terminar() {
    const { inf, r } = await this.#cuentas(), d = await this.docs();
    if (r.faltas.length && !(game.user.isGM && inf && await confirmar(L("creacion.faltan"), `${r.faltas.map(f => L(`creacion.falta.${f}`)).join(" ")} ${L("creacion.igual")}`))) return avisar(L(`creacion.falta.${r.faltas[0]}`));
    const a = this.actor, viejos = a.items.filter(i => ["infancia", "hechizo"].includes(i.type) || (i.type === "objeto" && i.system.purrecioso)).map(i => i.id);
    if (viejos.length) await a.deleteEmbeddedDocuments("Item", viejos);
    await ponerInfancia(a, inf);
    const h = this.e.hechizos.map(id => d.hechizos.find(x => x.id === id)).filter(Boolean).map(x => { const o = x.toObject(); delete o._id; return o; });
    if (h.length) await a.createEmbeddedDocuments("Item", h);
    const at = this.e.atributos, nombre = this.e.nombre.trim() || a.name, arte = retratoDe(inf.name) ?? { img: gato(slug(inf.name)), cara: gato(slug(inf.name), true) }, propio = !a.img?.startsWith(`${RUTA}/assets/`) && !a.img?.startsWith("dungeonandkittens-manual/") && !a.img?.startsWith("icons/svg/");
    await a.update({ name: nombre, ...(propio ? {} : { img: arte.img, "prototypeToken.texture.src": arte.cara }), "prototypeToken.name": nombre,
      "system.atributos": at, "system.habilidades": [...this.e.habilidades], "system.rasgo": this.e.rasgo, "system.creado": true, "system.corazon.value": at.fuerte + at.listo, "system.amiaustad.value": at.mono });
    await this.close();
    await nota(L("creacion.hecho"), L("creacion.hechoTexto", { nombre, infancia: inf.name }), { actor: a });
    a.sheet?.render({ force: true });
  }
}
export const crear = actor => new Creacion({ actor, id: `dk-creacion-${actor.id}` }).render({ force: true });
