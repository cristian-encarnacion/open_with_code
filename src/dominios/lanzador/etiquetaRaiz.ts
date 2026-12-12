/** Muestra solo las dos carpetas más cercanas al proyecto. */
export function etiquetaRaiz(ruta: string): string {
  const partes = ruta.split(/[\\/]+/).filter(Boolean);
  if (partes.length <= 2) return ruta;
  return `…/${partes.slice(-2).join("/")}`;
}
