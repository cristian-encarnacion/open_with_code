import { idiomaActual } from "../i18n/idioma";
import { traducirError } from "../i18n/errores";
import type { Idioma } from "./tipos";

export interface ErrorApp {
  codigo: string;
  mensaje: string;
}

export function esErrorApp(dato: unknown): dato is ErrorApp {
  if (typeof dato !== "object" || dato === null) return false;
  const candidato = dato as Record<string, unknown>;
  return typeof candidato.codigo === "string" && typeof candidato.mensaje === "string";
}

export function textoError(error: unknown, idioma: Idioma = idiomaActual()): string {
  if (!esErrorApp(error)) {
    return idioma === "es" ? "Ocurrió un error inesperado" : "An unexpected error occurred";
  }
  if (idioma === "es") return error.mensaje;
  return traducirError(error.mensaje);
}
