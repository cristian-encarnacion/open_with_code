import { invocarComando } from "../aplicacion/puenteTauri";
import { esPreferenciasEditor, validar } from "./esquemas";
import type { DatosEditor, PreferenciasEditor } from "./tipos";

async function pedir(
  comando: string,
  argumentos: Record<string, unknown> = {},
): Promise<PreferenciasEditor> {
  const dato = await invocarComando<unknown>(comando, argumentos);
  return validar(dato, esPreferenciasEditor, "los editores");
}

export function listarEditores(): Promise<PreferenciasEditor> {
  return pedir("listar_editores");
}

export function anadirEditor(datos: DatosEditor): Promise<PreferenciasEditor> {
  return pedir("anadir_editor", { ...datos });
}

export function actualizarEditor(datos: DatosEditor): Promise<PreferenciasEditor> {
  return pedir("actualizar_editor", { ...datos });
}

export function quitarEditor(id: string): Promise<PreferenciasEditor> {
  return pedir("quitar_editor", { id });
}

export function elegirEditor(id: string): Promise<PreferenciasEditor> {
  return pedir("elegir_editor", { id });
}
