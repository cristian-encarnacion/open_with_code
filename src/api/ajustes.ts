import { invocarComando } from "../aplicacion/puenteTauri";
import { esAjustes, validar } from "./esquemas";
import type { Ajustes, CambiosAjustes } from "./tipos";

export async function leerAjustes(): Promise<Ajustes> {
  const dato = await invocarComando<unknown>("leer_ajustes");
  return validar(dato, esAjustes, "los ajustes");
}

export async function actualizarAjustes(cambios: CambiosAjustes): Promise<Ajustes> {
  const dato = await invocarComando<unknown>("actualizar_ajustes", { cambios });
  return validar(dato, esAjustes, "los ajustes");
}
