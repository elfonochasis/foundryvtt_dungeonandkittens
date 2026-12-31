/**
 * Ilustraciones del manual. El sistema no las reparte: la Narradora elige su PDF, se recortan en su navegador
 * y se guardan en una carpeta de datos que comparten todos sus mundos. Aquí solo está dónde se encuentra cada una.
 */
import { ID, L, RUTA } from "./config.mjs";
import { cara, silueta } from "./recorte.mjs";
import { avisar, boton, dialogo } from "./tarjetas.mjs";

export const CARPETA = "dungeonandkittens-manual";
export const PAGINAS = 290;
/** Nombre → [página del PDF, [x, y, ancho, alto] en fracciones de página, entero, lo que se tapa antes (el número de página)]. Con `entero` no se quita el fondo. */
export const RETRATOS = {
  "Joven noble": [27, [.01, .5, .325, .48]], "Gatito de campo": [27, [.68, .53, .29, .44]], "Gatito mercader": [28, [.12, .62, .29, .36]], "Hijo de soldado": [28, [.46, .55, .42, .42]],
  "Miauprendiz": [29, [.12, .06, .36, .385]], "Gatito abandonado": [29, [.64, .49, .3, .48]], "Miaugo": [30, [.15, .01, .45, .42]], "Gatito ululante": [30, [.59, .52, .405, .46]],
  "Miaulobo": [31, [0, 0, .38, .44], false, [.043, .045, .033, .029]], "Miaumia": [31, [.61, .57, .385, .39]], "Gastaña": [32, [.22, .02, .54, .48]], "Gatito del futuro": [4, [.25, .57, .24, .37], true],
  "Cachorro": [34, [.05, .565, .3, .4]], "Gorrioncillo": [34, [.58, .05, .42, .5]], "Mapache": [35, [.13, .62, .34, .36]], "Osezno": [35, [.48, .01, .49, .48]], "Pez gatito": [36, [.02, .53, .38, .455]], "Ericito": [36, [.63, .01, .37, .4]],
  "Bibi": [284, [.452, .12, .167, .15], true], "Grizzle": [285, [.452, .12, .167, .15], true], "Caramel": [286, [.452, .12, .167, .15], true], "Misty": [287, [.452, .12, .167, .15], true], "Blunk": [288, [.452, .12, .167, .15], true],
  "Furnace": [64, [.5, .59, .245, .38]], "Licorishi, de la Guardia Real": [89, [.51, .01, .4, .42]], "Lamia, la bibliotecaria": [90, [.055, .54, .425, .425], true], "Taro, de la juguetería Bobbins": [90, [.535, .03, .365, .46], true],
  "Visir Chilli": [93, [.01, .53, .41, .455]], "Ptolemeow": [93, [.54, 0, .37, .4]], "Regina Roundpaw": [95, [.03, .56, .27, .42]], "Sadie Roundpaw": [95, [.3, .755, .26, .225]],
  "Reverenda madre Barbiecute": [96, [.56, .48, .43, .485]], "Ignatius": [99, [.01, .07, .32, .43]], "El viejo Chompy": [100, [.02, .59, .37, .4]], "Crusty": [100, [.5, .01, .48, .4]], "Matey Mousetail": [102, [.715, .015, .255, .26]],
  "Bruno": [103, [.49, .01, .4, .375]], "Tina, la viajera": [104, [.69, .58, .3, .39]], "Conde Catula": [109, [.1, .45, .68, .53]], "Mama, la matriarca": [111, [.01, .1, .8, .88]], "Chuck, el gastaña": [114, [.51, .5, .42, .485]],
  "Capitana Buttercup": [116, [.53, .03, .38, .37]], "Mimi, la miaumia": [118, [.02, .47, .45, .46]], "Beep y Squeek": [124, [.25, .6, .38, .39]], "Brutus, jefe de la manada": [127, [.04, .03, .46, .46]], "Jazzy, la herrera": [129, [.5, .01, .45, .48]],
  "Luna, la guardiana": [133, [.5, .055, .44, .315], true], "Buddy, de los Cricketers": [136, [.25, .56, .33, .41], true], "Bojosar": [140, [.45, .02, .53, .56]], "Barón Embergrunt": [149, [.04, .54, .34, .43]], "Lomo de Hierro": [149, [.52, .36, .47, .61]],
  "Marinero o pirata": [150, [.44, .39, .54, .6]], "Dualeaper": [158, [.52, .01, .37, .45]], "Tribu Rainbow Tumble": [158, [.16, .575, .43, .4]], "Edmund": [160, [.5, .47, .36, .36], true], "Jinetes de la Tormenta": [160, [.07, .68, .46, .29], true],
  "Dark (Horn)": [166, [.045, .41, .42, .55], true], "Magnificus, el miaugo": [172, [.5, .53, .43, .435], true], "Doctor Mojo": [177, [.55, .01, .29, .42]], "Greaser": [211, [.2, .14, .19, .3], true], "Crowtoe": [211, [.36, .19, .15, .24], true],
  "Señor Mooner": [212, [.68, .54, .28, .44]], "Señora Lewey": [212, [.46, .62, .245, .355]], "Grenada": [214, [.01, .43, .2, .53], true], "Wellington": [214, [.19, .46, .36, .5], true], "Galiena": [213, [.2, .33, .62, .48], true],
  "Snorter, Snorfer y Snorfy": [219, [.035, .045, .935, .39], true], "Barnaby": [231, [.47, .28, .47, .37]], "Vinny, Ruddy y la banda de Wolfrik": [231, [.49, .015, .47, .335], true], "Wolfrik": [231, [.04, .47, .48, .5]]
};
const FONDOS = {
  // Pinturas a página completa: los tramos del camino.
  arbol: [45, [0, 0, 1, 1]], bosque: [4, [0, 0, 1, 1]], prado: [67, [0, 0, 1, 1]], desguace: [37, [0, 0, 1, 1]], charca: [207, [0, 0, 1, 1]], hoguera: [56, [0, 0, 1, 1]], nido: [191, [0, 0, 1, 1]], cueva: [33, [0, 0, 1, 1]], gentio: [5, [.05, .075, .9, .87]],
  desfile: [26, [0, .752, 1, .243], "papel"], orla: [13, [0, 0, 1, 1], "orla"],
  logo: [2, [.3, .105, .385, .135], "logo"], portada: [1, [0, 0, 1, 1]], ciudad: [86, [0, 0, 1, 1]], reino: [105, [0, 0, 1, 1]] };
/** Se sube cuando hacen falta recortes nuevos: quien importó antes tiene que repetir. */
export const VERSION_ARTE = 2;
/** Pinturas entre las que se elige la portada de cada hoja. */
export const PAISAJES = ["arbol", "prado", "bosque", "desguace", "nido", "cueva"];
/** Extras que comparten dibujo. */
const MISMO = { "Capitán Blueclaw": "Marinero o pirata", "Guardia real": "Licorishi, de la Guardia Real", "Sargento Sikkli": "Licorishi, de la Guardia Real" };

export const slug = n => n.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const Archivos = () => foundry.applications.apps.FilePicker.implementation;
const lienzo = (w, h) => Object.assign(document.createElement("canvas"), { width: Math.round(w), height: Math.round(h) });
const webp = (c, nombre, q = 0.9) => new Promise(r => c.toBlob(b => r(new File([b], `${nombre}.webp`, { type: "image/webp" })), "image/webp", q));

function trozo(pagina, [x, y, w, h]) {
  const W = pagina.width, H = pagina.height, c = lienzo(w * W, h * H);
  c.getContext("2d", { willReadFrequently: true }).drawImage(pagina, x * W, y * H, w * W, h * H, 0, 0, c.width, c.height);
  return c;
}
/** El retrato entero, sin papel (ni cenefa ocre, en las páginas de infancias), y la cara dentro de un círculo para el token. */
function retratar(pagina, zona, entero, tapa, greca) {
  let c = trozo(pagina, zona), q;
  if (tapa) { const g = c.getContext("2d"); g.fillStyle = "#fdf7e5"; g.fillRect(tapa[0] * pagina.width, tapa[1] * pagina.height, tapa[2] * pagina.width, tapa[3] * pagina.height); }
  if (entero) { const lado = Math.min(c.width, c.height); q = { x: (c.width - lado) / 2, y: 0, lado }; }
  else {
    const g = c.getContext("2d"), img = g.getImageData(0, 0, c.width, c.height), caja = silueta(img, { greca });
    q = cara(img, caja); g.putImageData(img, 0, 0);
    const r = lienzo(caja.w, caja.h); r.getContext("2d").drawImage(c, caja.x, caja.y, caja.w, caja.h, 0, 0, caja.w, caja.h);
    q = { ...q, x: q.x - caja.x, y: q.y - caja.y }; c = r;
  }
  const t = lienzo(400, 400), g = t.getContext("2d");
  g.beginPath(); g.arc(200, 200, 186, 0, Math.PI * 2); g.fillStyle = "#f9d9a0"; g.fill(); g.save(); g.clip();
  g.drawImage(c, q.x, q.y, q.lado, q.lado, 14, 14, 372, 372); g.restore();
  g.lineWidth = 14; g.strokeStyle = "#1d1426"; g.stroke(); g.lineWidth = 6; g.strokeStyle = "#f6c453"; g.stroke();
  return [c, t];
}
/** Recorre el PDF y entrega cada recorte. Devuelve cuántos ha sacado, o null si no es el manual. */
export async function extraer(archivo, alHallar) {
  const lib = await import("../lib/pdfjs/pdf.min.mjs");
  lib.GlobalWorkerOptions.workerSrc = new URL("../lib/pdfjs/pdf.worker.min.mjs", import.meta.url).href;
  const url = URL.createObjectURL(archivo), tarea = lib.getDocument({ url, verbosity: 0 });
  try {
    const pdf = await tarea.promise;
    if (pdf.numPages !== PAGINAS) return null;
    const l = [
      ...Object.entries(FONDOS).map(([n, [p, z, t]]) => [p, n, async pag => { const c = trozo(pag, z); if (!t) return [await webp(c, n, 0.85)]; const g = c.getContext("2d"), i = g.getImageData(0, 0, c.width, c.height); (t === "orla" ? soloOrla : quitarPapel)(i); g.putImageData(i, 0, 0); return [await webp(c, n)]; }]),
      ...Object.entries(RETRATOS).map(([n, [p, z, e, tapa]]) => [p, n, async pag => { const [c, t] = retratar(pag, z, e, tapa, p >= 27 && p <= 36 ? [214, 155, 104] : null); return [await webp(c, slug(n)), await webp(t, `${slug(n)}-cara`)]; }])
    ].sort((a, b) => a[0] - b[0]);
    let n = 0, num = 0, hoja = null;
    for (const [p, nombre, sacar] of l) {
      if (p !== num) {
        const pag = await pdf.getPage(p), v = pag.getViewport({ scale: 1500 / pag.getViewport({ scale: 1 }).width });
        hoja = lienzo(v.width, v.height);
        // «print» no espera a que la ventana se pinte: sigue aunque se cambie de pestaña.
        await pag.render({ canvasContext: hoja.getContext("2d"), canvas: hoja, viewport: v, intent: "print", annotationMode: 0 }).promise;
        pag.cleanup(); num = p;
      }
      await alHallar(nombre, await sacar(hoja), ++n / l.length);
    }
    return n;
  } finally { await tarea.destroy(); URL.revokeObjectURL(url); }
}
/** El logotipo va sobre papel liso: basta con hacer transparente lo claro. */
function quitarPapel({ data: d }) { for (let i = 0; i < d.length; i += 4) { const m = Math.min(d[i], d[i + 1], d[i + 2]); if (m > 185) d[i + 3] = Math.max(0, Math.round(255 - (m - 185) * 8)); } }

/** La cenefa de la hoja oficial: su tinta ocre, sin papel ni nada de lo que hay dentro. */
function soloOrla({ data: d, width: w, height: h }) {
  const m = Math.round(w * 0.087), e = Math.round(w * 0.108);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4, esquina = (x < e || x > w - e) && (y < e || y > h - e), dentro = !esquina && x > m && x < w - m && y > m && y < h - m;
    const lejos = Math.hypot(d[i] - 252, d[i + 1] - 247, d[i + 2] - 229);
    d[i + 3] = dentro ? 0 : Math.round(Math.max(0, Math.min(1, (lejos - 18) / 95)) * 255); d[i] = 203; d[i + 1] = 152; d[i + 2] = 103;
  }
}
const hay = () => !!game.settings.get(ID, "arte")?.listo;
/** ¿Están también las pinturas de fondo? */
export const hayPaisajes = () => hay() && (game.settings.get(ID, "arte").version ?? 1) >= VERSION_ARTE;
export const rutaArte = n => `${CARPETA}/${n}.webp`;
export const generica = img => !img || img.startsWith(`${RUTA}/assets/`) || img.startsWith("icons/svg/");
/** Retrato del manual que corresponde a un nombre de extra o de infancia. */
export function retratoDe(nombre) { const n = MISMO[nombre] ?? nombre; return hay() && RETRATOS[n] ? { img: rutaArte(slug(n)), cara: rutaArte(`${slug(n)}-cara`) } : null; }
const retratoDeActor = a => retratoDe(a.name) ?? retratoDe(a.items?.find?.(i => i.type === "infancia")?.name ?? "");
function cambiosDe(a) {
  if (!generica(a._source?.img ?? a.img)) return null;
  const r = retratoDeActor(a);
  return r ? { img: r.img, "prototypeToken.texture.src": r.cara } : null;
}
export function alImportarActor(a) { const c = cambiosDe(a); if (c) a.updateSource(c); }

export function aplicarArte() {
  if (!hay()) return;
  document.documentElement.style.setProperty("--dk-logo", `url("${foundry.utils.getRoute(rutaArte("logo"))}")`);
  if (hayPaisajes()) {
    document.body.classList.add("dk-con-arte");
    for (const n of [...PAISAJES, "charca", "hoguera", "gentio", "desfile", "orla"]) document.documentElement.style.setProperty(`--dk-p-${n}`, `url("${foundry.utils.getRoute(rutaArte(n))}")`);
  }
  for (const p of ["extras", "gatitos", "infancias"]) for (const e of game.packs.get(`${ID}.${p}`)?.index ?? []) e.img = retratoDe(e.name)?.cara ?? e.img;
}
/** En un mundo nuevo se aprovecha lo que ya se importó en otro. */
export async function buscarArte() {
  if (game.user !== game.users.activeGM) return;
  await estrenarIconos();
  if (hayPaisajes()) return;
  const b = await Archivos().browse("data", CARPETA).catch(() => null);
  if (b?.files.some(f => f.endsWith("/orla.webp"))) return game.settings.set(ID, "arte", { listo: true, version: VERSION_ARTE });
  // La primera vez se ofrece; después queda el botón de la hoja y el de los ajustes.
  if (game.settings.get(ID, "arteOfrecido") >= VERSION_ARTE) return;
  await game.settings.set(ID, "arteOfrecido", VERSION_ARTE); importarArte();
}
/** La 1.0.1 traía otros dibujos de las infancias: quien los tenga pasa a los iconos nuevos. */
export async function estrenarIconos() {
  const nuevo = s => (s?.includes(`${RUTA}/assets/gatos/`) ? s.replace("/gatos/", "/iconos/infancia-").replace("-cara.svg", ".svg") : null);
  for (const a of game.actors) {
    const c = {}, i = nuevo(a.img), t = nuevo(a.prototypeToken?.texture?.src); if (i) c.img = i; if (t) c["prototypeToken.texture.src"] = t;
    if (Object.keys(c).length) await a.update(c);
    const l = a.items.filter(x => nuevo(x.img)).map(x => ({ _id: x.id, img: nuevo(x.img) })); if (l.length) await a.updateEmbeddedDocuments("Item", l);
  }
  for (const e of game.scenes) { const l = e.tokens.filter(t => nuevo(t.texture?.src)).map(t => ({ _id: t.id, "texture.src": nuevo(t.texture.src) })); if (l.length) await e.updateEmbeddedDocuments("Token", l); }
  for (const i of game.items) if (nuevo(i.img)) await i.update({ img: nuevo(i.img) });
}
export async function importarArte() {
  const archivo = await dialogo(L("arte.titulo"), `<p>${L("arte.texto", { n: PAGINAS })}</p><label class="dk-campo"><span>${L("arte.archivo")}</span><input type="file" name="pdf" accept="application/pdf"></label>`,
    [boton("ok", L("arte.importar"), "fa-scissors", (_e, b) => b.form.elements.pdf.files[0] ?? null, { default: true })], { icono: "fa-solid fa-image" });
  if (!(archivo instanceof File)) return;
  await Archivos().createDirectory("data", CARPETA).catch(() => { /* ya existe */ });
  const aviso = ui.notifications.info(L("arte.abriendo"), { progress: true });
  try {
    const n = await extraer(archivo, async (nombre, ficheros, pct) => {
      for (const f of ficheros) if (!(await Archivos().upload("data", CARPETA, f, {}, { notify: false }))?.path) throw new Error(L("arte.noGuarda", { archivo: f.name }));
      aviso.update({ pct, message: nombre });
    });
    if (n === null) return avisar(L("arte.noEs", { archivo: archivo.name, n: PAGINAS }));
    await game.settings.set(ID, "arte", { listo: true, version: VERSION_ARTE });
    aplicarArte();
    for (const a of game.actors) { const c = cambiosDe(a); if (c) await a.update(c); }
    await vestirTokens();
    await crearMapas();
    ui.notifications.info(L("arte.listo", { n }));
  } catch (e) { console.error("Dungeons & Kittens |", e); ui.notifications.error(e.message); }
  finally { ui.notifications.remove?.(aviso); }
}
/** Los tokens que ya estaban en una escena no siguen al prototipo. */
export async function vestirTokens() {
  for (const e of game.scenes) {
    const l = e.tokens.filter(t => t.actor && generica(t.texture?.src)).map(t => ({ _id: t.id, "texture.src": retratoDeActor(t.actor)?.cara })).filter(t => t["texture.src"]);
    if (l.length) await e.updateEmbeddedDocuments("Token", l);
  }
}
/** Escenas con la portada y los dos mapas del manual (85 y 104). */
async function crearMapas() {
  for (const a of foundry.applications.instances.values()) if (a.element?.classList.contains("dk-ventana")) a.render();
  const l = [["portada", "arte.portada"], ["ciudad", "arte.ciudad"], ["reino", "arte.reino"]].filter(([n]) => !game.scenes.some(s => s.getFlag(ID, "mapa") === n));
  for (const [n, k] of l) {
    const src = rutaArte(n), d = { name: L(k), width: 1500, height: 1500, padding: 0, grid: { type: 0 }, tokenVision: false, flags: { [ID]: { mapa: n } } };
    // v13: el fondo va en la escena; en v14, en su nivel.
    const s = await Scene.implementation.create({ ...d, background: { src } }), nivel = s.levels?.contents?.[0];
    if (nivel && !nivel.background?.src) await nivel.update({ "background.src": src });
  }
}
/** El menú de ajustes abre el diálogo directamente. */
export class MenuArte extends foundry.applications.api.ApplicationV2 { async render() { importarArte(); return this; } }
