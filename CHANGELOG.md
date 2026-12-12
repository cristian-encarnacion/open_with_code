# Changelog

Novedades de Open With Code. El formato sigue Keep a Changelog y el versionado SemVer.

## [0.2.0] - 2026-12-12

### Cambiado

- Refactorización completa del backend Rust a un **Monolito Modular por Dominios + Capa de Aplicación Única** aplicando principios **SOLID** (`puertos/`, `dominios/`, `aplicacion/`) y límite estricto de 400 líneas por archivo.
- Refactorización del frontend por dominios con capa única de aplicación (`AplicacionContexto`) y puente Tauri/navegador sin backend Node.js.
- Migración visual al sistema de diseño **JetBrains Islands Dark / Light** con **Tailwind CSS v4**, iconos **Lucide**, tipografía **Plus Jakarta Sans** + **JetBrains Mono**, lanzador compacto (`800×600`) con editor por defecto y gestor maximizado.
- Actualización de documentación (`README.md` y `docs/arquitectura.md`) y reemplazo de confirmaciones en línea por modal accesible (`ModalBase`).

## [0.1.1] - 2026-11-21

### Agregado

- Lanzador que busca proyectos dentro de las carpetas raíz y los abre con el editor o el terminal elegidos.
- Gestor de carpetas raíz, proyectos, editores, terminales, ajustes, temas y respaldos.
- Temas importados desde JSON e importación y exportación del estado en JSON.
- Paquetes para Linux en formato deb, rpm y AppImage.

### Corregido

- La acción «files» oculta la ventana del lanzador después de abrir el explorador, igual que las acciones de editor y terminal.
