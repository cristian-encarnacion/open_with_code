import type {
  AccionEnter,
  Ajustes,
  Biblioteca,
  Editor,
  Idioma,
  Metadatos,
  PreferenciasEditor,
  PreferenciasTerminal,
  Proyecto,
  Raiz,
  Terminal,
  TemaPersonalizado,
  TemaPreferencia,
  Temas,
} from "./tipos";

type Esquema<T> = (dato: unknown) => dato is T;

function esRegistro(dato: unknown): dato is Record<string, unknown> {
  return typeof dato === "object" && dato !== null && !Array.isArray(dato);
}

function esArreglo<T>(dato: unknown, es: Esquema<T>): dato is T[] {
  return Array.isArray(dato) && dato.every(es);
}

function esOpcional(dato: unknown, es: Esquema<string>): dato is string | null {
  return dato === null || es(dato);
}

export function esMetadatos(dato: unknown): dato is Metadatos {
  if (!esRegistro(dato)) return false;
  return (
    esOpcional(dato.nombre, esTexto) &&
    esArreglo(dato.etiquetas, esTexto) &&
    esOpcional(dato.categoria, esTexto) &&
    typeof dato.favorito === "boolean" &&
    esOpcional(dato.editor, esTexto) &&
    typeof dato.oculto === "boolean"
  );
}

function esTexto(dato: unknown): dato is string {
  return typeof dato === "string";
}

export function esRaiz(dato: unknown): dato is Raiz {
  return esRegistro(dato) && esTexto(dato.ruta);
}

export function esProyecto(dato: unknown): dato is Proyecto {
  return (
    esRegistro(dato) &&
    esTexto(dato.ruta) &&
    esTexto(dato.nombre) &&
    esTexto(dato.raiz) &&
    esMetadatos(dato.metadatos)
  );
}

export function esEditor(dato: unknown): dato is Editor {
  return (
    esRegistro(dato) &&
    esTexto(dato.id) &&
    esTexto(dato.nombre) &&
    esTexto(dato.comando) &&
    esArreglo(dato.plantilla, esTexto)
  );
}

export function esTerminal(dato: unknown): dato is Terminal {
  return (
    esRegistro(dato) &&
    esTexto(dato.id) &&
    esTexto(dato.nombre) &&
    esTexto(dato.comando) &&
    esArreglo(dato.plantilla, esTexto)
  );
}

export function esBiblioteca(dato: unknown): dato is Biblioteca {
  if (!esRegistro(dato)) return false;
  if (!esArreglo(dato.raices, esRaiz)) return false;
  if (!esArreglo(dato.editores, esEditor)) return false;
  if (!esArreglo(dato.terminales, esTerminal)) return false;
  if (!esArreglo(dato.recientes, esTexto)) return false;
  if (!esRegistro(dato.proyectos)) return false;
  return Object.values(dato.proyectos).every(esMetadatos);
}

export function esPreferenciasEditor(dato: unknown): dato is PreferenciasEditor {
  return (
    esRegistro(dato) &&
    esArreglo(dato.editores, esEditor) &&
    esTexto(dato.preferido)
  );
}

export function esPreferenciasTerminal(dato: unknown): dato is PreferenciasTerminal {
  return (
    esRegistro(dato) &&
    esArreglo(dato.terminales, esTerminal) &&
    esTexto(dato.preferido)
  );
}

function esIdioma(dato: unknown): dato is Idioma {
  return dato === "es" || dato === "en";
}

function esTemaPreferencia(dato: unknown): dato is TemaPreferencia {
  return (
    dato === "sistema" || dato === "claro" || dato === "oscuro" || dato === "personalizado"
  );
}

function esAccionEnter(dato: unknown): dato is AccionEnter {
  return dato === "editor" || dato === "terminal" || dato === "explorador";
}

export function esTemaPersonalizado(dato: unknown): dato is TemaPersonalizado {
  if (!esRegistro(dato)) return false;
  if (!esTexto(dato.nombre) || !esRegistro(dato.tokens)) return false;
  return Object.values(dato.tokens).every(esTexto);
}

export function esTemas(dato: unknown): dato is Temas {
  if (!esRegistro(dato) || !esRegistro(dato.personalizados)) return false;
  return Object.values(dato.personalizados).every(esTemaPersonalizado);
}

export function esAjustes(dato: unknown): dato is Ajustes {
  return (
    esRegistro(dato) &&
    esTemaPreferencia(dato.tema) &&
    esOpcional(dato.tema_personalizado, esTexto) &&
    typeof dato.ocultar_al_perder_foco === "boolean" &&
    typeof dato.animaciones === "boolean" &&
    typeof dato.configuracion_inicial === "boolean" &&
    esIdioma(dato.idioma) &&
    esTexto(dato.editor) &&
    esTexto(dato.terminal) &&
    esAccionEnter(dato.accion_enter)
  );
}

export function validar<T>(dato: unknown, es: Esquema<T>, nombre: string): T {
  if (!es(dato)) throw new Error(`El backend devolvió ${nombre} inesperados`);
  return dato;
}
