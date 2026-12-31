[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/B0B83H7BQ)

# Dungeons & Kittens para Foundry VTT

[![Última versión](https://img.shields.io/github/v/release/elfonochasis/foundryvtt_dungeonandkittens?label=versi%C3%B3n)](https://github.com/elfonochasis/foundryvtt_dungeonandkittens/releases/latest)
![Foundry v13–v14](https://img.shields.io/badge/Foundry-v13%20%E2%80%93%20v14-orange)
[![Descargas](https://img.shields.io/github/downloads/elfonochasis/foundryvtt_dungeonandkittens/total?label=descargas)](https://github.com/elfonochasis/foundryvtt_dungeonandkittens/releases)

Sistema no oficial para *Dungeons & Kittens*, de EDGE Studio, en **Foundry VTT v14**, preparado también para v13. Interfaz y compendios en **español**. Hace falta el manual.

![Hoja de un gatito](docs/capturas/portada.jpg)

## Instalación

En Foundry VTT: **Configuración → Sistemas de juego → Instalar sistema** y pega la URL de manifiesto:

```
https://github.com/elfonochasis/foundryvtt_dungeonandkittens/releases/latest/download/system.json
```

Cada commit en `main` publica una versión nueva y Foundry avisa de la actualización.

## La hoja

Es la torre de la Ciudad Rascador vista en corte. Se baja piso a piso con scroll o con el ascensor: Las Alturas, La Escuela, La Biblioteca, El Mercado, El Gato Humeante y los seis pisos bajo tierra. El diseño está explicado en [`DESIGN.md`](DESIGN.md).

- **Clic** en la cabeza de un atributo o en una habilidad para tirar. **Mayús+clic** tira sin diálogo.
- Los puntos de Corazón son farolillos y la Amiaustad, huellas. Se corrigen con un clic.
- Una vela por hechizo: encendida, está listo; apagada, ya se ha usado hoy.
- **Arrastra** atributos, habilidades y hechizos a la barra de macros.

## Crear un gatito

Las 18 infancias, atributos, habilidades, hechizos y rasgo en una sola ventana que lleva las cuentas. También al azar.

![Creación](docs/capturas/creacion.jpg)

## En la mesa

![Tarjetas de chat](docs/capturas/chat.jpg)

- **Tiradas:** ventajas, dificultad, complicaciones, triples y Amiaustad. Se repite un dado pulsándolo en el chat.
- **Miaugia:** 36 hechizos, accidentes miáugicos y duraciones que acaban solas.
- **Riñas de colmillos y de garras:** la iniciativa pasa de bando según la acción, con defensa guardada, ayudas, estorbos y heridas.
- **Cuidados, abrazos, comidas y noches**, con sus recuperaciones.
- **Experiencia:** solo ofrece lo que se puede pagar.

## El libro de la Narradora

**Mayús+N**. El grupo de un vistazo, el paso del día, peticiones de tirada (normales, en grupo, enfrentadas y tareas largas), sesiones, extras al vuelo y Crimsonfief al azar.

![El libro de la Narradora](docs/capturas/panel.jpg)

## Compendios

18 infancias, 36 hechizos, los objetos purreciosos de cada infancia, 5 gatitos listos para jugar, 74 extras, 44 tablas y un diario de ayuda. Las descripciones son resúmenes propios con la página del manual. Los extras y las tablas solo los ve quien dirige.

## Ilustraciones de tu manual

El sistema trae dibujos propios y no reparte los del libro. Si tienes el PDF, en **Configurar ajustes → Dungeons & Kittens** se importan 75 ilustraciones en tu ordenador, y pasan a las hojas y a los tokens. El PDF no sale de tu equipo.

## Dudas del manual

- **Un objeto purrecioso más en la mochila:** cuesta 4 de experiencia en la página 42 y 5 en la tabla del apéndice. Por defecto, 4. Se cambia en los ajustes.
- **Repetir dados:** la página 47 habla de «uno o más dados» por objeto, y el resumen del apéndice, de uno. Por defecto, uno. Se cambia en los ajustes.
- **Blunk:** su ficha dice Fuerte 5, Listo 2, Mono 3 y Corazón 5. Eso suma diez puntos y no cuadra con el Corazón. Está con Fuerte 3, que cumple las dos cosas.
- **Veralynne:** en el ejemplo de la página 62 tiene unos puntos de Corazón y Amiaustad que no salen de sus atributos. El ejemplo no se ha usado para las cuentas.
- **Rasgos de los gatitos listos para jugar:** algunos no están en la tabla de rasgos. Van como texto libre.
- **Volver al acabar la escena con 0 de Corazón:** el manual no dice con cuánto. El gatito vuelve al juego y sigue a 0 hasta que descanse o le cuiden.
- **El rey Walter y otros personajes sin atributos:** el manual no los da, así que no están en el compendio.

## Lo que falta por probar

- **Foundry de verdad:** el sistema se ha probado con pruebas automáticas y una partida simulada, no dentro de Foundry. La primera instalación es la prueba que falta.
- **Foundry v13:** el código está preparado, pero tampoco se ha abierto ahí.
- **Dos personas a la vez:** los cambios en fichas ajenas pasan por el director activo. Está probado en la simulación, no con dos ordenadores.

## Soporte y otros sistemas

En **Configurar ajustes → Dungeons & Kittens → Soporte y otros sistemas**, o en la sección **Soporte y comunidad** de la barra lateral:

- **Informar de un error:** abre una [incidencia en GitHub](https://github.com/elfonochasis/foundryvtt_dungeonandkittens/issues) o un correo con el diagnóstico ya relleno.
- **Más sistemas y módulos:** el [recopilatorio](https://github.com/elfonochasis/recopilatorio_foundryvtt), con el manifiesto de cada uno.

La documentación completa está en [`docs/wiki`](docs/wiki/Home.md).

## Desarrollo

```
npm install
npm run check     # textos, iconos, acciones y datos que se citan
npm test          # reglas, contenido y una partida simulada
npm run dibujos   # escenario, gatitos e iconos
npm run packs     # compila los compendios
```

## Licencia

Código bajo MIT. *Dungeons & Kittens* es de sus autores y de EDGE Studio. Proyecto de aficionados, gratuito y sin relación con la editorial. Dibujos, iconos y tipografías, en [`assets/CREDITOS.md`](assets/CREDITOS.md).
