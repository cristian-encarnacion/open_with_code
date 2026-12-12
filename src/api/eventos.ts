import type { UnlistenFn } from "@tauri-apps/api/event";
import eventos from "../../eventos.json";
import { suscribirEvento } from "../aplicacion/puenteTauri";

export type ClaveEvento = keyof typeof eventos;

export function nombreEvento(clave: ClaveEvento): string {
  return eventos[clave];
}

export async function escuchar<T>(
  clave: ClaveEvento,
  alRecibir: (dato: T) => void,
): Promise<UnlistenFn> {
  return suscribirEvento<T>(nombreEvento(clave), alRecibir);
}

export function escucharCambiosBiblioteca(alRecibir: () => void): Promise<UnlistenFn> {
  return escuchar("biblioteca_cambiada", alRecibir);
}

export function escucharCambiosAjustes(alRecibir: () => void): Promise<UnlistenFn> {
  return escuchar("ajustes_cambiados", alRecibir);
}

export function escucharCambiosTemas(alRecibir: () => void): Promise<UnlistenFn> {
  return escuchar("temas_cambiados", alRecibir);
}
