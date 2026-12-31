/** Constantes del juego. Los números entre paréntesis son páginas del manual básico. */
export const ID = "dungeonandkittens";
export const RUTA = `systems/${ID}`;
export const icono = n => `${RUTA}/assets/iconos/${n}.svg`;
/** Icono de una infancia, para quien no ha importado las ilustraciones. */
export const gato = n => icono(`infancia-${n}`);
/** Texto de lang/es.json, con datos si hacen falta. */
export const L = (k, d) => (d ? game.i18n.format(`DK.${k}`, d) : game.i18n.localize(`DK.${k}`));
/** Singular o plural: usa `clave.uno` o `clave.varios`. */
export const cuantos = (k, n, d = {}) => L(`${k}.${Math.abs(n) === 1 ? "uno" : "varios"}`, { n, ...d });

export const ATRIBUTOS = ["fuerte", "listo", "mono"]; // (15)
/** Las 24 habilidades (19-21), en el orden de la hoja oficial. */
export const HABILIDADES = ["bestias", "cocinar", "dibujar", "informacion", "camino", "curar", "herbologia", "sombras", "bufar", "cazador", "calma", "leyes", "gentes", "musica", "sigilo", "hurtar", "cielo", "leer", "aranar", "encantar", "buscar", "culete", "labia", "cacharrear"];
/** Atributo con el que el manual usa cada habilidad en sus ejemplos y reglas; solo sirve para proponerlo. */
export const SUGERIDO = { culete: "fuerte", aranar: "fuerte", bufar: "fuerte", calma: "fuerte", cacharrear: "listo", sigilo: "listo", curar: "listo", buscar: "listo", informacion: "listo", camino: "listo", herbologia: "listo", cazador: "listo", leyes: "listo", gentes: "listo", cielo: "listo", leer: "listo", sombras: "listo", bestias: "mono", encantar: "mono", labia: "mono", musica: "mono", cocinar: "listo", dibujar: "mono", hurtar: "listo" };
/** Sendas de la miaugia (37-41) y su atributo. */
export const SENDAS = { torre: "fuerte", salon: "fuerte", artesana: "listo", campestre: "listo", urbana: "mono", caravana: "mono" };
export const DIFICULTADES = [1, 2, 3, 4]; // fácil, media, difícil, legendaria (48)
export const CATEGORIAS = ["reino", "raros", "animales"]; // (25)
/** Tabla de rasgos (24): [fila][columna], columna por pares del primer dado. */
export const RASGOS = [["carinoso", "indeciso", "mandon"], ["escandaloso", "revoltoso", "miedica"], ["enfadon", "triston", "atrevido"], ["frio", "ingenuo", "despistado"], ["avaricioso", "orgulloso", "cabezota"], ["repipi", "vago", "timido"]];
/** Heridas de una riña de garras (60). */
export const HERIDAS = {
  1: { clave: "magulladuras" },
  2: { clave: "leve", desventaja: true, hasta: "descanso" },
  3: { clave: "seria", desventaja: true, hasta: "aventura" },
  4: { clave: "grave", inutil: true, dias: 1 },
  5: { clave: "muygrave", inutil: true, dias: "1d6", sinMiaugia: true, hasta: "aventura" },
  6: { clave: "critica", inutil: true, dias: "1d6", sinMiaugia: true, hasta: "aventura", pierde: true }
};
/** Guía para crear extras (65): puntos de atributo, habilidades, hechizos y objetos. */
export const FUERZAS = { flojo: [6, 1, [0, 0], [1, 1]], normal: [8, 2, [1, 2], [2, 3]], fuerte: [10, 3, [2, 3], [3, 4]], tremendo: [12, 4, [3, 3], [4, 5]] };
/** Lo que llevan todos los gatitos además de sus objetos purreciosos (23). */
export const PETATE = ["manta", "navaja", "cuchara", "cazo", "odre", "yesca", "velas", "jabon", "cepillo", "gatuchuches"];
export const HUECOS = 5; // (23)
/** Acciones de una riña gatuna (58-59, 281). */
export const ACCIONES = {
  atacar: { agresiva: true, icono: "fa-hand-fist" }, estorbar: { agresiva: true, icono: "fa-person-falling" },
  defender: { icono: "fa-shield-cat" }, ayudar: { icono: "fa-handshake-angle" }, moverse: { icono: "fa-person-running" }, interactuar: { icono: "fa-hand-sparkles" }, hechizo: { icono: "fa-wand-magic-sparkles" }
};
/** Qué atributos y habilidades valen en cada tipo de riña (59, 281). */
export const ATAQUE = { colmillos: { atributos: ["fuerte", "mono"], habilidades: null }, garras: { atributos: ["fuerte", "listo"], habilidades: ["aranar"] } };
export const DEFENSA = { atributos: ["fuerte", "listo"], habilidades: ["calma", "culete"] };
