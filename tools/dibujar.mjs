// Dibuja las láminas de assets/escena. Uso: node tools/dibujar.mjs
import fs from "node:fs";
import { Lamina, TINTA } from "./tinta.mjs";
const D = new URL("../assets/escena/", import.meta.url).pathname;
const guarda = (n, l, x) => { fs.writeFileSync(`${D}${n}.svg`, l.svg(x)); console.log(n, Math.round(fs.statSync(`${D}${n}.svg`).size / 1024), "KB"); };
const LUZ = ["#ffd873", "#ffc14d", "#ffe9a8"], PARED = ["#f0a64a", "#e88f3c", "#f3b965", "#d97a35", "#f7cd84"], TEJA = ["#d8433b", "#c23440", "#e65f43", "#b02f4a"], MADERA = ["#a05a33", "#8a4a2f", "#b66d3d"];

function ventana(l, x, y, w, h, luz = l.de(LUZ), marco = "#8a4a2f") {
  l.trazo(l.camino([[x - 3, y + h + 2], [x - 3, y + w * 0.4], [x + w * 0.2, y - 3], [x + w * 0.8, y - 3], [x + w + 3, y + w * 0.4], [x + w + 3, y + h + 2]], { t: 1, paso: 40 }), marco, 2.4);
  l.trazo(l.camino([[x + 1, y + h - 1], [x + 1, y + w * 0.45], [x + w * 0.25, y + 2], [x + w * 0.75, y + 2], [x + w - 1, y + w * 0.45], [x + w - 1, y + h - 1]], { t: 0.7, paso: 40 }), luz, 1.6);
  l.linea(x + w / 2, y + 2, x + w / 2, y + h - 1, 1.6); l.linea(x + 1, y + h * 0.55, x + w - 1, y + h * 0.55, 1.6);
}
function tejado(l, x, y, w, h, color, vuelo = 12) {
  const cx = x + w / 2 + l.n(-w * 0.12, w * 0.12), p = [[x - vuelo, y], [x + w * 0.22, y - h * 0.42], [cx, y - h], [x + w * 0.78, y - h * 0.42], [x + w + vuelo, y]];
  l.poli(p, color, 3, { t: 1.4 });
  for (let k = 1; k < 4; k++) { const yy = y - h * 0.19 * k, m = w * 0.13 * k; for (let a = x - vuelo + m + 8; a < x + w + vuelo - m - 14; a += l.n(17, 24)) l.trazo(`M${a} ${yy}q6 7 12 0`, "none", 1.7); }
  l.linea(cx, y - h, cx, y - h - l.n(12, 24), 2.4);
  return cx;
}
function casa(l, x, y, w, h, { luces = 0.8, techo = true, pared = l.de(PARED) } = {}) {
  const s = l.n(-7, 7); // y es el suelo
  l.poli([[x + s, y - h], [x + w + s, y - h + l.n(-4, 4)], [x + w, y], [x, y]], pared, 3);
  for (let k = 0; k < h / 34; k++) { const yy = y - h + 14 + k * 34 + l.n(-6, 6), a = x + l.n(4, w * 0.6); if (yy < y - 5) l.linea(a, yy, a + l.n(8, 20), yy + l.n(-1, 1), 1.4, "#0004"); }
  if (l.r() < 0.55) { const m = l.de(MADERA); l.caja(x - 3, y - h * 0.5, w + 8, 8, m, 2.2); l.poli([[x + 4, y - 3], [x + w * 0.5, y - h * 0.5 + 6], [x + w * 0.5 + 8, y - h * 0.5 + 6], [x + 14, y - 3]], m, 2); }
  const n = Math.max(1, Math.floor(w / 42));
  for (let k = 0; k < n; k++) for (let j = 0; j < Math.max(1, Math.floor(h / 74)); j++) { const a = l.n(15, 21), vx = x + (w / n) * (k + 0.5) - a / 2 + s * 0.4, vy = y - h + 16 + j * 70; ventana(l, vx, vy, a, l.n(26, 34), l.r() < luces ? l.de(LUZ) : "#4a2f5c"); }
  if (techo) { const c = l.de(TEJA), th = l.n(w * 0.55, w * 1.05), cx = tejado(l, x + s, y - h + 3, w, th, c); if (l.r() < 0.5) { const by = y - h - th - 12, cb = l.de(["#f6c453", "#5fb3a1", "#e65f43", "#8a63b8"]); l.trazo(l.curva([[cx, by - 6], [cx + 18, by - 12], [cx + 34, by - 4], [cx + 24, by + 3], [cx, by + 8]], { t: 1 }), cb, 2.2); } }
}
const luna = (l, x, y, r) => { // media luna con orejas de gato
  l.trazo(`M${x - r * 0.62} ${y - r * 0.72}l${-r * 0.16} ${-r * 0.52} ${r * 0.5} ${r * 0.28}Z`, "#ffe9a8", 0); l.trazo(`M${x + r * 0.62} ${y - r * 0.72}l${r * 0.16} ${-r * 0.52} ${-r * 0.5} ${r * 0.28}Z`, "#ffe9a8", 0);
  l.pon(`<circle cx="${x}" cy="${y}" r="${r}" fill="#ffe9a8"/><circle cx="${x + r * 0.2}" cy="${y + r * 0.05}" r="${r * 0.8}" fill="#fff3cd"/>`);
  l.trazo(`M${x - r * 0.42} ${y}q${r * 0.14} ${r * 0.16} ${r * 0.28} 0M${x + r * 0.14} ${y}q${r * 0.14} ${r * 0.16} ${r * 0.28} 0M${x - r * 0.1} ${y + r * 0.3}q${r * 0.1} ${r * 0.12} ${r * 0.1} 0q0 ${r * 0.12} ${r * 0.1} 0`, "none", 2.4, "#c98f3a");
};
const nube = (l, x, y, w, c) => { const p = []; const n = 7; for (let i = 0; i <= n; i++) p.push([x + (w * i) / n, y - Math.sin((i / n) * Math.PI) * w * 0.13 * l.n(0.7, 1.3) - (i % 2 ? 9 : 0)]); p.push([x + w, y + 5], [x, y + 5]); l.trazo(l.curva(p), c, 0); };

/* Portada: el ocaso sobre la ciudad. Bandas de color recortadas, como papel. */
{
  const l = new Lamina(1400, 640, 11), B = ["#241d4a", "#3a2560", "#5f3278", "#943f80", "#cf5673", "#ee8157", "#f9b45f"];
  l.pon(`<rect width="1400" height="640" fill="${B[0]}"/>`);
  B.slice(1).forEach((c, k) => { const y = 92 + k * 72, p = [[-20, 660]]; for (let x = -20; x <= 1420; x += 110) p.push([x, y + l.n(-20, 20)]); p.push([1420, 660]); l.trazo(l.curva(p, { t: 2 }), c, 0); });
  for (let k = 0; k < 120; k++) { const y = l.n(8, 300) * l.n(0.3, 1), r = l.n(0.8, 2.3); l.pon(`<circle cx="${l.i(0, 1400)}" cy="${Math.round(y)}" r="${r.toFixed(1)}" fill="#ffeec2" opacity="${l.n(0.4, 1).toFixed(2)}"/>`); }
  luna(l, 1000, 84, 44);
  nube(l, 90, 250, 250, "#7b3a80"); nube(l, 860, 210, 300, "#6c3680"); nube(l, 1090, 330, 260, "#b34a7c"); nube(l, 420, 322, 280, "#a9467e");
  // Perfiles lejanos, sin contorno
  for (const [c, base, hmin, hmax, wmin, wmax, ven] of [["#a2477c", 560, 60, 190, 34, 70, "#f9b45f"], ["#6d3473", 600, 80, 230, 44, 86, "#ffd06a"]]) {
    for (let x = -20; x < 1420;) { const w = l.n(wmin, wmax), h = l.n(hmin, hmax) * (0.62 + 0.5 * Math.abs(Math.cos(x / 260))), y = base - h; l.trazo(`M${x} 650V${y}h${-5}L${x + w / 2} ${y - l.n(28, 74)}L${x + w + 5} ${y}h-5V650Z`, c, 0); for (let j = 0; j < 3; j++) if (l.r() < 0.6) l.pon(`<rect x="${Math.round(x + l.n(6, w - 14))}" y="${Math.round(y + 12 + j * 34)}" width="7" height="12" rx="3" fill="${ven}" opacity=".85"/>`); x += w - l.n(0, 6); }
  }
  guarda("ocaso", l, ' preserveAspectRatio="xMidYMax slice"');
}
/* Edificios de primer plano que enmarcan la portada por los lados. */
for (const [n, s, lado] of [["torre-izq", 5, 1], ["torre-der", 23, -1]]) {
  const l = new Lamina(260, 640, s), X = lado > 0 ? 0 : 260;
  const pon = (d, y, w, h, o) => casa(l, lado > 0 ? d : X - d - w, y, w, h, o);
  pon(-24, 640, 150, 150, { techo: false }); pon(-34, 500, 138, 112); pon(58, 640, 120, 92); pon(-30, 392, 92, 118); pon(130, 640, 74, 54);
  guarda(n, l);
}
/* Forjado: el corte de suelo entre dos pisos. Tablas, vigas, y gente asomada. */
{
  const l = new Lamina(1400, 84, 7);
  for (let x = -10; x < 1410;) { const w = l.n(70, 150); l.caja(x, 14 + l.n(-3, 3), w, 26 + l.n(-2, 3), l.de(["#c9793f", "#b8683a", "#d58a4a"]), 3); for (let k = 0; k < 2; k++) l.linea(x + l.n(8, 30), 22 + k * 9, x + w - l.n(10, 40), 22 + k * 9 + l.n(-2, 2), 1.3, "#5b2f22"); l.pon(`<circle cx="${Math.round(x + 9)}" cy="27" r="2" fill="${TINTA}"/>`); x += w - 2; }
  for (let x = 30; x < 1400; x += l.n(95, 150)) { const h = l.n(16, 34); l.caja(x, 40, 22, h, "#8a4a2f", 3); l.linea(x + 6, 44, x + 6, 40 + h - 5, 1.2, "#4a2318"); }
  l.pon('<path d="M-5 40H1405" stroke="#1d1426" stroke-width="4"/>');
  guarda("forjado", l, ' preserveAspectRatio="xMidYMin slice"');
}
/* Muro lateral, continuo por arriba y por abajo. */
{
  const l = new Lamina(56, 1200, 3);
  l.pon('<rect width="56" height="1200" fill="#7a3f4a"/>');
  for (let y = 0; y < 1200; y += 30) for (let x = (y / 30) % 2 ? -22 : -4; x < 56; x += 40) l.trazo(l.camino([[x + 2, y + 2], [x + 37, y + 2], [x + 37, y + 27], [x + 2, y + 27]], { t: 1.4 }), l.de(["#c9674e", "#b9584c", "#d57a55", "#a84d4f"]), 2);
  guarda("muro", l);
}
/* Frisos: lo que cuelga del techo o se apoya en la pared de cada piso. */
const friso = (n, s, fn, h = 120) => { const l = new Lamina(1400, h, s); fn(l); guarda(`friso-${n}`, l, ' preserveAspectRatio="xMidYMin slice"'); };
const cuelga = (l, x, y, g = 2) => l.linea(x, -4, x + l.n(-1, 1), y, g);
friso("escuela", 31, l => { // mapas, globos y banderines
  let x = 20; const F = ["#f6c453", "#e65f43", "#5fb3a1", "#8a63b8", "#5b8fd6"];
  l.trazo(l.curva(Array.from({ length: 15 }, (_, i) => [i * 100, 8 + (i % 2) * 26]), { cerrado: false }), "none", 2.4);
  for (let i = 0; i < 56; i++) { x = 8 + i * 25; const u = ((x % 200) / 200), y = 8 + 26 * Math.sin(u * Math.PI) ** 2; l.poli([[x, y], [x + 20, y + 1], [x + 10, y + 26]], F[i % 5], 2.2, { t: 0.8 }); }
  for (const a of [120, 610, 1130]) { cuelga(l, a, 52); l.mancha(a, 76, 24, 24, "#6fb7d9", 3, 10, 0.03); l.trazo(`M${a - 16} 66q12 -8 18 4t14 4q-6 14 -16 8t-14 6Z`, "#7cc07a", 1.8); }
  for (const a of [330, 860]) { cuelga(l, a, 40); cuelga(l, a + 110, 40); l.caja(a - 8, 38, 126, 62, "#2f5d56", 3, { torcido: 3 }); l.trazo(`M${a + 6} 58l14 0m6 0l20 0M${a + 8} 74q10 -12 18 0t18 0t18 0M${a + 70} 54l8 18l8 -18m-13 10h10`, "none", 2.2, "#d9f0dc"); l.caja(a - 12, 96, 134, 7, "#a05a33", 2.4); }
});
friso("biblioteca", 41, l => { // baldas
  for (const y of [58, 118]) { for (let x = -6; x < 1400;) { if (l.r() < 0.08) { const w = l.n(30, 46); l.mancha(x + w / 2, y - 14, w * 0.34, 13, l.de(["#7cc07a", "#e88fae", "#f6c453"]), 2.4); x += w; continue; } const w = l.n(9, 20), h = l.n(30, 50), t = l.r() < 0.12 ? l.n(5, 12) : 0; const c = l.de(["#d8433b", "#5b8fd6", "#7cc07a", "#f6c453", "#8a63b8", "#e88f3c", "#e88fae", "#4a7f8c"]); l.poli([[x + t, y - h], [x + w + t, y - h + 1], [x + w, y], [x, y]], c, 2.4, { t: 0.8, paso: 60 }); if (w > 12) { l.linea(x + 3 + t * 0.8, y - h + 9, x + w - 3 + t * 0.8, y - h + 9, 1.4); l.linea(x + 3 + t * 0.2, y - 9, x + w - 3 + t * 0.2, y - 9, 1.4); } x += w + 1 + t; } l.caja(-10, y, 1420, 9, "#8a4a2f", 3); }
}, 132);
friso("mercado", 51, l => { // toldos a rayas
  for (let x = -14, k = 0; x < 1400; k++) { const w = 236, c = ["#e65f43", "#5fb3a1", "#f6c453", "#c2478a", "#5b8fd6"][k % 5]; l.caja(x + 4, 0, w - 8, 14, "#8a4a2f", 3); for (let i = 0; i < 8; i++) { const a = x + 4 + i * 28.5, d = i % 2 ? "#fff3dc" : c; l.trazo(`M${a} 12L${a - 3} 58q${15} 20 ${30} 0L${a + 28.5} 12Z`, d, 2.6); } for (const m of [0.24, 0.62]) { const a = x + w * m; if (l.r() < 0.75) { l.linea(a, 60, a, 78, 2); const q = l.de(["pez", "cesta", "olla"]); if (q === "pez") l.trazo(`M${a - 4} 78q-14 14 0 30q-8 6 -10 14h26q-4 -8 -9 -14q14 -16 0 -30Z`, "#8fd0d6", 2.6); else if (q === "cesta") { l.poli([[a - 20, 84], [a + 20, 84], [a + 14, 108], [a - 14, 108]], "#d9a05b", 2.6); l.trazo(`M${a - 20} 84Q${a} 60 ${a + 20} 84`, "none", 2.6); } else { l.trazo(`M${a - 18} 84h36q2 26 -18 26t-18 -26Z`, "#5a5570", 2.6); } } } x += w; }
}, 130);
friso("taberna", 61, l => { // vigas, jarras y farolillos
  l.caja(-10, -6, 1420, 22, "#8a4a2f", 3); for (let x = 20; x < 1400; x += l.n(60, 120)) l.linea(x, 4, x + l.n(20, 50), 6, 1.4, "#4a2318");
  for (let x = 40; x < 1400; x += l.n(64, 96)) { const q = l.r(), y = l.n(34, 52); l.linea(x, 16, x, y, 2); if (q < 0.4) { l.poli([[x - 13, y + 2], [x + 13, y + 2], [x + 16, y + 34], [x - 16, y + 34]], "#ffd06a", 2.8); l.poli([[x - 16, y + 2], [x, y - 10], [x + 16, y + 2]], "#d8433b", 2.8); l.caja(x - 17, y + 33, 34, 6, "#8a4a2f", 2.4); l.trazo(`M${x} ${y + 30}q-8 -8 0 -20q8 12 0 20Z`, "#f0803c", 1.8); } else if (q < 0.7) { l.poli([[x - 12, y], [x + 12, y], [x + 13, y + 30], [x - 13, y + 30]], "#c9d6d8", 2.6); l.trazo(`M${x + 13} ${y + 6}q14 0 13 10t-13 8`, "none", 3); } else { for (let k = 0; k < 4; k++) l.mancha(x + (k % 2 ? 6 : -6), y + k * 9, 9, 8, "#fff0dd", 2.2, 8, 0.05); } }
}, 110);
friso("mazmorra", 71, l => { // arcos, rejas y cadenas
  for (let x = -20; x < 1400; x += 118) { l.trazo(`M${x + 14} 126V56q0 -44 45 -44t45 44V126Z`, "#141a33", 3.4, "#0b0f22"); for (let k = 1; k < 5; k++) l.linea(x + 14 + k * 18, k === 1 || k === 4 ? 30 : 16, x + 14 + k * 18, 126, 3.4, "#54608a"); l.linea(x + 14, 72, x + 104, 72, 3.4, "#54608a"); if (l.r() < 0.45) { const a = x + 50, y = 96; l.pon(`<ellipse cx="${a}" cy="${y}" rx="6" ry="8" fill="#f6d64f"/><ellipse cx="${a + 20}" cy="${y}" rx="6" ry="8" fill="#f6d64f"/><rect x="${a - 1.5}" y="${y - 6}" width="3" height="12" rx="1.5" fill="#0b0f22"/><rect x="${a + 18.5}" y="${y - 6}" width="3" height="12" rx="1.5" fill="#0b0f22"/>`); } }
  for (const x of [96, 450, 805, 1160]) for (let k = 0; k < 7; k++) l.pon(`<ellipse cx="${x}" cy="${k * 14}" rx="${k % 2 ? 3 : 6}" ry="9" fill="none" stroke="#7d89b3" stroke-width="3"/>`);
}, 126);
