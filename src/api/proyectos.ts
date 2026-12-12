import { invocarComando } from "../aplicacion/puenteTauri";
import { esProyecto, validar } from "./esquemas";
import type { Proyecto } from "./tipos";

export async function buscarProyectos(
  consulta: string,
  raiz?: string,
): Promise<Proyecto[]> {
  const dato = await invocarComando<unknown>("buscar_proyectos", {
    consulta,
    raiz: raiz ?? null,
  });
  return validar(
    dato,
    (valor): valor is Proyecto[] => Array.isArray(valor) && valor.every(esProyecto),
    "proyectos",
  );
}

export async function abrirProyecto(ruta: string): Promise<void> {
  await invocarComando("abrir_proyecto", { ruta });
}

export async function abrirExplorador(ruta: string): Promise<void> {
  await invocarComando("abrir_explorador", { ruta });
}
