import "./i18n-simulado.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import { COSTES, accidente, casillaRasgo, categoriaInfancia, conAmiaustad, corazonMaximo, cuantosDados, defender, exitosDe, grupoSale, hayTriple, resultado, revisarCreacion, siguienteBando } from "../module/reglas.mjs";

test("ejemplos de tirada (17, 47)", () => {
  assert.equal(exitosDe([4, 4, 6], 3), 0); // Bobbin
  assert.equal(exitosDe([3, 2, 6], 3), 2); // Mookie
  assert.equal(exitosDe([1, 2, 2], 2), 3); // Bib
  assert.equal(exitosDe([2, 4, 6], 4), 2); // Feeder, antes de repetir
  assert.equal(exitosDe([2, 4, 3], 4), 3); // y después
  assert.equal(exitosDe([2, 4, 5, 5], 3), 1); // Roxy (50)
});
test("ventajas y desventajas (46)", () => { assert.equal(cuantosDados(0, 0), 3); assert.equal(cuantosDados(1, 0), 4); assert.equal(cuantosDados(3, 0), 4); assert.equal(cuantosDados(0, 2), 2); assert.equal(cuantosDados(1, 3), 3); });
test("éxito, a medias y desastre (49)", () => { assert.equal(resultado(3, 2), "exito"); assert.equal(resultado(2, 3), "parcial"); assert.equal(resultado(0, 1), "fallo"); assert.equal(resultado(2, 0), "abierta"); });
test("triples (52)", () => { assert.ok(hayTriple([2, 5, 2, 2])); assert.ok(!hayTriple([2, 2, 5, 5])); });
test("la amiaustad no pasa de 4 éxitos (54)", () => { assert.equal(conAmiaustad(3, 2), 4); assert.equal(conAmiaustad(4, 1), 4); assert.equal(conAmiaustad(0, 1), 1); });
test("Corazón y costes (18, 42)", () => { assert.equal(corazonMaximo({ fuerte: 5, listo: 2, mono: 1 }), 7); assert.equal(COSTES.atributo(3), 6); });
test("grupo: hace falta la mayoría (52)", () => { assert.ok(grupoSale(2, 3)); assert.ok(!grupoSale(2, 4)); });
test("la riña de ejemplo pasa la iniciativa como en el manual (63-64)", () => {
  assert.deepEqual(siguienteBando("gatitos", true, { gatitos: 2, rivales: 3 }), { bando: "rivales", nuevo: false }); // Jacko
  assert.deepEqual(siguienteBando("rivales", true, { gatitos: 2, rivales: 2 }), { bando: "gatitos", nuevo: false }); // Flounder
  assert.deepEqual(siguienteBando("gatitos", false, { gatitos: 1, rivales: 2 }), { bando: "gatitos", nuevo: false }); // Veralynne se defiende
  assert.deepEqual(siguienteBando("gatitos", true, { gatitos: 0, rivales: 2 }), { bando: "rivales", nuevo: false }); // Spinnit
  assert.deepEqual(siguienteBando("rivales", true, { gatitos: 0, rivales: 1 }), { bando: "rivales", nuevo: false }); // Furnace; ya no quedan gatitos
  assert.deepEqual(siguienteBando("rivales", true, { gatitos: 0, rivales: 0 }), { bando: "gatitos", nuevo: true }); // Fulstop y turno nuevo
});
test("la defensa de Veralynne absorbe dos ataques (64)", () => { const a = defender(2, 4); assert.deepEqual(a, { pasan: 0, reserva: 2, anulados: 2 }); assert.deepEqual(defender(1, a.reserva), { pasan: 0, reserva: 1, anulados: 1 }); assert.equal(defender(3, 1).pasan, 2); });
test("accidentes (38), rasgos (24) e infancias (25)", () => { assert.ok(accidente(4).funciona && accidente(4).corazon === 1); assert.ok(!accidente(6).funciona); assert.ok(accidente(2).gratis); assert.deepEqual(casillaRasgo(6, 6), [5, 2]); assert.deepEqual(casillaRasgo(1, 3), [2, 0]); assert.equal(categoriaInfancia(4), "reino"); assert.equal(categoriaInfancia(6), "animales"); });
test("creación: 8 puntos, dos habilidades y dos hechizos (14)", () => {
  const e = { nombre: "Bibi", infancia: {}, atributos: { fuerte: 5, listo: 2, mono: 1 }, habilidades: ["bufar", "culete"], hechizos: ["a", "b"], rasgo: "Tímido" };
  assert.deepEqual(revisarCreacion(e).faltas, []); assert.deepEqual(revisarCreacion({ ...e, atributos: { fuerte: 5, listo: 2, mono: 3 } }).faltas, ["atributos"]); assert.deepEqual(revisarCreacion({ ...e, hechizosPedidos: 4 }).faltas, ["hechizos"]);
});
