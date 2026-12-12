import type { Ajustes, Biblioteca, Proyecto, Temas } from "../api/tipos";

const CLAVE_ESTADO = "owc_preview_estado_v1";

export interface EstadoSimulado {
  biblioteca: Biblioteca;
  ajustes: Ajustes;
  temas: Temas;
  proyectosPorRaiz: Record<string, string[]>;
}

export function estadoInicial(): EstadoSimulado {
  return {
    biblioteca: {
      raices: [{ ruta: "/home/dev/proyectos" }, { ruta: "/home/dev/open-source" }],
      proyectos: {
        "/home/dev/proyectos/open_with_code": {
          nombre: null,
          etiquetas: [],
          categoria: null,
          favorito: true,
          editor: null,
          oculto: false,
        },
        "/home/dev/open-source/jetbrains-tokens": {
          nombre: null,
          etiquetas: [],
          categoria: null,
          favorito: true,
          editor: null,
          oculto: false,
        },
      },
      editores: [
        {
          id: "code",
          nombre: "Visual Studio Code",
          comando: "code",
          plantilla: ["--new-window", "{path}"],
        },
        {
          id: "zed",
          nombre: "Zed",
          comando: "zed",
          plantilla: ["{path}"],
        },
        {
          id: "rustrover",
          nombre: "RustRover",
          comando: "rustrover",
          plantilla: ["{path}"],
        },
      ],
      terminales: [
        {
          id: "gnome-terminal",
          nombre: "GNOME Terminal",
          comando: "gnome-terminal",
          plantilla: ["--working-directory", "{path}"],
        },
        {
          id: "kitty",
          nombre: "Kitty",
          comando: "kitty",
          plantilla: ["--directory", "{path}"],
        },
      ],
      recientes: [
        "/home/dev/proyectos/open_with_code",
        "/home/dev/proyectos/api-gateway",
      ],
    },
    ajustes: {
      tema: "oscuro",
      tema_personalizado: null,
      ocultar_al_perder_foco: false,
      animaciones: true,
      configuracion_inicial: true,
      idioma: "es",
      editor: "code",
      terminal: "gnome-terminal",
      accion_enter: "editor",
    },
    temas: {
      personalizados: {
        cobalt_nord: {
          nombre: "Cobalt Nord",
          tokens: {
            "--bg": "#1a1f29",
            "--surface-island": "#141821",
            "--surface": "#1e2431",
            "--fg": "#e2e8f0",
            "--accent-strong": "#3b82f6",
          },
        },
      },
    },
    proyectosPorRaiz: {
      "/home/dev/proyectos": ["open_with_code", "api-gateway", "cli-migrador"],
      "/home/dev/open-source": ["jetbrains-tokens", "tauri-utils"],
    },
  };
}

export function leerEstado(): EstadoSimulado {
  try {
    const bruto = localStorage.getItem(CLAVE_ESTADO);
    if (bruto) return JSON.parse(bruto) as EstadoSimulado;
  } catch {
    // Si localStorage falla o está corrupto, regenera estado inicial.
  }
  const inicial = estadoInicial();
  guardarEstado(inicial);
  return inicial;
}

export function guardarEstado(estado: EstadoSimulado): void {
  try {
    localStorage.setItem(CLAVE_ESTADO, JSON.stringify(estado));
  } catch {
    // Ignorar límites de cuota en modos restringidos.
  }
}

export function errorApp(codigo: string, mensaje: string): never {
  throw { codigo, mensaje };
}

export function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function listarProyectosEstado(
  estado: EstadoSimulado,
  incluirOcultos: boolean,
): Proyecto[] {
  const resultado: Proyecto[] = [];
  for (const raiz of estado.biblioteca.raices) {
    const carpetas = estado.proyectosPorRaiz[raiz.ruta] ?? ["app-principal", "servicio-rust"];
    for (const carpeta of carpetas) {
      const ruta = `${raiz.ruta}/${carpeta}`;
      const metadatos = estado.biblioteca.proyectos[ruta] ?? {
        nombre: null,
        etiquetas: [],
        categoria: null,
        favorito: false,
        editor: null,
        oculto: false,
      };
      if (!incluirOcultos && metadatos.oculto) continue;
      resultado.push({
        ruta,
        nombre: carpeta,
        raiz: raiz.ruta,
        metadatos,
      });
    }
  }
  return resultado.sort((a, b) => a.nombre.localeCompare(b.nombre));
}

export function seleccionarArchivoJson(): Promise<string | null> {
  return new Promise((resolve) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json,application/json";
    input.onchange = async () => {
      const archivo = input.files?.[0];
      resolve(archivo ? await archivo.text() : null);
    };
    input.oncancel = () => resolve(null);
    input.click();
  });
}

export function descargarJson(nombre: string, contenido: string): void {
  const blob = new Blob([contenido], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement("a");
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(url);
}
