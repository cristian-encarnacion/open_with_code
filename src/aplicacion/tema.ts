import type { Ajustes } from "../api/tipos";

let variablesAplicadas: string[] = [];

function limpiarVariables(raiz: HTMLElement): void {
  for (const nombre of variablesAplicadas) {
    raiz.style.removeProperty(nombre);
  }
  variablesAplicadas = [];
}

function esSistemaClaro(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: light)").matches
  );
}

/** Aplica el tema JetBrains Islands (Dark/Light) y tokens personalizados si existen. */
export function aplicarTema(
  ajustes: Ajustes,
  tokens: Record<string, string> = {},
): void {
  const raiz = document.documentElement;
  limpiarVariables(raiz);

  const usarClaro =
    ajustes.tema === "claro" || (ajustes.tema === "sistema" && esSistemaClaro());
  raiz.classList.toggle("light", usarClaro);

  if (ajustes.tema === "personalizado") {
    const normalizados: Record<string, string> = { ...tokens };
    if (normalizados["--accent-solid"] && !normalizados["--accent-strong"]) {
      normalizados["--accent-strong"] = normalizados["--accent-solid"];
    }
    if (normalizados["--surface"] && !normalizados["--surface-island"]) {
      normalizados["--surface-island"] = normalizados["--surface"];
    }
    for (const [nombre, valor] of Object.entries(normalizados)) {
      raiz.style.setProperty(nombre, valor);
      variablesAplicadas.push(nombre);
    }
  }

  document.body.classList.toggle("no-motion", !ajustes.animaciones);
}
