# Open With Code

Aplicación de escritorio para Linux que lanza proyectos de desarrollo con el editor y el terminal elegidos. Mantiene el modelo de dos tamaños de ventana: el lanzador compacto (`800×600`, centrado) y el gestor (que maximiza la ventana al abrirse), construido sobre el sistema de diseño **JetBrains Islands Dark / Light** con **Tailwind CSS v4**, **Lucide** y tipografía **Plus Jakarta Sans** + **JetBrains Mono**.

## Arquitectura

El proyecto sigue un **Monolito Modular por Dominios + Capa de Aplicación Única**, bajo principios **SOLID** y un límite estricto de **400 líneas por archivo**:

- **Backend exclusivo en Rust (`src-tauri/src/`)**: sin servidor Node.js. Los puertos (`puertos/`) definen los contratos de almacenamiento, sistema y validación; cada dominio (`dominios/`) encapsula su modelo y servicio; y la capa única (`aplicacion/`) coordina todos los casos de uso para los comandos Tauri (`comandos/`).
- **Frontend modular (`src/`)**: la capa única (`aplicacion/AplicacionContexto.tsx` y `aplicacion/puenteTauri.ts`) conecta la interfaz con Tauri IPC (o con la simulación local en navegador cuando se ejecuta solo la vista web), mientras los dominios (`dominios/`) consumen primitivas compartidas (`ui/`).

Consulta la guía completa en [docs/arquitectura.md](docs/arquitectura.md) y el informe inicial de riesgos en [docs/spikes/00-riesgos.md](docs/spikes/00-riesgos.md).

## Temas

La sección «Themes» del gestor importa temas desde un JSON con `id`, `nombre` y `tokens` de color (por ejemplo `--bg`, `--surface-island`, `--fg`, `--accent-strong`). En Ajustes aparecen cuatro opciones: sistema, claro (`Islands Light`), oscuro (`Islands Dark`) y el tema instalado. Los temas importados también se incluyen en el respaldo JSON.

## Requisitos

- Linux con WebKitGTK 2 y GTK 3.
- Rust 1.90 o superior.
- Node.js 22+ y npm.
- Herramientas de compilación de Tauri 2 (`npx tauri info` muestra qué falta).

## Desarrollo

```bash
npm install
npm run tauri dev
```

Para ejecutar únicamente la vista web en modo desarrollo (puerto `3000`) o comprobar tipos y compilación:

```bash
npm run dev
npm run lint
npm run build
```

Para ejecutar las pruebas de Rust:

```bash
cargo test --manifest-path src-tauri/Cargo.toml
```

## Arranque automático

El inicio automático se configura en el escritorio, no en la app. Para que la ventana no se vea al iniciar la sesión, añade `--oculto` al comando del archivo `.desktop` de autostart:

```ini
Exec=open-with-code --oculto
```

La aplicación queda esperando en segundo plano. Al ejecutarla de nuevo desde el menú o un atajo del escritorio, la ventana se muestra y recupera el foco. Sin el argumento, se muestra al abrirla como siempre.

## Empaquetado

Para generar los paquetes Linux (`.deb`, `.rpm` y `.AppImage`):

```bash
npm run tauri build -- --bundles deb,rpm,appimage
```

Los archivos quedan en `src-tauri/target/release/bundle/`. La versión del paquete sale de `src-tauri/Cargo.toml`. El flujo de [CI](.github/workflows/ci.yml) ejecuta las comprobaciones en cada pull request y genera los mismos paquetes en Linux.

## Licencia

Copyright (c) 2026 Cristian Encarnación. Distribuido bajo la licencia MIT. Ver [LICENSE](LICENSE).
