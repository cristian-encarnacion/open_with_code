import { obtenerVentana } from "../aplicacion/puenteTauri";

export const ventanaActual = obtenerVentana();

export interface TamanoVentana {
  ancho: number;
  alto: number;
}

/** Redimensiona y centra la ventana en el monitor donde está. */
export async function centrarVentana(tamano: TamanoVentana): Promise<void> {
  await ventanaActual.redimensionarYCentrar(tamano.ancho, tamano.alto);
}

/** Extiende la ventana usando el estado maximizado nativo. */
export async function maximizarVentana(): Promise<void> {
  await ventanaActual.maximizar();
}
