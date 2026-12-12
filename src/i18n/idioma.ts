import type { Idioma } from "../api/tipos";

let vigente: Idioma = "es";

export function idiomaActual(): Idioma {
  return vigente;
}

export function fijarIdioma(idioma: Idioma): void {
  vigente = idioma;
}
