import { ventanaActual } from "./ventana";

type AlOcultar = () => void;

const suscriptores = new Set<AlOcultar>();

export function alOcultarVentana(accion: AlOcultar): () => void {
  suscriptores.add(accion);
  return () => {
    suscriptores.delete(accion);
  };
}

export async function ocultarVentana(): Promise<void> {
  const activo = document.activeElement;
  if (activo instanceof HTMLElement) activo.blur();
  await ventanaActual.ocultar();
  suscriptores.forEach((accion) => accion());
}
