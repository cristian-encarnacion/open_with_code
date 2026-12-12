import { invocarComando } from "../aplicacion/puenteTauri";
import { esTemas, validar } from "./esquemas";
import type { Temas } from "./tipos";

export async function listarTemas(): Promise<Temas> {
  const dato = await invocarComando<unknown>("listar_temas");
  return validar(dato, esTemas, "los temas");
}

export async function importarTema(): Promise<boolean> {
  return invocarComando<boolean>("importar_tema");
}

export async function quitarTema(id: string): Promise<Temas> {
  const dato = await invocarComando<unknown>("quitar_tema", { id });
  return validar(dato, esTemas, "los temas");
}
