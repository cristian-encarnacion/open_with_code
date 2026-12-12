import { invocarComando } from "../aplicacion/puenteTauri";

export async function exportarDatos(): Promise<boolean> {
  return invocarComando<boolean>("exportar_datos");
}

export async function importarDatos(): Promise<boolean> {
  return invocarComando<boolean>("importar_datos");
}

export async function restablecerDatos(): Promise<void> {
  await invocarComando("restablecer_datos");
}
