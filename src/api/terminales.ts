import { invocarComando } from "../aplicacion/puenteTauri";
import { esPreferenciasTerminal, validar } from "./esquemas";
import type { DatosTerminal, PreferenciasTerminal } from "./tipos";

async function pedir(
  comando: string,
  argumentos: Record<string, unknown> = {},
): Promise<PreferenciasTerminal> {
  const dato = await invocarComando<unknown>(comando, argumentos);
  return validar(dato, esPreferenciasTerminal, "los terminales");
}

export function listarTerminales(): Promise<PreferenciasTerminal> {
  return pedir("listar_terminales");
}

export function anadirTerminal(datos: DatosTerminal): Promise<PreferenciasTerminal> {
  return pedir("anadir_terminal", { ...datos });
}

export function actualizarTerminal(datos: DatosTerminal): Promise<PreferenciasTerminal> {
  return pedir("actualizar_terminal", { ...datos });
}

export function quitarTerminal(id: string): Promise<PreferenciasTerminal> {
  return pedir("quitar_terminal", { id });
}

export function elegirTerminal(id: string): Promise<PreferenciasTerminal> {
  return pedir("elegir_terminal", { id });
}

export async function abrirTerminal(ruta: string): Promise<void> {
  await invocarComando("abrir_terminal", { ruta });
}
