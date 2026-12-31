# Diseño

**Escena.** La Ciudad Rascador (pág. 85) partida por la mitad, al anochecer. La hoja no es un documento: es la torre. Arriba el tejado y el cielo; abajo, los calabozos.

**Eje.** Vertical. Cada piso es un color, un friso y un oficio. El ascensor de la izquierda es el índice, y su cabina marca por dónde vas.

**Datos que son cosas**

| Dato | Se ve como |
|---|---|
| Atributos | Rascadores: la altura es el valor, y la cabeza del gato, el botón de tirar |
| Corazón | Farolillos de una cuerda: se apagan |
| Amiaustad | Huellas doradas |
| Hechizo listo | Vela encendida |
| Mochila | Bolsillos; los vacíos se ven vacíos |

Todos llevan la cifra al lado.

**Desproporción.** El nombre y la figura mandan en la portada. El nombre se encoge hasta caber y nunca se corta.

**Color.** Tinta `#1d1426`, papel `#fdf3dd`, oro `#f6c453`. Fuerte es rojo; Listo, azul; Mono, verde, en toda la interfaz. El dorado significa «actúa aquí». Los pisos: verde azulado, morado, naranja, granate y azul noche.

**Tipografía.** Grenze Gotisch para nombres y pisos, Caprasimo para rótulos y cifras, Alegreya para leer. Mínimo, 12 px.

**Trazo.** Contorno de tinta de 3 px, color plano y esquinas algo torcidas. Sin degradados ni resplandor, salvo los farolillos encendidos. Papel recortado con `clip-path`.

**Otras ventanas.** Son rincones del mismo sitio: el libro de la Narradora está en la biblioteca, la creación en el tejado, y cada tipo de objeto tiene el color de su piso.

**Técnica.** El reinicio de estilos usa `:where()`, sin peso, para que cualquier componente lo pise. La hoja se adapta por `@container`, no por el tamaño de la pantalla.

**No hacer.** Pestañas, filas de cajas iguales, texturas en mosaico, emojis ni arte generado con IA. Tampoco subir capturas con ilustraciones del manual.
