# Niveles de Fracta

Todos los niveles se definen en YAML dentro de esta carpeta. No hace falta tocar
código ni `index.html` para añadir, quitar o reordenar niveles.

```
Levels/
├── manifest.yaml        ← lista de packs instalados
└── campaign/            ← un pack = una carpeta
    ├── pack.yaml        ← nombre, autor y ORDEN de los niveles (único sitio donde se registran)
    ├── level_01.yaml
    └── ...
```

El juego tiene que servirse por http (por ejemplo `npx serve` o la extensión
Live Server); abriendo `index.html` como archivo no se pueden leer los YAML.

## Añadir un nivel a un pack

1. Crea `Levels/<pack>/<nombre>.yaml`.
2. Añade `<nombre>` (sin `.yaml`) en la posición que quieras de `levels` en `pack.yaml`.

Al llegar a la meta se pasa al siguiente nivel de la lista; después del último
se carga `onComplete` (`menu` por defecto, también vale `credits` o el id de otro
nivel, p. ej. `campaign/level_01`).

## Crear un pack nuevo (p. ej. niveles de la comunidad)

1. Crea la carpeta `Levels/<mi_pack>/` con su `pack.yaml` y sus niveles.
2. Añade `- <mi_pack>` a `packs` en `manifest.yaml`.

```yaml
# Levels/mi_pack/pack.yaml
name: Mi pack
author: Tu nombre
onComplete: menu
levels:
  - primero
  - segundo
```

El id de cada nivel es `<pack>/<nombre>`; con `LoadScene("mi_pack/primero")`
se puede cargar directamente para probarlo (por ejemplo desde la consola).

## Formato de un nivel

Todos los niveles comparten la sala estándar: muros exteriores, puerta de salida
arriba en el centro y meta detrás de ella. Sistema de coordenadas: el centro de
la sala es `[0, 0]`, `x` crece a la derecha e `y` hacia arriba. Interior útil:
`x` entre -8.25 y 8.25, `y` entre -8.5 y 7.5. Las posiciones son el **centro** de
cada objeto.

```yaml
name: Mi nivel                # opcional
author: Tu nombre             # opcional
description: "Qué enseña"     # opcional (usa comillas si contiene ":")

player:                       # opcional
  pos: [0, -7]                # por defecto [0, -7]
  size: 2                     # por defecto 2

buttons:                      # botones rojos (1.5 x 1.5)
  - { id: a, pos: [5, 0] }                      # abre la salida (por defecto)
  - { id: llave, pos: [-6, -5], opensExit: false }  # solo mueve compuertas

doors:                        # compuertas que se mueven al pulsar su botón (permanente)
  - { button: llave, from: [8, -4], to: [4.9, -4], size: [1.8, 1] }

walls:                        # muros estáticos
  - { pos: [2, -1], size: [1, 7] }

hints:                        # controles pintados en el suelo (opcional)
  - { type: move, pos: [-4.6, -5.8] }
```

- **buttons**: la puerta de salida se abre cuando todos los botones con
  `opensExit: true` están pulsados a la vez. Un botón con `opensExit: false` solo
  sirve para activar compuertas.
- **doors**: empiezan en `from` y saltan a `to` en cuanto su botón se pulsa, y ya
  no vuelven. Para que una compuerta "aparezca" o "desaparezca", pon `from` o `to`
  dentro de un muro exterior (por ejemplo `x = ±9.5`). Varias compuertas pueden
  usar el mismo botón. `size` es opcional (`[1, 1]`).
- **walls**: `size` es opcional (`[1, 1]`).
- **hints**: indicaciones de controles dibujadas en el suelo (UI diegética): se ven
  por debajo de jugador, muros y botones, y se iluminan mientras se pulsa su tecla.
  `type` puede ser `move` (flechas/WASD, ~4 x 2.7), `split` (P/X, ~5.5 x 1.3),
  `switch` (O/Z, ~5.5 x 1.3) o `restart` (R, ~2.6 x 1.3); `pos` es el centro
  aproximado. El nivel 1 de la campaña las usa todas.

### Medidas de referencia

Tamaño del fragmento según las divisiones: 2 → 1.5 → 1.125 → 0.84 → 0.63
(máximo 5 fragmentos). Rendijas probadas:

| Ancho del hueco | Deja pasar          |
|-----------------|---------------------|
| 1.85            | tamaño 1.5 o menor  |
| 1.45            | tamaño 1.125 o menor|
| 1.1             | tamaño 0.84 o menor |

## Errores

Al arrancar, cada nivel se valida. Si un archivo tiene un error de sintaxis, un
campo mal escrito o una referencia a un botón que no existe, aparece en la consola
del navegador con el archivo, el campo y el motivo, y ese nivel se salta: el resto
del juego sigue funcionando. Las claves desconocidas (p. ej. `wals`) solo generan
un aviso.

## Selector de niveles y progreso

Desde el menú, **Levels** abre el selector (`Scenes/LevelSelect.js`): muestra
todos los packs del manifiesto en una rejilla (15 niveles por página; con varios
packs o páginas se cambia con Q/E o las flechas junto al nombre del pack), con
una barra de progreso del pack (un segmento por nivel). Todos los niveles se
pueden elegir; los completados aparecen en blanco con un check.

Durante un nivel, el botón **Menu** (esquina superior izquierda) o Escape vuelven
al menú (`Scenes/LevelHUD.js`).

Un nivel cuenta como completado al tocar su meta. El progreso se guarda en
`localStorage` (clave `fracta.progress`, por id `<pack>/<nombre>`), así que
renombrar un archivo de nivel hace que pierda su marca. Para borrarlo desde la
consola: `Progress.reset()`.
