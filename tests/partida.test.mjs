import test from "node:test";
import assert from "node:assert/strict";
import { cargar, como, director, esperar, jugador, leerPack, pintar, pulsar, simulador as sim } from "./simulador.mjs";
const B = await cargar(), G = n => new B.DKActor(structuredClone(leerPack("gatitos").find(a => a.name === n))), X = n => new B.DKActor(structuredClone(leerPack("extras").find(a => a.name === n)));
const ultimo = () => game.messages.contents.at(-1), datos = (m = ultimo()) => m.flags.dungeonandkittens.datos, dados = (...d) => sim.dados.push(...d), P = (m, k, x) => pulsar(B.prepararMensaje, m, k, x);
const token = a => ({ actor: a, name: a.name });

test("Bibi: derivados, habilidad y triple", async () => {
  const b = G("Bibi"); assert.equal(b.system.corazon.max, 7); assert.equal(b.system.amiaustad.max, 1);
  dados(3, 3, 3, 6); await B.tirar(b, { habilidad: "bufar", dificultad: 2 }, { rapido: true });
  const c = B.cuentas(datos()); assert.equal(datos().dados.length, 4); assert.equal(c.exitos, 3); assert.ok(c.triple); assert.equal(c.resultado, "exito");
});
test("repetir un dado con un objeto purrecioso, una vez cada objeto", async () => {
  const g = G("Grizzle"); dados(1, 5, 6); await B.tirar(g, { atributo: "fuerte", dificultad: 2 }, { rapido: true }); const m = ultimo();
  const capucha = g.purreciosos[0].id; sim.respuestas.push(capucha); dados(2); await P(m, "relanzar", { i: 1 });
  assert.equal(B.cuentas(datos(m)).resultado, "exito"); assert.equal(datos(m).usadas.length, 1); assert.ok(!B.fuentes(g, datos(m)).some(f => f.id === capucha));
});
test("amiaustad de un compañero, con dos personas a la vez", async () => {
  const c = G("Caramel"), m1 = G("Misty"); m1.dueno = jugador; jugador.character = m1;
  dados(6, 6, 6); await B.tirar(c, { atributo: "fuerte", dificultad: 2 }, { rapido: true }); const m = ultimo();
  await como(jugador, () => P(m, "amiaustad")); assert.equal(m1.system.amiaustad.value, 1);
  await Promise.all([P(m, "amiaustad"), como(jugador, () => P(m, "amiaustad"))]);
  assert.equal(datos(m).amiaustad, 3); assert.equal(B.cuentas(datos(m)).exitos, 3); assert.equal(m1.system.amiaustad.value, 0); assert.equal(c.system.amiaustad.value, 1);
  jugador.character = null;
});
test("hechizo: gastado, reactivar cuesta Corazón y accidente", async () => {
  const b = G("Bibi"), g = G("Blunk"), h = b.de("hechizo").find(i => i.name === "Primeros auxilios"); await g.herir(3);
  dados(6, 6, 1); await B.lanzar(b, h, { rapido: true }); const m = ultimo(); assert.ok(h.system.gastado); assert.equal(datos(m).dificultad, 2);
  dados(4); sim.respuestas.push(g.uuid); await P(m, "accidente"); assert.equal(b.system.corazon.value, 6); assert.equal(g.system.corazon.value, 3); assert.equal(datos(m).decision, "funciona");
  dados(1, 1, 6); await B.lanzar(b, h, { rapido: true }); assert.equal(b.system.corazon.value, 5); // confirm devuelve true en el simulador
  const n = ultimo(); sim.respuestas.push(g.uuid); await P(n, "surtir"); assert.equal(g.system.corazon.value, 4);
});
test("amuleto: sube el máximo hasta el amanecer", async () => {
  game.actors.clear(); const e = X("Lamia, la bibliotecaria"), g = G("Grizzle"); const h = e.de("hechizo").find(i => i.system.efecto === "amuleto");
  dados(1, 6, 6); await B.lanzar(e, h, { rapido: true }); sim.respuestas.push(g.uuid); await P(ultimo(), "surtir");
  assert.equal(g.system.corazon.max, 6); assert.equal(g.system.corazon.value, 6);
  sim.respuestas.push({ q: [g], segura: true }); await B.noche(); assert.equal(g.system.corazon.max, 5); assert.equal(g.system.corazon.value, 5);
});
test("a menos éxitos, elige la jugadora; si no es su gatito, no puede", async () => {
  const g = G("Grizzle"); dados(1, 6, 6); await B.tirar(g, { atributo: "listo", dificultad: 3 }, { rapido: true }); const m = ultimo();
  assert.equal(await como(jugador, () => P(m, "complicarse")), false); assert.ok(await P(m, "complicarse")); assert.equal(datos(m).decision, "complicarse"); assert.equal(await P(m, "conformarse"), false);
});
test("riña de garras de principio a fin", async () => {
  game.actors.clear(); const b = G("Bibi"), g = G("Grizzle"), r = X("Guardia real"), c = new B.DKCombat([b, g, r]); game.combat = c; b.dueno = g.dueno = jugador;
  sim.respuestas.push({ tipo: "garras", sorpresa: false, quienes: ["c0", "c1"] }); await c.startCombat(); await esperar();
  assert.equal(b.system.amiaustad.value, 0); assert.equal(g.system.amiaustad.value, 2); assert.equal(c.bando, "gatitos"); assert.equal(c.tipo, "garras");
  await como(jugador, () => B.pedir("tomar", { id: "c1" })); assert.equal(c.combatant.name, "Grizzle");
  dados(1, 2, 3); await como(jugador, () => B.defenderse(g, { rapido: true })); await P(ultimo(), "guardar"); assert.equal(c.reserva.gatitos, datos().guardados); const guardia = c.reserva.gatitos; assert.ok(guardia > 0);
  await c.nextTurn(); assert.equal(c.bando, "gatitos"); await B.pedir("tomar", { id: "c0" });
  game.user.targets = [token(r)]; dados(1, 2, 6); await B.atacar(b, { rapido: true }); const at = ultimo(); assert.equal(datos(at).rina, "garras"); assert.equal(datos(at).habilidad, "");
  await P(at, "golpear", { uuid: r.uuid }); assert.equal(r.system.corazon.value, 4); assert.equal(await P(at, "golpear", { uuid: r.uuid }), false);
  await P(at, "deshacer"); assert.equal(r.system.corazon.value, 6);
  assert.ok(await B.pedir("terminar", { agresiva: true })); assert.equal(c.bando, "rivales"); await B.pedir("tomar", { id: "c2" });
  game.user.targets = [token(b)]; dados(1, 2, 3); await B.atacar(r, { rapido: true }); const a2 = ultimo(); await P(a2, "absorber"); assert.equal(datos(a2).anulados, Math.min(3, guardia));
  await B.pedir("terminar", { agresiva: true }); assert.equal(c.round, 2); assert.equal(c.bando, "gatitos"); assert.deepEqual(c.reserva, { gatitos: 0, rivales: 0 });
  // Quedarse a 0 en garras: herida crítica y pérdida de atributo
  await b.herir(6); game.user.targets = [token(b)]; dados(1, 6, 6); await B.atacar(r, { rapido: true }); await P(ultimo(), "golpear", { uuid: b.uuid });
  assert.ok(b.system.fuera); const h = ultimo(); assert.equal(h.flags.dungeonandkittens.tipo, "herida"); dados(6, 3); await P(h, "herida"); assert.ok(b.system.sinMiaugia && b.system.inutil); await P(h, "pierde-fuerte"); assert.equal(b.system.atributos.fuerte, 4); assert.equal(b.system.corazon.max, 6);
  assert.equal(await B.lanzar(b, b.de("hechizo")[0], { rapido: true }), undefined);
  game.combat = null; game.user.targets = [];
});
test("descansos: comida, media jornada de cuidados y noche", async () => {
  game.actors.clear(); const g = G("Grizzle"), m = G("Misty"); await g.herir(4); await m.herir(1);
  sim.respuestas.push([g]); await B.comida(); assert.equal(g.system.corazon.value, 2);
  sim.respuestas.push(g.uuid); dados(1, 6, 6, 6); await B.cuidar(m).catch(() => {}); // el diálogo de tirada queda sin respuesta
  await B.tirar(m, { atributo: "listo", dificultad: 1, datos: { cuidaA: g.uuid } }, { rapido: true }); sim.dados.length = 0; const t = ultimo();
  if (B.cuentas(datos(t)).resultado === "exito") { await P(t, "cuidado"); assert.equal(g.system.corazon.value, 3); assert.ok(g.system.cuidado); await P(t, "cuidado"); assert.equal(g.system.corazon.value, 3); }
  const h = m.de("hechizo")[0]; await h.update({ "system.gastado": true, "system.activo": true, "system.duracion": "alba" });
  sim.respuestas.push({ q: [m], segura: false }); await B.noche(); assert.ok(!h.system.gastado && !h.system.activo); assert.equal(m.system.corazon.value, 6);
});
test("abrazo: no en plena riña y no a quien está entero", async () => {
  game.actors.clear(); const g = G("Grizzle"), m = G("Misty"); assert.equal(await B.pedir("abrazo", { de: g.uuid, uuid: m.uuid }), false); await m.herir(2);
  assert.ok(await B.pedir("abrazo", { de: g.uuid, uuid: m.uuid })); assert.equal(m.system.corazon.value, 5); assert.equal(g.system.amiaustad.value, 2);
  assert.equal(await como(jugador, () => B.pedir("abrazo", { de: g.uuid, uuid: m.uuid })), false);
});
test("experiencia y fin de aventura", async () => {
  game.actors.clear(); const g = G("Blunk"); await g.update({ "system.heridas": [{ id: "a", tipo: 3, dias: 0 }, { id: "b", tipo: 5, dias: 0 }] }); assert.ok(g.system.desventajaHerida);
  sim.respuestas.push({ a: [g], m: [], aventura: true }); await B.finSesion(); assert.equal(g.system.experiencia.value, 2); assert.equal(g.system.heridas.length, 0);
  await g.update({ "system.experiencia.value": 6 }); sim.respuestas.push("atr:listo"); await B.mejorar(g); assert.equal(g.system.atributos.listo, 3); assert.equal(g.system.corazon.max, 6); assert.equal(g.system.corazon.value, 6); assert.equal(g.system.experiencia.value, 0);
});
test("Joven noble: una moneda por sesión que no ocupa hueco", async () => {
  game.actors.clear(); const a = new B.DKActor({ name: "Jacko", type: "gatito" }); await B.ponerInfancia(a, game.packs.get("dungeonandkittens.infancias").index.find(i => i.name === "Joven noble"));
  assert.equal(a.ocupados, 5); await B.nuevaSesion(); assert.equal(a.ocupados, 5); assert.equal(a.purreciosos.length, 6);
  const o = new B.DKActor({ name: "Oso", type: "gatito" }); await B.ponerInfancia(o, game.packs.get("dungeonandkittens.infancias").index.find(i => i.name === "Osezno")); assert.equal(o.huecos, 7); assert.equal(o.ocupados, 7);
  await a.createEmbeddedDocuments("Item", [{ name: "Tetera", type: "objeto", system: {} }]); assert.ok(a.items.find(i => i.name === "Tetera").system.cofre);
});
test("creación guiada con un miaugo: cuatro hechizos", async () => {
  const a = new B.DKActor({ name: "Nuevo", type: "gatito" }), c = new B.Creacion({ actor: a }); c.close = async () => {};
  const d = await c.docs(), inf = d.infancias.find(i => i.name === "Miaugo");
  Object.assign(c.e, { nombre: "Misty", infancia: inf.id, atributos: { fuerte: 2, listo: 4, mono: 2 }, habilidades: ["curar", "gentes"], rasgo: "Tímido", hechizos: d.hechizos.slice(0, 2).map(h => h.id) });
  let x = await c._prepareContext(); assert.equal(x.quedanHec, 2); c.e.hechizos = d.hechizos.slice(0, 4).map(h => h.id); x = await c._prepareContext(); assert.ok(x.listo); pintar("templates/creacion.hbs", x);
  await B.Creacion.DEFAULT_OPTIONS.actions.terminar.call(c); assert.equal(a.name, "Misty"); assert.equal(a.system.corazon.value, 6); assert.equal(a.de("hechizo").length, 4); assert.ok(a.img.includes("miaugo")); assert.equal(a.de("objeto").filter(i => !i.system.purrecioso).length, 10);
});
test("peticiones: grupo, enfrentada y tarea larga, con corrección posterior", async () => {
  game.actors.clear(); const l = ["Bibi", "Grizzle", "Misty"].map(G);
  sim.respuestas.push({ tipo: "grupo", dificultad: "2", atributo: "listo", habilidad: "", motivo: "Vestirse para el baile", meta: "4", cada: "", limite: "0" }); await B.pedirTirada(); const p = ultimo();
  for (const [a, d] of [[l[0], [6, 6, 6]], [l[1], [1, 1, 6]], [l[2], [1, 6, 6]]]) { dados(...d); await B.tirar(a, { atributo: "listo", dificultad: 2, peticion: p.id }, { rapido: true }); }
  assert.match(B.VISTAS.peticion(datos(p)).fin, /1 de 3/); await P(ultimo(), "amiaustad"); assert.match(B.VISTAS.peticion(datos(p)).fin, /2 de 3/);
  sim.respuestas.push({ tipo: "larga", dificultad: "1", atributo: "listo", habilidad: "", motivo: "", meta: "4", cada: "una hora", limite: "3" }); await B.pedirTirada(); const q = ultimo();
  for (const d of [[1, 1, 6], [1, 1, 6]]) { dados(...d); await B.tirar(l[1], { atributo: "listo", dificultad: 0, peticion: q.id }, { rapido: true }); } assert.match(B.VISTAS.peticion(datos(q)).fin, /2 tiradas/);
});
test("reglas para pequeños: sin dificultad, triples ni relanzar", async () => { game.settings.set("x", "reglas", "1"); const g = G("Grizzle"); dados(2, 2, 2); await B.tirar(g, { habilidad: "buscar", dificultad: 4 }, { rapido: true }); const d = datos(); assert.equal(d.dados.length, 3); assert.equal(d.dificultad, 1); assert.ok(!B.cuentas(d).triple); assert.equal(await P(ultimo(), "relanzar", { i: 0 }), false); game.settings.set("x", "reglas", "4"); });
test("todas las hojas se pintan y no hay textos sin traducir", async () => {
  const hoja = async (C, d, t, op = {}) => { const h = new C(d); Object.assign(h, op); return pintar(`templates/${t}.hbs`, await h._prepareContext({})); };
  for (const a of leerPack("gatitos")) { const x = new B.DKActor(structuredClone(a)); assert.match(await hoja(B.HojaGatito, x, "gatito"), new RegExp(a.name)); await hoja(B.HojaGatito, x, "gatito", { editando: true }); }
  for (const a of leerPack("extras")) { const x = new B.DKActor(structuredClone(a)); await hoja(B.HojaExtra, x, "gatito"); await hoja(B.HojaExtra, x, "gatito", { editando: true }); }
  for (const p of ["infancias", "hechizos", "objetos"]) for (const i of leerPack(p)) await hoja(B.HojaObjeto, new B.DKItem(structuredClone(i)), "objeto", { editando: true });
  pintar("templates/panel.hbs", await new B.Panel()._prepareContext());
  await new B.DKActor({ name: "Vacío", type: "gatito" }); await hoja(B.HojaGatito, game.actors.contents.at(-1), "gatito");
  assert.deepEqual([...sim.sinTexto].filter(k => /^DK|sin /.test(k)), []);
});
test("quien instaló la 1.0 pasa de los dibujos viejos a los iconos nuevos", async () => {
  const { estrenarIconos } = await import("../module/arte.mjs"), viejo = "systems/dungeonandkittens/assets/gatos/miaugo";
  const a = G("Misty"); game.actors.set?.(a.id, a); await a.update({ img: `${viejo}.svg`, "prototypeToken.texture.src": `${viejo}-cara.svg` });
  a.prototypeToken = { texture: { src: `${viejo}-cara.svg` } }; // El simulador no lo expone; Foundry sí.
  game.items ??= []; game.scenes ??= [];
  await estrenarIconos();
  assert.equal(a.img, "systems/dungeonandkittens/assets/iconos/infancia-miaugo.svg"); assert.equal(a._source.prototypeToken.texture.src, a.img);
});
