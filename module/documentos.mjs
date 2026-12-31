import { HUECOS, ID, L, cuantos, gato, icono } from "./config.mjs";

export class DKActor extends Actor {
  static getDefaultArtwork(d) {
    if (d?.type === "extra") { const src = icono("extra"); return { img: src, texture: { src } }; }
    return { img: gato("joven-noble"), texture: { src: gato("joven-noble", true) } };
  }
  async _preCreate(datos, opciones, usuario) {
    if (await super._preCreate(datos, opciones, usuario) === false) return false;
    const g = this.type === "gatito", bando = this.system.bando;
    this.updateSource({ prototypeToken: { actorLink: g, disposition: g || bando === "amigos" ? 1 : bando === "neutrales" ? 0 : -1, bar1: { attribute: "corazon" }, bar2: { attribute: g ? "amiaustad" : null }, displayBars: 20, displayName: g ? 30 : 20, ...(datos.prototypeToken ?? {}) } });
  }

  get esGatito() { return this.type === "gatito"; }
  de(tipo) { return this.items.filter(i => i.type === tipo).sort((a, b) => a.sort - b.sort); }
  get infancia() { return this.items.find(i => i.type === "infancia") ?? null; }
  sabe(h) { return this.system.habilidades.includes(h); }

  /* ---------- Mochila (23) ---------- */
  get purreciosos() { return this.de("objeto").filter(i => i.system.purrecioso && !i.system.cofre); }
  get ocupados() { return this.purreciosos.filter(i => !i.system.libre).length; }
  get huecos() { return this.esGatito ? HUECOS + this.system.huecos + (this.infancia?.system.huecos ?? 0) : Infinity; }

  /* ---------- Corazón (53) ---------- */
  async herir(n) {
    n = Math.min(Math.max(0, Math.trunc(n)), this.system.corazon.value);
    if (!n) return 0;
    const queda = this.system.corazon.value - n;
    await this.update({ "system.corazon.value": queda, ...(queda === 0 ? { "system.fuera": true } : {}) });
    return n;
  }
  /** Recuperar Corazón también devuelve al juego a quien estaba a 0. */
  async curar(n) {
    const { value, max } = this.system.corazon, sube = Math.min(max - value, Math.max(0, Math.trunc(n)));
    if (sube > 0) await this.update({ "system.corazon.value": value + sube, "system.fuera": false });
    return Math.max(0, sube);
  }
  async animar(n) {
    const { value, max } = this.system.amiaustad, sube = Math.min(max - value, n);
    if (sube > 0) await this.update({ "system.amiaustad.value": value + sube });
    return Math.max(0, sube);
  }
  async gastarAmiaustad(n = 1) {
    if (!this.esGatito || this.system.amiaustad.value < n) return false;
    await this.update({ "system.amiaustad.value": this.system.amiaustad.value - n });
    return true;
  }

  async _preUpdate(cambios, opciones, usuario) {
    if (foundry.utils.hasProperty(cambios, "system.corazon.value")) opciones.dkAntes = this.system.corazon.value;
    return super._preUpdate(cambios, opciones, usuario);
  }
  _onUpdate(cambios, opciones, usuario) {
    super._onUpdate(cambios, opciones, usuario);
    const v = foundry.utils.getProperty(cambios, "system.corazon.value");
    if (v !== undefined && opciones.dkAntes !== undefined && v !== opciones.dkAntes) this.#flotar(v - opciones.dkAntes);
    if (game.userId === usuario && foundry.utils.hasProperty(cambios, "system")) this.marcar();
  }
  /** Los estados del token siguen a la ficha. */
  async marcar() {
    const s = this.system, quiere = { fuera: s.fuera, herido: s.heridas.length > 0, ayudado: s.ventaja > 0, estorbado: s.desventaja > 0 };
    for (const [k, active] of Object.entries(quiere)) if (this.statuses.has(k) !== active) await this.toggleStatusEffect(k, { active, overlay: k === "fuera" });
  }
  #flotar(dif) {
    if (!globalThis.canvas?.ready) return;
    for (const t of this.getActiveTokens()) canvas.interface?.createScrollingText(t.center, cuantos("flotar", dif, { n: dif > 0 ? `+${dif}` : `−${-dif}` }), { anchor: 1, direction: dif < 0 ? 2 : 1, fontSize: 30, fill: dif < 0 ? "#e65f43" : "#7cc07a", stroke: 0x1d1426, strokeThickness: 5 });
  }
  getRollData() { const s = this.system; return { ...s.atributos, corazon: s.corazon.value, amiaustad: s.amiaustad?.value ?? 0 }; }
}

export class DKItem extends Item {
  static getDefaultArtwork(d) { return { img: icono({ infancia: "infancia", hechizo: "hechizo" }[d?.type] ?? "objeto") }; }
  async _preCreate(datos, opciones, usuario) {
    if (await super._preCreate(datos, opciones, usuario) === false) return false;
    // Con la mochila llena, lo nuevo va al cofre en vez de perderse (23).
    const a = this.actor;
    if (this.type === "objeto" && a?.esGatito && this.system.purrecioso && !this.system.libre && !this.system.cofre && !opciones.dkSinLimite && a.ocupados >= a.huecos) {
      this.updateSource({ "system.cofre": true });
      ui.notifications.warn(L("avisos.mochilaLlena", { nombre: a.name, objeto: this.name }));
    }
  }
}

/** Los gatitos de la partida: los que lleva algún jugador o, si no hay, todos. */
export function gatitos() {
  const todos = game.actors.filter(a => a.type === "gatito"), con = todos.filter(a => a.hasPlayerOwner || a.getActiveTokens?.().length);
  return con.length ? con : todos;
}
export function miGatito() {
  const t = globalThis.canvas?.tokens?.controlled?.find(t => t.actor?.isOwner)?.actor;
  return t ?? game.user.character ?? (game.user.isGM ? null : gatitos().find(a => a.isOwner)) ?? null;
}
