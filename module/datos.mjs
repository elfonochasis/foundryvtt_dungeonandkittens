/** Modelos de datos de personajes y objetos. */
import { ATRIBUTOS, CATEGORIAS, HERIDAS, SENDAS } from "./config.mjs";
import { amiaustadMaxima, corazonMaximo } from "./reglas.mjs";

const { TypeDataModel } = foundry.abstract;
const { ArrayField, BooleanField, HTMLField, NumberField, SchemaField, StringField } = foundry.data.fields;
const num = (initial, o = {}) => new NumberField({ required: true, nullable: false, integer: true, min: 0, initial, ...o });
const txt = (initial = "", o = {}) => new StringField({ required: true, blank: true, initial, ...o });
const si = (initial = false) => new BooleanField({ required: true, initial });
const html = () => new HTMLField({ required: true, blank: true, initial: "" });

class Personaje extends TypeDataModel {
  static defineSchema() {
    return {
      atributos: new SchemaField(Object.fromEntries(ATRIBUTOS.map(k => [k, num(1, { max: 9 })]))),
      corazon: new SchemaField({ value: num(2), tope: new NumberField({ required: true, nullable: true, integer: true, min: 0, initial: null }), extra: num(0) }),
      habilidades: new ArrayField(txt()),
      heridas: new ArrayField(new SchemaField({ id: txt(), tipo: num(1, { choices: Object.keys(HERIDAS).map(Number) }), dias: num(0) })),
      fuera: si(), cuidado: si(), ventaja: num(0), desventaja: num(0), vela: si(),
      notas: html()
    };
  }
  prepareDerivedData() {
    this.corazon.max = (this.corazon.tope ?? corazonMaximo(this.atributos)) + this.corazon.extra;
  }
  /** Lo que sale de las heridas de garras (60). */
  get desventajaHerida() { return this.heridas.some(h => HERIDAS[h.tipo].desventaja); }
  get inutil() { return this.heridas.some(h => h.dias > 0); }
  get sinMiaugia() { return this.heridas.some(h => HERIDAS[h.tipo].sinMiaugia); }
}
export class Gatito extends Personaje {
  static defineSchema() {
    return {
      ...super.defineSchema(),
      amiaustad: new SchemaField({ value: num(1) }),
      rasgo: txt(), rasgoBien: si(), rasgoMal: si(),
      huecos: num(0), monedas: num(0, { integer: false }),
      experiencia: new SchemaField({ value: num(0), total: num(0) }),
      meta: txt(), creado: si()
    };
  }
  prepareDerivedData() {
    super.prepareDerivedData();
    this.amiaustad.max = amiaustadMaxima(this.atributos);
  }
}
export class Extra extends Personaje {
  static defineSchema() { return { ...super.defineSchema(), descripcion: txt(), original: txt(), pagina: num(0), bando: txt("rivales", { choices: ["rivales", "neutrales", "amigos"] }) }; }
}

class Ficha extends TypeDataModel { static defineSchema() { return { original: txt(), pagina: num(0), descripcion: html() }; } }
export class Infancia extends Ficha {
  static defineSchema() {
    return { ...super.defineSchema(), categoria: txt("reino", { choices: CATEGORIAS }), gatributo: new SchemaField({ nombre: txt(), original: txt(), texto: html() }),
      objetos: new ArrayField(new SchemaField({ nombre: txt(), original: txt(), arma: si() })), moneda: si(), huecos: num(0), hechizos: num(0), aElegir: num(0) };
  }
}
export class Hechizo extends Ficha {
  static defineSchema() {
    return { ...super.defineSchema(), senda: txt("torre", { choices: Object.keys(SENDAS) }), nivel: num(1, { min: 1, max: 4 }), duracion: txt("", { choices: ["", "alba", "anochecer", "antes"] }), efecto: txt(), gastado: si(), gratis: si(), activo: si() };
  }
  get atributo() { return SENDAS[this.senda]; }
}
export class Objeto extends Ficha {
  static defineSchema() { return { ...super.defineSchema(), purrecioso: si(true), arma: si(), libre: si(), cofre: si() }; }
}
export const ACTORES = { gatito: Gatito, extra: Extra };
export const ITEMS = { infancia: Infancia, hechizo: Hechizo, objeto: Objeto };
