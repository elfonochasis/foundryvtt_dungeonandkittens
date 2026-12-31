# Diseño

**Escena.** Un gatito desterrado baja por el Reino de los Gatos, de la casa del árbol a la hoguera. La hoja es ese camino.

**Regla de oro.** La gráfica sale del manual: sus pinturas, su letra, su orla y las formas de su hoja oficial. No se dibujan sustitutos.

**Eje.** Descenso. Se alternan pintura a sangre y papel rasgado, para que haya un respiro entre dos escenas.

| Tramo | Pintura (página del PDF) |
|---|---|
| Portada | Casa del árbol (45); o prado (67), bosque (4), desguace (37), nido (191) y cueva (33) |
| Atributos y habilidades | Papel |
| Hechizos | Charca (207) |
| Mochila | Papel, con el desfile de infancias al pie (26) |
| Gatributo, rasgo, experiencia | Hoguera (56) |
| Heridas y notas | Negro, como las páginas de Crimsonfief |

El libro de la Narradora lleva el gentío (5); la creación, el prado; objetos e infancias, página de color con la orla (13).

**El arte no se reparte.** `module/arte.mjs` lo recorta del PDF de cada uno. Sin él queda la versión sobria: color liso, papel y letra. Ninguna captura publicada lleva arte del manual.

**Datos que se ven.** La cabeza de cada atributo crece con su valor. Los corazones y las huellas se vacían. La vela del hechizo se apaga. Siempre con la cifra al lado.

**Color.** Tinta `#221d1c`, papel `#fffdf8`, crema `#fdf7e4`, línea ocre `#cb9867`. Fuerte es rojo; Listo, azul; Mono, verde. El botón rojo significa «actúa aquí».

**Tipografía.** Pirata One engordada para los títulos, con las íes con orejas de gato (`dkRotulo`); IM Fell DW Pica para los rótulos; EB Garamond para leer. Las cifras góticas son de New Rocker, porque el cero de Pirata One parece un ocho. Mínimo, 14 px.

**Bordes.** Línea ocre a mano, como los recuadros de la hoja oficial. Papel recortado con `clip-path`.

**Texto sobre pintura.** Título blanco con velo oscuro arriba; rótulos con filete oscuro por detrás; lo que se lee seguido, siempre sobre papel.

**Técnica.** Reinicio con `:where()`, sin peso. La hoja se adapta por `@container`. Las pinturas llegan como variables `--dk-p-*`.

**Descartado**

| Qué | Por qué |
|---|---|
| Torre en corte, con ladrillos, toldos y gatos dibujados por código (1.0) | Parecía un juguete plano: no tenía nada de la pintura del manual |
| Página iluminada con orla en toda la hoja | Buena, pero se eligió el camino; la orla quedó para los objetos |
| Todo a oscuras con la hoguera | Se quedó en un tramo |
