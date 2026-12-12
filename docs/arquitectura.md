# Arquitectura de Open With Code

## Principios rectores

1. **Backend exclusivo en Rust**: toda la persistencia atómica, descubrimiento de proyectos, lanzamiento de procesos externos y validación viven en `src-tauri/`. No existe servidor Node.js ni Express.
2. **Monolito Modular por Dominios + Capa de Aplicación Única**:
   - Cada dominio encapsula sus modelos, reglas de negocio y casos internos sin depender de la capa de transporte.
   - Una única capa de aplicación coordina los casos de uso, transacciones entre dominios y eventos.
3. **Principios SOLID**:
   - **S (Responsabilidad única)**: módulos pequeños enfocados en una tarea.
   - **O / L (Abierto-cerrado / Liskov)**: `Lanzador` unifica la lógica de editores y terminales sin duplicación.
   - **I / D (Segregación de interfaces / Inversión de dependencias)**: `puertos::RepositorioBloques`, `puertos::Sistema` y `puertos::Validar` desacoplan la lógica del sistema operativo y del disco.
4. **Límite estricto por archivo**: ningún archivo fuente (`.rs`, `.ts`, `.tsx`, `.css`) supera las **400 líneas**.

---

## Backend Rust (`src-tauri/src/`)

```text
src-tauri/src/
├── puertos/           # Traits SOLID: Validar, Bloque, Lectura, RepositorioBloques, Sistema
├── almacenamiento/    # Persistencia JSON atómica implementando RepositorioBloques
├── sistema/           # Adaptador Linux (procesos y rutas XDG) implementando Sistema
├── dominios/          # Dominios desacoplados con modelo + servicio por carpeta
│   ├── ajustes/
│   ├── biblioteca/
│   ├── busqueda/
│   ├── lanzadores/    # Trait Lanzador y ServicioLanzadores genérico (Editores y Terminales)
│   ├── proyectos/
│   ├── respaldo/
│   ├── temas/
│   └── validacion.rs
├── aplicacion/        # Capa de Aplicación Única (Aplicacion<R, S> y casos de uso)
├── comandos/          # Adaptadores delgados Tauri IPC -> Aplicacion
├── estado.rs          # Contenedor de dependencias inyectadas
├── eventos.rs         # Emisión de eventos de dominio a la ventana
└── lib.rs             # Arranque de Tauri y registro de comandos
```

---

## Frontend React + Tailwind CSS v4 (`src/`)

```text
src/
├── api/               # Clientes tipados y validación de esquemas sobre puenteTauri
├── aplicacion/        # Capa de Aplicación Única frontend
│   ├── AplicacionContexto.tsx  # Estado global: vista (lanzador 800x600 / gestor maximizado), ajustes, foco, toast
│   ├── puenteTauri.ts          # Detección Tauri IPC vs fallback de navegador
│   ├── simulacionDatos.ts      # Datos iniciales y persistencia local para vista previa web
│   ├── simulacionNavegador.ts  # Despacho de comandos simulados sin backend Node.js
│   └── tema.ts                 # Aplicación de tokens dark/light/sistema/personalizado
├── ui/                # Primitivas compartidas JetBrains Islands (AppLogo, IslaPanel, IslaCabecera, TopBar, ModalBase, EstadoEtiqueta, ToastNotificacion)
├── dominios/          # Vistas y hooks separados por dominio
│   ├── lanzador/      # Ventana compacta (800x600) con debounce de búsqueda, editor por defecto, terminal y explorador
│   ├── gestor/        # Carga diferida (React.lazy) en ventana maximizada con sidebar Biblioteca y toggles directos de proyecto
│   ├── biblioteca/    # Carpetas raíz y metadatos de proyectos
│   ├── lanzadores/    # Editores y terminales con FormularioLanzador y ListaLanzadores compartidos
│   ├── ajustes/       # Idioma, selector visual de tema, switches y acción Enter
│   ├── temas/         # Importación y gestión de temas JSON
│   └── respaldo/      # Métricas, exportación/importación JSON v1 y modal de restablecimiento
├── i18n/              # Internacionalización ES / EN
├── fuentes/           # JetBrains Mono variable
└── index.css          # Tailwind v4 + tokens JetBrains Islands Dark/Light
```

---

## Sistema de diseño: JetBrains Islands

- **Regla 60-30-10**: marco exterior (`--bg: #2b2d30` oscuro / `#f7f8fa` claro), islas de trabajo (`--surface-island: #1e1f22` / `#ffffff`) y acento cobalto único (`--accent: #548af7` / `--accent-strong: #3574f0`).
- **Geometría sin píldoras**: `rounded-[var(--radius-sm)]` (`6px`), `rounded-[var(--radius-md)]` (`8px`), `rounded-[var(--radius-lg)]` (`12px`) e islas `14px`. El radio `9999px` se restringe únicamente a la barra de desplazamiento.
- **Tipografía**: `Plus Jakarta Sans` para interfaz y `JetBrains Mono` con `.dm-tabular` (`tabular-nums`) para rutas, comandos y métricas.
- **Dos ventanas**: el Lanzador (`800×600` centrado) prioriza velocidad de teclado mostrando únicamente el editor por defecto, terminal y explorador; el Gestor maximiza la ventana con barra lateral de Biblioteca y panel de contenido principal.
