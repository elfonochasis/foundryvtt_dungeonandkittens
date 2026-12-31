// Trazo a tinta para los dibujos del sistema: contornos temblones, color plano y azar con semilla. Sin IA y sin copiar el manual.
export const azar = s => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const TINTA = "#1d1426";
const f = n => Math.round(n * 10) / 10;
export class Lamina {
  constructor(w, h, semilla = 1) { this.w = w; this.h = h; this.r = azar(semilla); this.o = []; this.defs = []; }
  n(a, b) { return a + (b - a) * this.r(); }
  i(a, b) { return Math.floor(this.n(a, b + 1)); }
  de(l) { return l[Math.floor(this.r() * l.length)]; }
  pon(s) { this.o.push(s); return this; }
  /** Camino con temblor: parte cada lado en tramos y los desvía un poco. */
  camino(p, { cerrado = true, t = 1.6, paso = 26 } = {}) {
    const q = [], N = p.length;
    for (let i = 0; i < (cerrado ? N : N - 1); i++) {
      const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % N], l = Math.hypot(x2 - x1, y2 - y1), k = Math.max(1, Math.round(l / paso));
      for (let j = 0; j < k; j++) { const u = j / k, d = j ? t : t * 0.6; q.push([x1 + (x2 - x1) * u + this.n(-d, d), y1 + (y2 - y1) * u + this.n(-d, d)]); }
    }
    if (!cerrado) q.push(p[N - 1]);
    return `M${q.map(a => `${f(a[0])} ${f(a[1])}`).join("L")}${cerrado ? "Z" : ""}`;
  }
  /** Curva suave cerrada o abierta por los puntos dados. */
  curva(p, { cerrado = true, t = 0 } = {}) {
    p = p.map(([x, y]) => [x + this.n(-t, t), y + this.n(-t, t)]);
    const N = p.length, g = i => (cerrado ? p[(i + N) % N] : p[Math.max(0, Math.min(N - 1, i))]);
    let d = `M${f(p[0][0])} ${f(p[0][1])}`;
    for (let i = 0; i < (cerrado ? N : N - 1); i++) { const a = g(i - 1), b = g(i), c = g(i + 1), e = g(i + 2); d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; }
    return d + (cerrado ? "Z" : "");
  }
  trazo(d, relleno = "none", g = 3, tinta = TINTA, x = "") { return this.pon(`<path d="${d}" fill="${relleno}"${g ? ` stroke="${tinta}" stroke-width="${g}"` : ""}${x ? ` ${x}` : ""}/>`); }
  poli(p, relleno, g = 3, o = {}) { return this.trazo(this.camino(p, o), relleno, g, o.tinta); }
  caja(x, y, w, h, relleno, g = 3, o = {}) { const s = o.torcido ?? 0; return this.poli([[x + this.n(-s, s), y], [x + w + this.n(-s, s), y + this.n(-s, s)], [x + w, y + h], [x, y + h]], relleno, g, o); }
  linea(x1, y1, x2, y2, g = 2, tinta = TINTA, o = {}) { return this.trazo(this.camino([[x1, y1], [x2, y2]], { cerrado: false, t: 1.2, ...o }), "none", g, tinta); }
  mancha(x, y, rx, ry, relleno, g = 3, n = 10, t = 0.1) { const p = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; const k = 1 + this.n(-t, t); p.push([x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]); } return this.trazo(this.curva(p), relleno, g); }
  grupo(attrs, fn) { this.pon(`<g ${attrs}>`); fn(this); return this.pon("</g>"); }
  svg(extra = "") { return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${this.w} ${this.h}" stroke-linejoin="round" stroke-linecap="round"${extra}>${this.defs.length ? `<defs>${this.defs.join("")}</defs>` : ""}${this.o.join("")}</svg>`; }
}
