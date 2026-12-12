# Spike 0: riesgo de ventana, instancia y argumentos

Prueba descartable del 2026-11-17 sobre la sesión Wayland disponible (`XDG_SESSION_TYPE=wayland`, WebKitGTK 2.54.2 y GTK 3.24.52).

## Ventana sin bordes y siempre encima

- GTK 3 aceptó `decorated=False` y `keep_above=True` y abrió la ventana sin error en la sesión actual.
- No se comprobó visualmente que el compositor respete `keep_above`: no hay herramienta de captura de Wayland en este entorno.
- Reducción: Tauri 2 usa las mismas opciones de GTK. Si el compositor ignora `always_on_top`, la app sigue siendo usable; se documenta como limitación del escritorio y no se añade captura de pantalla ni un protocolo propio.

## Instancia única

- El plugin `tauri-plugin-single-instance` (v2) usa DBus en Linux: publica `org.<id>.SingleInstance`. Hay bus de sesión disponible.
- Debe registrarse antes que cualquier otro plugin. El callback recibe `app`, `args` y `cwd`; se usa para enfocar `lanzador` con `set_focus`.
- No aplica a snap ni flatpak sin permisos DBus explícitos; el alcance son `.deb`, `.rpm` y `.AppImage`, así que no hay reducción.

## Argumentos en lista

- Programa Rust mínimo con `std::process::Command` y una ruta con espacios, acentos y comillas dobles: los argumentos llegan enteros y sin interpretar la comilla.
- No se usa `sh -c` en ningún caso. Las plantillas de editor y terminal guardan la lista de argumentos.

## Conclusiones

Se puede seguir con el esqueleto. Queda pendiente verificar en una sesión con captura de pantalla que `always_on_top` se ve respetado por el compositor del usuario.
