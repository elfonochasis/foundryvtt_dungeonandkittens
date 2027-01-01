import "./i18n-simulado.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { compendios } from "../tools/compendios.mjs";
import { EXTRAS, PREGENERADOS } from "../contenido/extras.mjs";
import { INFANCIAS } from "../contenido/infancias.mjs";
import { HECHIZOS } from "../contenido/hechizos.mjs";
import { SENDAS } from "../module/config.mjs";
const packs = compendios(), raiz = new URL("..", import.meta.url).pathname;
test("cantidades del manual", () => { assert.equal(INFANCIAS.length, 18); assert.equal(HECHIZOS.length, 36); for (const s of Object.keys(SENDAS)) assert.deepEqual(HECHIZOS.filter(h => h[2] === s).map(h => h[3]), [1, 1, 1, 2, 2, 3], s); for (const i of INFANCIAS) assert.equal(i[8].length, 5, i[0]); });
test("el Corazón de los extras es Fuerte + Listo", () => { for (const e of EXTRAS) assert.equal(e[4] + e[5], e[7], e[0]); });
test("los pregenerados reparten 8 puntos", () => { for (const p of PREGENERADOS) { assert.equal(p.atributos.reduce((a, b) => a + b), 8, p.nombre); assert.equal(p.objetos.length, 5); } });
test("ids únicos, imágenes que existen y carpetas reales", () => {
  const ids = new Set();
  for (const [k, docs] of Object.entries(packs)) {
    const carpetas = new Set(docs.filter(d => d._key.startsWith("!folders")).map(d => d._id));
    for (const d of docs) {
      assert.match(d._id, /^[A-Za-z0-9]{16}$/); assert.ok(!ids.has(k + d._id), d.name); ids.add(k + d._id);
      if (d.folder) assert.ok(carpetas.has(d.folder), `${k}: ${d.name}`);
      for (const i of [d.img, d.prototypeToken?.texture?.src, ...(d.items ?? []).map(x => x.img)].filter(Boolean)) assert.ok(fs.existsSync(raiz + i.replace("systems/dungeonandkittens/", "")), `${d.name}: ${i}`);
    }
  }
});
test("cada tabla cubre su dado sin huecos", () => { for (const t of packs.tablas.filter(t => t.results)) { let n = 1; for (const r of t.results) { assert.equal(r.range[0], n, t.name); n = r.range[1] + 1; } assert.equal(n - 1, Number(t.formula.split("d")[1]), t.name); } });
