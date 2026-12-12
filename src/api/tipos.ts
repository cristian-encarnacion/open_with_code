export interface Metadatos {
  nombre: string | null;
  etiquetas: string[];
  categoria: string | null;
  favorito: boolean;
  editor: string | null;
  oculto: boolean;
}

export interface Raiz {
  ruta: string;
}

export interface Proyecto {
  ruta: string;
  nombre: string;
  raiz: string;
  metadatos: Metadatos;
}

export interface Editor {
  id: string;
  nombre: string;
  comando: string;
  plantilla: string[];
}

export interface Terminal {
  id: string;
  nombre: string;
  comando: string;
  plantilla: string[];
}

export interface Biblioteca {
  raices: Raiz[];
  proyectos: Record<string, Metadatos>;
  editores: Editor[];
  terminales: Terminal[];
  recientes: string[];
}

export interface PreferenciasEditor {
  editores: Editor[];
  preferido: string;
}

export interface DatosEditor {
  id: string;
  nombre: string;
  comando: string;
  plantilla: string[];
}

export interface PreferenciasTerminal {
  terminales: Terminal[];
  preferido: string;
}

export interface DatosTerminal {
  id: string;
  nombre: string;
  comando: string;
  plantilla: string[];
}

export type Idioma = "es" | "en";

export type TemaPreferencia = "sistema" | "claro" | "oscuro" | "personalizado";

export type AccionEnter = "editor" | "terminal" | "explorador";

export interface TemaPersonalizado {
  nombre: string;
  tokens: Record<string, string>;
}

export interface Temas {
  personalizados: Record<string, TemaPersonalizado>;
}

export interface Ajustes {
  tema: TemaPreferencia;
  tema_personalizado: string | null;
  ocultar_al_perder_foco: boolean;
  animaciones: boolean;
  configuracion_inicial: boolean;
  idioma: Idioma;
  editor: string;
  terminal: string;
  accion_enter: AccionEnter;
}

export interface CambiosAjustes {
  tema?: TemaPreferencia;
  tema_personalizado?: string | null;
  ocultar_al_perder_foco?: boolean;
  animaciones?: boolean;
  configuracion_inicial?: boolean;
  idioma?: Idioma;
  accion_enter?: AccionEnter;
}
