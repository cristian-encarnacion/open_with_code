import type { Idioma } from "../../api/tipos";
import { EN } from "./en";
import { ES } from "./es";

export type { Clave } from "./claves";

import type { Clave } from "./claves";

const TEXTOS: Record<Idioma, Record<Clave, string>> = { es: ES, en: EN };

export function texto(
  idioma: Idioma,
  clave: Clave,
  valores?: Record<string, string | number>,
): string {
  const plantilla = TEXTOS[idioma][clave];
  if (!valores) return plantilla;
  return plantilla.replace(/\{(\w+)\}/g, (_, nombre: string) => String(valores[nombre] ?? ""));
}
