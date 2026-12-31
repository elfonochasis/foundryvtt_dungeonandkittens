/** Claves de idioma que usa el código. Las que se montan con trozos se devuelven como patrón (`hab.*`). */
import fs from "node:fs";
export function clavesUsadas(raiz = new URL("..", import.meta.url).pathname) {
  const f = d => fs.readdirSync(raiz + d).map(x => `${d}/${x}`), usadas = new Set();
  for (const a of ["dungeonandkittens.mjs", ...f("module").filter(x => !x.endsWith("soporte.mjs")), ...f("templates")]) {
    const t = fs.readFileSync(raiz + a, "utf8");
    for (const m of t.matchAll(/\bL\(\s*(?:[^"'`()]*\?\s*)?["']([\w.]+)["'](?:\s*:\s*["']([\w.]+)["'])?/g)) { usadas.add(m[1]); if (m[2]) usadas.add(m[2]); }
    for (const m of t.matchAll(/\bL\([^()]*?["']([a-zA-Z0-9]+\.[\w.]+)["']/g)) usadas.add(m[1]);
    for (const m of t.matchAll(/\bL\([^`)]*`([^`]+)`/g)) usadas.add(m[1].replace(/\$\{[^}]+\}+/g, "*"));
    for (const m of t.matchAll(/cuantos\("([\w.]+)"/g)) { usadas.add(`${m[1]}.uno`); usadas.add(`${m[1]}.varios`); }
    for (const m of t.matchAll(/["'`]DK\.([\w.]+(?:\$\{[^}]+\}\w*)*)["'`]/g)) usadas.add(m[1].replace(/\$\{[^}]+\}/g, "*"));
    if (a.endsWith(".hbs")) { for (const m of t.matchAll(/\(?\{?\{?L '([\w.]+)'/g)) usadas.add(m[1]); for (const m of t.matchAll(/L \(concat '([\w.]+)'/g)) usadas.add(`${m[1]}*`); }
  }
  return [...usadas].sort();
}
if (process.argv[1]?.endsWith("claves.mjs")) console.log(clavesUsadas().join(" "));
