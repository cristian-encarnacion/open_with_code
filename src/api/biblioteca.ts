import { invocarComando } from "../aplicacion/puenteTauri";
import { esBiblioteca, esProyecto, esRaiz, validar } from "./esquemas";
import type { Metadatos, Proyecto, Raiz } from "./tipos";

export async function listarRaices(): Promise<Raiz[]> {
  const dato = await invocarComando<unknown>("listar_raices");
  return validar(
    dato,
    (valor): valor is Raiz[] => Array.isArray(valor) && valor.every(esRaiz),
    "raíces",
  );
}

export async function listarProyectosGestor(): Promise<Proyecto[]> {
  const dato = await invocarComando<unknown>("listar_todos_proyectos");
  return validar(
    dato,
    (valor): valor is Proyecto[] => Array.isArray(valor) && valor.every(esProyecto),
    "proyectos",
  );
}

export async function actualizarMetadatos(
  ruta: string,
  metadatos: Metadatos,
): Promise<Proyecto> {
  const dato = await invocarComando<unknown>("actualizar_metadatos", { ruta, metadatos });
  return validar(dato, esProyecto, "el proyecto");
}

export async function anadirRaiz(): Promise<boolean> {
  const dato = await invocarComando<unknown>("anadir_raiz");
  if (dato === null) return false;
  validar(dato, esBiblioteca, "la biblioteca");
  return true;
}

export async function quitarRaiz(ruta: string): Promise<void> {
  const dato = await invocarComando<unknown>("quitar_raiz", { ruta });
  validar(dato, esBiblioteca, "la biblioteca");
}
