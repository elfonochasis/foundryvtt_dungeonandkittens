// Dibuja un gatito por infancia: de cuerpo entero para la hoja y la cara para el token. Diseños propios. Uso: node tools/gatos.mjs
import fs from "node:fs";
import { Lamina, TINTA } from "./tinta.mjs";
const D = new URL("../assets/gatos/", import.meta.url).pathname;
const G = 4;

function cabeza(l, c) {
  const { piel, dentro = "#f3a9b5", cara = piel, orejas = "gato", ojos = "abiertos", cx = 150, cy = 128, rx = 82, ry = 60 } = c, T = (d, f, g = G) => l.trazo(d, f, g);
  if (orejas === "gato") for (const s of [-1, 1]) { T(l.curva([[cx + s * rx * 0.88, cy - 14], [cx + s * rx * 0.94, cy - ry - 30], [cx + s * rx * 0.82, cy - ry - 34], [cx + s * rx * 0.28, cy - ry + 8]], { cerrado: false }) + "Z", piel); T(`M${cx + s * rx * 0.8} ${cy - ry * 0.55}L${cx + s * rx * 0.8} ${cy - ry - 16}L${cx + s * rx * 0.48} ${cy - ry * 0.82}Z`, dentro, 0); }
  if (orejas === "largas") for (const s of [-1, 1]) { T(l.curva([[cx + s * 58, cy - 34], [cx + s * 74, cy - 108], [cx + s * 58, cy - 118], [cx + s * 22, cy - 48]]), piel); T(l.curva([[cx + s * 55, cy - 50], [cx + s * 62, cy - 98], [cx + s * 38, cy - 56]]), dentro, 0); }
  if (orejas === "redondas") for (const s of [-1, 1]) { l.mancha(cx + s * 60, cy - 50, 25, 24, piel, G, 9, 0.03); l.mancha(cx + s * 60, cy - 49, 13, 12, dentro, 0, 9, 0.03); }
  if (orejas === "aletas") for (const s of [-1, 1]) T(`M${cx + s * 70} ${cy - 16}L${cx + s * 122} ${cy - 44}L${cx + s * 108} ${cy - 14}L${cx + s * 124} ${cy + 10}L${cx + s * 104} ${cy + 14}L${cx + s * 72} ${cy + 24}Z`, dentro);
  if (orejas === "puas") { const p = []; for (let i = 0; i <= 20; i++) { const a = Math.PI * (1.12 - (1.24 * i) / 20), r = i % 2 ? 1.42 : 1.02; p.push([cx + Math.cos(a) * rx * r, cy - Math.sin(a) * ry * r * 1.1]); } T(l.camino(p, { t: 1 }), dentro); }
  if (c.melena) { const p = []; for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2, r = i % 2 ? 1.24 : 0.98; p.push([cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]); } T(l.camino(p, { t: 1.4 }), c.melena); }
  T(l.curva([[cx - rx, cy + 4], [cx - rx * 0.78, cy - ry * 0.76], [cx, cy - ry * 0.98], [cx + rx * 0.78, cy - ry * 0.76], [cx + rx, cy + 4], [cx + rx * 0.72, cy + ry * 0.8], [cx, cy + ry], [cx - rx * 0.72, cy + ry * 0.8]], { t: 1.5 }), piel);
  if (orejas === "caidas") for (const s of [-1, 1]) T(l.curva([[cx + s * 52, cy - 50], [cx + s * 88, cy - 40], [cx + s * 104, cy + 14], [cx + s * 84, cy + 28], [cx + s * 66, cy - 12]]), dentro);
  // Pelaje
  if (c.patron === "rayas") { for (const k of [-1, 0, 1]) T(`M${cx + k * 17 - 5} ${cy - ry + 5}l5 ${24 - Math.abs(k) * 6}l6 ${-24 + Math.abs(k) * 6}`, c.mancha, 2.4); for (const s of [-1, 1]) for (const k of [0, 1]) T(`M${cx + s * (rx - 1)} ${cy - 4 + k * 16}l${-s * 20} ${4}l${s * 18} ${7}`, c.mancha, 2.4); }
  if (c.patron === "antifaz") T(l.curva([[cx - 66, cy - 6], [cx - 34, cy - 24], [cx, cy - 6], [cx + 34, cy - 24], [cx + 66, cy - 6], [cx + 40, cy + 20], [cx, cy + 8], [cx - 40, cy + 20]]), c.mancha, 0);
  if (c.patron === "parche") l.mancha(cx + 36, cy - 6, 30, 28, c.mancha, 0, 9, 0.06);
  if (c.patron === "motas") for (const [a, b, r] of [[-52, -22, 8], [54, -24, 9], [60, 12, 6], [-60, 12, 6], [18, -42, 7], [-20, -44, 5]]) l.mancha(cx + a, cy + b, r, r * 0.8, c.mancha, 0, 7);
  if (c.hocico) l.mancha(cx, cy + 25, 32, 21, c.hocico, 0, 9, 0.03);
  // Cara
  const ex = c.ex ?? 33, ey = cy + 2, iris = c.iris ?? "#ffe27a";
  if (ojos === "abiertos") for (const s of [-1, 1]) { l.mancha(cx + s * ex, ey, 14.5, 16, iris, 3.4, 10, 0.02); l.pon(`<ellipse cx="${cx + s * ex + 1.5}" cy="${ey + 1}" rx="5" ry="10.5" fill="${TINTA}"/><circle cx="${cx + s * ex + 5}" cy="${ey - 6}" r="3.4" fill="#fff"/>`); }
  if (ojos === "enfado") for (const s of [-1, 1]) { l.mancha(cx + s * ex, ey + 2, 14, 13, iris, 3.4, 10, 0.02); l.pon(`<ellipse cx="${cx + s * ex}" cy="${ey + 3}" rx="4" ry="9" fill="${TINTA}"/>`); T(`M${cx + s * (ex + 20)} ${ey - 17}L${cx + s * (ex - 18)} ${ey - 6}`, "none", 5); }
  if (ojos === "felices") for (const s of [-1, 1]) T(`M${cx + s * ex - 13} ${ey + 5}q13 -17 26 0`, "none", 4.4);
  if (ojos === "sueno") for (const s of [-1, 1]) { T(`M${cx + s * ex - 14} ${ey}q14 17 28 0Z`, iris, 3.4); l.pon(`<ellipse cx="${cx + s * ex}" cy="${ey + 4}" rx="4.4" ry="4" fill="${TINTA}"/>`); T(`M${cx + s * ex - 17} ${ey}h34`, "none", 4); }
  if (ojos === "puntos") for (const s of [-1, 1]) l.pon(`<circle cx="${cx + s * ex}" cy="${ey}" r="6.6" fill="${TINTA}"/><circle cx="${cx + s * ex + 2}" cy="${ey - 2.4}" r="2.2" fill="#fff"/>`);
  if (c.gafas) { for (const s of [-1, 1]) l.pon(`<circle cx="${cx + s * ex}" cy="${ey}" r="22" fill="${c.gafas}" fill-opacity=".45" stroke="${TINTA}" stroke-width="4.4"/>`); T(`M${cx - ex + 22} ${ey}h${2 * ex - 44}`, "none", 4.4); }
  if (c.pico) T(l.curva([[cx - 19, cy + 16], [cx, cy + 8], [cx + 19, cy + 16], [cx, cy + 44]]), c.pico);
  else { const n = c.nariz ?? "#e8627a", g = c.narizota ? 1.8 : 1; T(`M${cx - 7 * g} ${cy + 17}h${14 * g}l${-7 * g} ${8 * g}Z`, n, 2.6); T(`M${cx} ${cy + 17 + 8 * g}v4q-7 11 -15 3M${cx} ${cy + 21 + 8 * g}q7 11 15 3`, "none", 3); if (c.colmillos) for (const s of [-1, 1]) T(`M${cx + s * 7 - 3} ${cy + 33}l3 9l3 -9Z`, "#fff", 2); }
  if (c.bigotes !== false && !c.pico) for (const s of [-1, 1]) for (const k of [-1, 1]) T(`M${cx + s * 52} ${cy + 21 + k * 4}L${cx + s * 98} ${cy + 20 + k * 11}`, "none", 2.2);
  if (c.coloretes) for (const s of [-1, 1]) l.pon(`<ellipse cx="${cx + s * 55}" cy="${cy + 22}" rx="10" ry="6" fill="${c.coloretes}" opacity=".7"/>`);
}
const estrella = (l, x, y, r, f, g = 2.6) => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; p.push(`${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`); } l.trazo(`M${p.join("L")}Z`, f, g); };
const SOMBRERO = {
  chambergo(l) { l.trazo(l.curva([[52, 82], [92, 66], [150, 72], [208, 64], [252, 74], [206, 92], [150, 96], [96, 94]]), "#7a3f8c", G); l.trazo("M96 74q4 -52 34 -50q20 12 40 0q30 -2 34 48q-54 20 -108 2Z", "#8f4da3", G); l.trazo("M97 70q54 20 106 0l1 -12q-54 18 -107 0Z", "#f6c453", 3); l.trazo("M196 60q46 -58 24 -58q-34 4 -38 54Z", "#5fb3a1", 3.4); l.trazo("M193 58q20 -26 26 -52", "none", 2.4); },
  paja(l) { l.mancha(150, 80, 104, 17, "#f0c869", G, 12, 0.03); l.trazo("M102 78q0 -46 48 -46t48 46q-48 14 -96 0Z", "#f6d684", G); l.trazo("M102 76q48 14 96 0v-11q-48 13 -96 0Z", "#d8433b", 3); for (const x of [70, 120, 178, 224]) l.linea(x, 80, x + 14, 83, 2, "#b98a35"); l.trazo("M190 62q20 -20 14 -38q-18 8 -14 38Z", "#7cc07a", 3); },
  fez(l) { l.trazo("M112 76l10 -48q28 -9 56 0l10 48q-38 14 -76 0Z", "#d8433b", G); l.trazo("M150 24q34 -6 42 20", "none", 3); l.trazo("M188 42l8 0l3 20l-14 0Z", "#f6c453", 2.6); l.trazo("M113 74q37 13 75 0l-2 -12q-36 11 -71 0Z", "#f6c453", 3); },
  casco(l) { l.trazo("M78 92q-4 -66 72 -68t72 68q-20 -12 -72 -12t-72 12Z", "#b9c6d6", G); l.trazo("M142 26l16 0l3 78l-22 0Z", "#8fa0b8", 3.4); l.trazo("M150 24q-10 -26 30 -30q24 6 26 26q-22 -14 -56 4Z", "#d8433b", 3.4); for (const x of [92, 208]) l.pon(`<circle cx="${x}" cy="82" r="4" fill="#5c6a82" stroke="${TINTA}" stroke-width="2"/>`); },
  gafotas(l) { l.trazo("M70 88q80 -28 160 0l-3 -13q-76 -26 -154 0Z", "#6b4631", 3.4); for (const x of [122, 178]) { l.mancha(x, 72, 24, 21, "#c98a3a", G, 10, 0.02); l.mancha(x, 72, 15, 13, "#9be0e8", 3, 10, 0.02); l.trazo(`M${x - 6} 70l7 -7`, "none", 3, "#fff"); } },
  capucha(l) { l.trazo(l.curva([[56, 148], [58, 92], [96, 50], [150, 38], [204, 50], [242, 92], [244, 148], [222, 136], [212, 104], [176, 84], [124, 84], [88, 104], [78, 136]]), "#3f5a6b", G); l.trazo("M84 70l-14 -40l42 22M216 70l14 -40l-42 22", "#3f5a6b", G); },
  mago(l) { l.mancha(150, 80, 108, 18, "#4b4fa8", G, 12, 0.03); l.trazo("M98 80q30 -30 38 -64q14 -18 44 -10q-16 4 -12 20q8 36 34 54q-50 16 -104 0Z", "#5a5fc0", G); l.trazo("M99 78q50 15 102 0l-7 -11q-42 11 -86 0Z", "#f6c453", 3); estrella(l, 146, 46, 10, "#ffe27a"); estrella(l, 176, 58, 7, "#ffe27a", 2); },
  chistera(l) { l.mancha(150, 74, 62, 11, "#2b2340", G, 12, 0.02); l.trazo("M112 72l-6 -58q44 -12 88 0l-6 58q-38 10 -76 0Z", "#3a2f57", G); l.trazo("M111 66q38 10 78 0l1 -13q-39 10 -80 0Z", "#c2478a", 3); },
  mascara(l) { l.trazo(l.curva([[176, 34], [214, 30], [238, 48], [232, 76], [204, 86], [180, 68]]), "#d9a05b", 3.4); l.trazo("M188 34l2 -20l16 16M224 38l14 -14l2 22", "#d9a05b", 3); l.trazo("M194 52q6 -7 12 0M214 54q6 -7 12 0M196 66q14 12 26 2", "none", 3); l.trazo("M176 50q-60 -14 -100 20", "none", 3); },
  vendas(l) { for (const [a, b, c, d] of [[72, 92, 220, 74], [66, 108, 236, 96], [80, 76, 200, 66]]) l.trazo(`M${a} ${b}Q150 ${b - 26} ${c} ${d}l4 13Q150 ${b - 12} ${a - 2} ${b + 13}Z`, "#f3e6c8", 3); l.trazo("M222 92q34 6 36 34l-13 2q-2 -20 -24 -24Z", "#f3e6c8", 3); },
  hojas(l) { for (let i = 0; i < 15; i++) { const a = Math.PI * (1.08 - (1.16 * i) / 14), x = 150 + Math.cos(a) * 82, y = 122 - Math.sin(a) * 62, k = l.n(0.8, 1.25); l.pon(`<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(90 - (a * 180) / Math.PI + l.n(-22, 22)).toFixed(0)}) scale(${k.toFixed(2)})"><path d="M0 8q-16 -14 0 -36q16 22 0 36Z" fill="${l.de(["#5da84f", "#7cc07a", "#3f8a55", "#a6c84a", "#d98a35"])}" stroke="${TINTA}" stroke-width="3"/><path d="M0 6v-24" stroke="${TINTA}" stroke-width="1.6"/></g>`); } l.trazo("M104 52q-14 -22 -34 -24m20 9l-4 -17M196 52q16 -20 38 -20m-22 6l2 -18", "none", 5, "#6b4631"); },
  escafandra(l) { l.pon(`<ellipse cx="150" cy="122" rx="112" ry="100" fill="#bfeaf2" fill-opacity=".32" stroke="${TINTA}" stroke-width="5"/>`); l.trazo("M72 70q22 -34 56 -40", "none", 7, "#fff"); l.trazo("M150 22v-20", "none", 4); l.pon(`<circle cx="150" cy="4" r="7" fill="#ff7a5c" stroke="${TINTA}" stroke-width="3"/>`); l.trazo("M58 196q92 40 184 0l4 22q-96 40 -192 0Z", "#d8dfe8", G); },
  boina(l) { l.trazo(l.curva([[84, 72], [96, 40], [150, 26], [210, 38], [222, 66], [196, 80], [150, 78], [106, 82]]), "#4f8a5b", G); l.linea(150, 28, 154, 14, 5); },
  panuelo(l) { l.trazo("M74 90q14 -58 76 -58t76 58q-76 -34 -152 0Z", "#d8433b", G); for (const [x, y] of [[110, 62], [150, 50], [190, 62], [132, 74], [172, 74]]) l.pon(`<circle cx="${x}" cy="${y}" r="5" fill="#fff0dd"/>`); l.trazo("M226 86q28 -6 36 12q-20 8 -36 -4q18 16 12 32q-18 -6 -18 -30Z", "#d8433b", 3.4); },
  lanudo(l) { l.trazo("M80 86q-2 -56 70 -58t70 58q-70 -22 -140 0Z", "#e88f3c", G); l.trazo("M76 92q74 -28 148 0l0 -17q-74 -26 -148 0Z", "#fff0dd", G); l.mancha(150, 24, 16, 15, "#fff0dd", G, 10, 0.12); },
  pecera(l) { l.pon(`<ellipse cx="150" cy="118" rx="116" ry="98" fill="#8fdbe6" fill-opacity=".34" stroke="${TINTA}" stroke-width="5"/>`); l.trazo("M76 62q20 -30 48 -34", "none", 7, "#fff"); for (const [x, y, r] of [[222, 70, 7], [236, 94, 5], [66, 92, 5]]) l.pon(`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".6" stroke="${TINTA}" stroke-width="2.4"/>`); },
  corona(l) { l.trazo("M106 78l-8 -46l28 22l24 -34l24 34l28 -22l-8 46q-44 14 -88 0Z", "#f6c453", G); for (const x of [128, 150, 172]) l.pon(`<circle cx="${x}" cy="68" r="5" fill="#d8433b" stroke="${TINTA}" stroke-width="2"/>`); }
};
const MANO = { // lo que lleva en la pata derecha (x≈232, y≈286)
  baston: l => { l.trazo("M240 200q-2 -22 16 -20q14 4 10 20", "none", 9, "#8a4a2f"); l.trazo("M240 200L246 384", "none", 9, "#8a4a2f"); },
  vara: l => { l.trazo("M244 176q8 90 -2 208", "none", 9, "#9a6a3a"); l.trazo("M246 224q18 -6 20 -22q-18 2 -20 22Z", "#7cc07a", 3); },
  brujula: l => { l.mancha(246, 296, 23, 23, "#f6c453", G, 10, 0.02); l.mancha(246, 296, 15, 15, "#fff6e0", 2.6, 10, 0.02); l.trazo("M246 284l5 12l-5 12l-5 -12Z", "#d8433b", 2); },
  lanza: l => { l.trazo("M248 130V384", "none", 8, "#9a6a3a"); l.trazo("M248 88l15 34l-15 16l-15 -16Z", "#c9d6e2", G); l.trazo("M236 138q12 8 24 0", "none", 6, "#d8433b"); },
  llave: l => { l.trazo("M240 292l16 -64", "none", 12, "#8fa0b8"); l.trazo("M246 226q-14 -22 4 -34l2 18l14 4l8 -14q12 20 -8 32Z", "#b9c6d6", G); },
  gancho: l => { l.trazo("M238 292q30 -20 10 -60", "none", 5, "#d9a05b"); l.trazo("M246 236v-22m0 0q-22 -4 -20 -22m20 22q22 -4 20 -22m-20 22v-26", "none", 6, "#8fa0b8"); },
  escoba: l => { l.trazo("M246 214V384", "none", 8, "#9a6a3a"); l.trazo("M232 214h28l12 -62q-26 -14 -52 0Z", "#e8b84e", G); for (const x of [236, 246, 256]) l.linea(x, 208, x + (x - 246) * 0.6, 156, 2); l.linea(232, 206, 261, 206, 4, "#d8433b"); },
  flauta: l => { l.trazo("M214 306L276 232", "none", 14, TINTA); l.trazo("M214 306L276 232", "none", 8, "#f3e6c8"); for (const k of [0.3, 0.45, 0.6]) l.pon(`<circle cx="${214 + 62 * k}" cy="${306 - 74 * k}" r="2.6" fill="${TINTA}"/>`); },
  cuchillo: l => { l.trazo("M240 292l14 -20", "none", 12, "#6b4631"); l.trazo("M248 266l14 10q28 -34 26 -72q-26 22 -40 62Z", "#d5dee8", G); },
  latigo: l => { l.trazo("M238 290q10 -40 34 -34t2 40t-14 54t22 20", "none", 6, "#8a4a2f"); },
  arco: l => { l.trazo("M240 180q52 70 0 170", "none", 8, "#8a4a2f"); l.linea(240, 180, 240, 350, 2.4); },
  prismaticos: l => { l.caja(226, 268, 18, 38, "#4a5570", G); l.caja(250, 268, 18, 38, "#4a5570", G); l.caja(240, 276, 14, 14, "#6b7896", 3); l.mancha(235, 268, 11, 6, "#9be0e8", 3); l.mancha(259, 268, 11, 6, "#9be0e8", 3); },
  pelota: l => { l.mancha(250, 300, 26, 26, "#fff", G, 12, 0.02); l.trazo("M250 288l11 8l-4 13h-14l-4 -13Z", TINTA, 2); l.trazo("M250 288v-13M261 296l13 -5M257 309l8 11M243 309l-8 11M239 296l-13 -5", "none", 2.6); },
  mapa: l => { l.poli([[218, 262], [238, 272], [258, 260], [280, 270], [278, 314], [258, 304], [238, 316], [218, 306]], "#f3e6c8", G); l.trazo("M226 296l12 -10l14 8l16 -14", "none", 3, "#d8433b"); },
  cuerda: l => { for (const k of [0, 9, 18]) l.pon(`<ellipse cx="250" cy="${288 + k}" rx="24" ry="13" fill="none" stroke="${TINTA}" stroke-width="10"/><ellipse cx="250" cy="${288 + k}" rx="24" ry="13" fill="none" stroke="#e3b566" stroke-width="5"/>`); },
  hacha: l => { l.trazo("M240 380L252 200", "none", 9, "#8a4a2f"); l.trazo("M250 206q34 -26 46 8q-6 30 -48 30Z", "#c9d6e2", G); },
  faro: l => { l.trazo("M222 278l34 -10v56l-34 -10Z", "#d8433b", G); l.mancha(260, 296, 10, 28, "#fff3b0", G, 10, 0.02); l.trazo("M276 282l18 -8M278 296h20M276 310l18 8", "none", 4, "#f6c453"); },
  libreta: l => { l.poli([[222, 262], [268, 256], [274, 312], [228, 318]], "#5fb3a1", G); l.poli([[230, 268], [262, 264], [266, 304], [234, 309]], "#fff6e0", 2.6); for (const k of [0, 10, 20]) l.linea(236, 278 + k, 258, 275 + k, 2); }
};
function cuerpo(l, c) {
  const { capa, capa2, bota = "#6b4631" } = c, T = (d, f, g = G) => l.trazo(d, f, g);
  if (c.cola !== false) T(l.curva([[96, 330], [52, 336], [30, 296], [44, 262], [58, 266], [50, 294], [66, 314], [104, 304]]), c.colaC ?? c.piel);
  if (c.mochila) { T(l.curva([[70, 214], [150, 190], [230, 214], [238, 316], [150, 334], [62, 316]]), c.mochila); l.trazo("M66 196q84 -34 168 0q6 14 0 26q-84 -30 -168 0q-6 -12 0 -26Z", c.manta ?? "#5fb3a1", G); }
  if (c.alas) { T("M92 232Q18 170 6 214q14 4 12 30q18 -6 22 24q16 -8 24 16l34 -14Z", c.alas); T("M208 232Q282 170 294 214q-14 4 -12 30q-18 -6 -22 24q-16 -8 -24 16l-34 -14Z", c.alas); }
for (const s of [-1, 1]) l.pon(`<path transform="translate(${150 + s * 31} 330) scale(${s} 1)" d="M-16 0L-15 46Q-15 56 -8 56H22Q27 44 13 40L14 0Z" fill="${bota}" stroke="${TINTA}" stroke-width="${G}"/>`);
  T(l.curva([[104, 196], [150, 186], [196, 196], [222, 262], [228, 336], [190, 346], [150, 340], [110, 346], [72, 336], [78, 262]], { t: 2 }), capa);
  T(`M150 204q-6 60 -2 136`, "none", 2.6);
  if (c.camisa) { T("M118 200q32 -10 64 0l10 74q-42 14 -84 0Z", c.camisa); for (const y of [222, 244, 264]) l.pon(`<circle cx="150" cy="${y}" r="4.4" fill="${capa2}" stroke="${TINTA}" stroke-width="2"/>`); }
  if (c.cinto) { T("M80 284q70 20 142 0l2 16q-72 20 -146 0Z", c.cinto, 3.4); l.caja(138, 287, 24, 20, "#f6c453", 3); }
  if (c.dibujo === "estrellas") for (const [x, y] of [[106, 262], [190, 244], [118, 314], [196, 306]]) estrella(l, x, y, 9, "#ffe27a", 2);
  if (c.dibujo === "remiendo") { l.caja(94, 282, 32, 28, capa2, 2.6, { torcido: 3 }); for (const k of [0, 9, 18]) l.linea(98 + k, 278, 98 + k, 287, 2); l.caja(178, 304, 26, 22, "#f6c453", 2.6, { torcido: 3 }); }
  if (c.dibujo === "vendas") for (let k = 0; k < 6; k++) T(`M${84 - k * 1.6} ${214 + k * 21}q66 ${k % 2 ? 22 : 8} ${132 + k * 3} ${k % 2 ? -4 : 6}`, "none", 2.6);
  if (c.dibujo === "hojas") for (let k = 0; k < 34; k++) { const x = l.n(82, 218), y = l.n(206, 338); l.trazo(`M${x.toFixed(0)} ${y.toFixed(0)}q-9 9 0 22q9 -13 0 -22Z`, l.de(["#5da84f", "#7cc07a", "#3f8a55", "#a6c84a"]), 2.2); }
  if (c.dibujo === "peto") { T("M118 226h64l8 62q-40 12 -80 0Z", capa2); l.linea(120, 226, 108, 200, 7, capa2); l.linea(180, 226, 192, 200, 7, capa2); for (const x of [122, 178]) l.pon(`<circle cx="${x}" cy="230" r="5" fill="#f6c453" stroke="${TINTA}" stroke-width="2.4"/>`); l.caja(134, 252, 32, 24, capa2, 2.6); }
  if (c.dibujo === "consola") { l.caja(118, 236, 64, 40, "#8fa0b8", 3.4); for (const [x, y, k] of [[130, 248, "#d8433b"], [146, 248, "#f6c453"], [162, 248, "#7cc07a"]]) l.pon(`<circle cx="${x}" cy="${y}" r="5" fill="${k}" stroke="${TINTA}" stroke-width="2"/>`); l.caja(126, 260, 46, 9, "#1d2a44", 2); }
  if (c.dibujo === "coraza") { T("M108 212q42 -14 84 0l8 62q-50 24 -100 0Z", "#f6c453"); T("M150 222l14 20l-14 22l-14 -22Z", "#5b8fd6", 3); for (const x of [116, 184]) l.pon(`<circle cx="${x}" cy="242" r="6" fill="#d8433b" stroke="${TINTA}" stroke-width="2.4"/>`); }
  if (c.cuello) T(l.curva([[92, 194], [150, 182], [208, 194], [214, 212], [186, 222], [150, 216], [114, 222], [86, 212]], { t: 2 }), c.cuello);
  if (c.bufanda) T("M176 208q44 4 62 40l-18 16q-22 -34 -52 -34Z", c.bufanda);
  T(l.curva([[76, 226], [98, 232], [100, 272], [92, 296], [70, 294], [62, 268]]), capa2 && c.mangas ? capa2 : capa); l.mancha(80, 296, 14, 12, c.pata ?? c.piel, G, 9, 0.04);
}
function delante(l, c) { MANO[c.mano]?.(l); l.trazo(l.curva([[202, 232], [226, 226], [250, 256], [250, 284], [228, 288], [210, 272]]), c.capa2 && c.mangas ? c.capa2 : c.capa, G); l.mancha(240, 292, 15, 12, c.pata ?? c.piel, G, 9, 0.04); }

export const GATOS = {
  "joven-noble": { piel: "#7f8fc9", hocico: "#c5cdee", capa: "#c2478a", capa2: "#f6c453", camisa: "#fff0dd", cuello: "#fff0dd", sombrero: "chambergo", mano: "baston", ojos: "sueno", cinto: "#6b4631", bota: "#7a3f8c", fondo: "#f9b45f" },
  "gatito-de-campo": { piel: "#e8d3b0", patron: "parche", mancha: "#b98556", capa: "#5da84f", capa2: "#d98a35", sombrero: "paja", mano: "vara", ojos: "felices", dibujo: "peto", coloretes: "#f0907a", fondo: "#a6d8e8" },
  "gatito-mercader": { piel: "#e88f3c", patron: "rayas", mancha: "#b5581f", capa: "#5fb3a1", capa2: "#d8433b", mochila: "#d8433b", manta: "#f6c453", sombrero: "fez", mano: "brujula", ojos: "abiertos", cinto: "#d8433b", bufanda: "#c2478a", cuello: "#c2478a", fondo: "#ffd873" },
  "hijo-de-soldado": { piel: "#d85a4c", hocico: "#f3b6a4", capa: "#4a5570", capa2: "#8fa0b8", mangas: true, sombrero: "casco", mano: "lanza", ojos: "enfado", cinto: "#8a4a2f", cuello: "#8fa0b8", fondo: "#b9c6d6" },
  "miauprendiz": { piel: "#f3b965", patron: "parche", mancha: "#fff0dd", hocico: "#fff0dd", capa: "#5b8fd6", capa2: "#8a4a2f", dibujo: "peto", sombrero: "gafotas", mano: "llave", ojos: "abiertos", iris: "#9be0e8", fondo: "#f0a64a" },
  "gatito-abandonado": { piel: "#8d8798", patron: "parche", mancha: "#5e586b", hocico: "#d8d2e0", capa: "#3f5a6b", capa2: "#d8433b", dibujo: "remiendo", sombrero: "capucha", mano: "gancho", ojos: "abiertos", iris: "#a9e08a", bota: "#9a6a3a", fondo: "#7d89b3" },
  "miaugo": { piel: "#a98fd6", hocico: "#e2d6f5", capa: "#4b4fa8", capa2: "#5a5fc0", dibujo: "estrellas", sombrero: "mago", mano: "escoba", ojos: "abiertos", cuello: "#f6c453", fondo: "#3a2f6b" },
  "gatito-ululante": { piel: "#cfc6dd", capa: "#5a2f6b", capa2: "#d8433b", alas: "#7a3f8c", sombrero: "chistera", mano: "flauta", ojos: "puntos", colmillos: true, gafas: "#2b2340", ex: 35, cuello: "#d8433b", fondo: "#241d4a" },
  "miaulobo": { piel: "#5f7fae", melena: "#48628f", hocico: "#c3d3ea", capa: "#8a4a2f", capa2: "#d9a05b", sombrero: "mascara", mano: "cuchillo", ojos: "enfado", colmillos: true, colaC: "#48628f", cinto: "#4a2318", fondo: "#cf5673" },
  "miaumia": { piel: "#f0b04a", capa: "#f3e6c8", capa2: "#f3e6c8", dibujo: "coraza", sombrero: "vendas", mano: "latigo", ojos: "sueno", bota: "#f3e6c8", bigotes: false, fondo: "#5fb3a1" },
  "gastana": { piel: "#8fb86a", hocico: "#d3e5ab", capa: "#4f8a4a", capa2: "#8a4a2f", dibujo: "hojas", sombrero: "hojas", mano: "arco", ojos: "abiertos", iris: "#ffc14d", bota: "#8fb86a", colaC: "#5da84f", fondo: "#cfe6a0" },
  "gatito-del-futuro": { piel: "#c98fd0", hocico: "#f0d8f2", capa: "#e6ecf4", capa2: "#8fa0b8", dibujo: "consola", sombrero: "escafandra", mano: "prismaticos", ojos: "abiertos", iris: "#9be0e8", bota: "#8fa0b8", fondo: "#3a2560" },
  "cachorro": { piel: "#d9b48a", orejas: "caidas", dentro: "#8a5a3a", hocico: "#fff0dd", narizota: true, nariz: "#2b2340", capa: "#e65f43", capa2: "#f6c453", cuello: "#5b8fd6", mano: "pelota", ojos: "felices", bigotes: false, fondo: "#bfe3a8" },
  "gorrioncillo": { piel: "#8a6a5a", orejas: "no", hocico: "#e9dcc8", capa: "#a9805e", capa2: "#6b4a3a", mangas: true, pico: "#f6b13c", sombrero: "boina", mano: "mapa", ojos: "abiertos", iris: "#fff", bota: "#f6b13c", cuello: "#4f8a5b", colaC: "#6b4a3a", fondo: "#a6d8e8" },
  "mapache": { piel: "#a7abb8", orejas: "redondas", patron: "antifaz", mancha: "#4a4a5e", hocico: "#fff", nariz: "#2b2340", capa: "#8a7a4a", capa2: "#5f5a3a", mochila: "#8a4a2f", manta: "#c2478a", mano: "cuerda", ojos: "abiertos", iris: "#fff", cinto: "#4a2318", fondo: "#e9c46a" },
  "osezno": { piel: "#a8683f", orejas: "redondas", dentro: "#d9a05b", hocico: "#e9c9a0", narizota: true, nariz: "#2b2340", capa: "#f6d64f", capa2: "#d8433b", mochila: "#5da84f", manta: "#d8433b", sombrero: "lanudo", mano: "hacha", ojos: "puntos", bigotes: false, coloretes: "#e8776a", fondo: "#8fc7a5" },
  "pez-gatito": { piel: "#6cc3c0", orejas: "aletas", dentro: "#3f9aa8", patron: "motas", mancha: "#3f9aa8", hocico: "#d5f2ea", capa: "#4a7fc0", capa2: "#8fdbe6", sombrero: "pecera", mano: "faro", ojos: "abiertos", iris: "#ffe27a", bigotes: true, cola: false, cuello: "#f6c453", fondo: "#2f6f8f" },
  "ericito": { piel: "#efd2ad", orejas: "puas", dentro: "#7a5a48", narizota: true, nariz: "#2b2340", capa: "#7a9a4a", capa2: "#d98a35", gafas: "#ffffff", ex: 34, mano: "libreta", ojos: "puntos", cuello: "#d98a35", bigotes: false, cola: false, coloretes: "#e8776a", fondo: "#f3c38a" }
};
const slugs = Object.entries(GATOS);
slugs.forEach(([k, c], i) => {
  const l = new Lamina(300, 400, 100 + i); // aire arriba para sombreros
  l.grupo('transform="translate(0 8)"', () => { cuerpo(l, c); cabeza(l, c); SOMBRERO[c.sombrero]?.(l); delante(l, c); });
  fs.writeFileSync(`${D}${k}.svg`, l.svg());
  const m = new Lamina(256, 256, 100 + i);
  m.defs.push('<clipPath id="r"><circle cx="128" cy="128" r="118"/></clipPath>');
  m.pon(`<circle cx="128" cy="128" r="118" fill="${c.fondo}"/>`);
  m.grupo('clip-path="url(#r)"', () => m.grupo('transform="translate(-13 22) scale(.94)"', () => { if (c.mochila || c.alas) cuerpo(m, { ...c, dibujo: null }); else cuerpo(m, { ...c, cola: false }); cabeza(m, c); SOMBRERO[c.sombrero]?.(m); }));
  m.pon(`<circle cx="128" cy="128" r="119" fill="none" stroke="${TINTA}" stroke-width="9"/><circle cx="128" cy="128" r="119" fill="none" stroke="#f6c453" stroke-width="4"/>`);
  fs.writeFileSync(`${D}${k}-cara.svg`, m.svg());
});
console.log(slugs.length, "gatitos");
