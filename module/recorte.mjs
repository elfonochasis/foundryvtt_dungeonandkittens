/** Recorta un dibujo de la página del manual quitándole el papel. Funciones puras sobre ImageData, sin Foundry. */

/** Color del papel: el más repetido entre los claros. */
export function papel({ data }) {
  const h = new Map();
  for (let i = 0; i < data.length; i += 16) { const [r, g, b] = [data[i], data[i + 1], data[i + 2]]; if (Math.min(r, g, b) < 190) continue; const k = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2); h.set(k, (h.get(k) ?? 0) + 1); }
  const k = [...h].sort((a, b) => b[1] - a[1])[0]?.[0];
  return k === undefined ? [255, 255, 255] : [((k >> 12) & 63) * 4 + 2, ((k >> 6) & 63) * 4 + 2, (k & 63) * 4 + 2];
}
/** Vuelve transparente el papel que toca el borde y todo lo que no sea la figura principal. Devuelve su caja.
 *  Con `greca` también cuenta como papel el dibujito ocre de las cenefas: cualquier mezcla entre ese ocre y el papel. */
export function silueta(img, { tolerancia = 26, greca = null } = {}) {
  const { width: w, height: h, data: d } = img, [R, G, B] = papel(img), n = w * h, fondo = new Uint8Array(n), pila = [];
  const cerca = (p, r, g, b, t) => Math.abs(d[p] - r) <= t && Math.abs(d[p + 1] - g) <= t && Math.abs(d[p + 2] - b) <= t;
  const claro = i => {
    const p = i * 4;
    if (cerca(p, R, G, B, tolerancia)) return true;
    if (!greca) return false;
    const u = Math.max(0, Math.min(1.1, (B - d[p + 2]) / (B - greca[2]))); // Cuánto ocre lleva, medido en el azul.
    return cerca(p, R + (greca[0] - R) * u, G + (greca[1] - G) * u, B + (greca[2] - B) * u, 22);
  };
  const mete = i => { if (!fondo[i] && claro(i)) { fondo[i] = 1; pila.push(i); } };
  for (let x = 0; x < w; x++) { mete(x); mete((h - 1) * w + x); }
  for (let y = 0; y < h; y++) { mete(y * w); mete(y * w + w - 1); }
  while (pila.length) { const i = pila.pop(), x = i % w; if (x) mete(i - 1); if (x < w - 1) mete(i + 1); if (i >= w) mete(i - w); if (i < n - w) mete(i + w); }
  // Figura: la mancha más grande de lo que no es papel. Las letras y los adornos sueltos se quedan fuera.
  const de = new Int32Array(n); let mejor = 0, tam = 0, marca = 0;
  for (let s = 0; s < n; s++) {
    if (fondo[s] || de[s]) continue;
    marca++; de[s] = marca; pila.push(s); let c = 0;
    while (pila.length) { const i = pila.pop(), x = i % w; c++; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < n && !fondo[j] && !de[j]) { de[j] = marca; pila.push(j); } }
    if (c > tam) { tam = c; mejor = marca; }
  }
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let i = 0; i < n; i++) {
    if (de[i] !== mejor) { d[i * 4 + 3] = 0; continue; }
    const x = i % w, y = (i / w) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    // El borde mezcla tinta y papel: se suaviza para que no quede un halo claro.
    if ((x && de[i - 1] !== mejor) || (x < w - 1 && de[i + 1] !== mejor) || (i >= w && de[i - w] !== mejor) || (i < n - w && de[i + w] !== mejor)) { const p = i * 4, l = (d[p] + d[p + 1] + d[p + 2]) / 3; d[p + 3] = Math.round(255 - Math.max(0, l - 90) * 1.3); }
  }
  return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
/** Cuadrado con la cara: la parte de arriba de la figura, centrada donde hay más dibujo. */
export function cara(img, c) {
  const { width: w, data: d } = img, alto = Math.round(c.h * 0.45); let s = 0, n = 0;
  for (let y = c.y; y < c.y + alto; y += 3) for (let x = c.x; x < c.x + c.w; x += 3) if (d[(y * w + x) * 4 + 3] > 60) { s += x; n++; }
  const lado = Math.min(Math.max(c.w * 0.82, c.h * 0.5), c.h), cx = n ? s / n : c.x + c.w / 2;
  return { x: Math.round(cx - lado / 2), y: Math.round(c.y - lado * 0.04), lado: Math.round(lado) };
}
