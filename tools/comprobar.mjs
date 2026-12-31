/** Comprueba que cada clave que usa el código existe en es.json y al revés. */
import fs from "node:fs";
import { clavesUsadas } from "./claves.mjs";
const planas = new Set(), baja = (o, p) => { for (const [k, v] of Object.entries(o)) typeof v === "object" ? baja(v, `${p}${k}.`) : planas.add(p + k); };
baja(JSON.parse(fs.readFileSync(new URL("../lang/es.json", import.meta.url), "utf8")).DK, "");
const usadas = clavesUsadas().filter(k => k !== "*.*" && k !== "*Texto"), re = usadas.map(k => new RegExp(`^${k.replace(/\./g, "\\.").replace(/\*/g, "\\w+")}$`));
const faltan = usadas.filter((k, i) => ![...planas].some(p => re[i].test(p))), sobran = [...planas].filter(p => !p.startsWith("arte.") && !re.some(r => r.test(p)));
if (sobran.length) console.log("Sin usar:", sobran.join(", "));
if (faltan.length) { console.error("Faltan en es.json:", faltan.join(", ")); process.exit(1); }
console.log(`✔ ${planas.size} textos`);
