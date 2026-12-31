/** Reglas puras, sin Foundry: es lo que comprueban las pruebas. */

/** Dados de una tirada: 3, 4 con ventaja y 2 con desventaja; si hay de las dos, se anulan todas (46). */
export function cuantosDados(ventajas, desventajas) {
  if (ventajas > 0 && desventajas > 0) return 3;
  return ventajas > 0 ? 4 : desventajas > 0 ? 2 : 3;
}
export const esExito = (dado, atributo) => dado <= atributo; // (16)
export const exitosDe = (dados, atributo) => dados.filter(d => esExito(d, atributo)).length;
/** Tres dados iguales (52). */
export const hayTriple = dados => dados.some(d => dados.filter(x => x === d).length >= 3);
/** La amiaustad suma éxitos sin pasar de 4 en total (54). */
export const conAmiaustad = (exitos, puntos) => Math.max(exitos, Math.min(4, exitos + puntos));
/** Qué pasa según los éxitos y la dificultad (49). Sin dificultad es una acción abierta (50). */
export function resultado(exitos, dificultad) {
  if (!dificultad) return "abierta";
  return exitos >= dificultad ? "exito" : exitos > 0 ? "parcial" : "fallo";
}
export const corazonMaximo = a => a.fuerte + a.listo; // (18)
export const amiaustadMaxima = a => a.mono; // (18)

/** Experiencia (42): el doble del nivel al que se sube, de uno en uno; 2 por habilidad o hechizo; el objeto extra, 4 (o 5 según el apéndice). */
export const COSTES = { atributo: nivel => nivel * 2, habilidad: 2, hechizo: 2, hueco: 4 };

/** Acciones en grupo (52): sale bien si lo consigue la mayoría. */
export const grupoSale = (logrados, total) => total > 0 && logrados > total / 2;

/** Accidente miáugico (38). */
export function accidente(d) {
  return {
    1: { funciona: true }, 2: { funciona: false, gratis: true }, 3: { funciona: true, duracion: true },
    4: { funciona: true, corazon: 1 }, 5: { funciona: true, otro: true }, 6: { funciona: false }
  }[d];
}

/** Quién lleva la iniciativa después de una acción (58): la agresiva la entrega; si al otro bando no le queda nadie, sigue el mismo. */
export function siguienteBando(bando, agresiva, quedan) {
  const otro = bando === "gatitos" ? "rivales" : "gatitos";
  if (!quedan.gatitos && !quedan.rivales) return { bando: agresiva ? otro : bando, nuevo: true };
  const quiere = agresiva ? otro : bando;
  return { bando: quedan[quiere] ? quiere : quiere === "gatitos" ? "rivales" : "gatitos", nuevo: false };
}
/** La defensa anula éxitos de cualquier ataque del turno hasta gastarse (59, 63-64). */
export const defender = (exitos, reserva) => { const n = Math.min(exitos, reserva); return { pasan: exitos - n, reserva: reserva - n, anulados: n }; };

/** Reparto de 8 puntos con un mínimo de 1 y un máximo de 5, dos habilidades y dos hechizos (14). */
export function revisarCreacion({ atributos, habilidades, hechizos, hechizosPedidos = 2, infancia, nombre, rasgo }) {
  const gastados = atributos.fuerte + atributos.listo + atributos.mono, faltas = [];
  if (!nombre?.trim()) faltas.push("nombre");
  if (!infancia) faltas.push("infancia");
  if (gastados !== 8 || Object.values(atributos).some(v => v < 1 || v > 5)) faltas.push("atributos");
  if (habilidades.length !== 2) faltas.push("habilidades");
  if (hechizos.length !== hechizosPedidos) faltas.push("hechizos");
  if (!rasgo?.trim()) faltas.push("rasgo");
  return { gastados, libres: 8 - gastados, faltas };
}
/** Fila del 2.º dado y columna del 1.º por parejas (24). */
export const casillaRasgo = (d1, d2) => [d2 - 1, Math.ceil(d1 / 2) - 1];
/** 1-4 gatitos del Reino, 5 bichos raros, 6 otros animales (25). */
export const categoriaInfancia = d => (d <= 4 ? "reino" : d === 5 ? "raros" : "animales");
