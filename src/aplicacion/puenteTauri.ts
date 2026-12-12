import { invoke } from "@tauri-apps/api/core";
import { listen, type UnlistenFn } from "@tauri-apps/api/event";
import { getCurrentWindow, LogicalSize } from "@tauri-apps/api/window";
import { ejecutarSimulado, suscribirEventoSimulado } from "./simulacionNavegador";

export function esEntornoTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

if (typeof document !== "undefined") {
  document.documentElement.classList.toggle("dm-tauri", esEntornoTauri());
}

export async function invocarComando<T>(
  comando: string,
  args?: Record<string, unknown>,
): Promise<T> {
  if (esEntornoTauri()) {
    return invoke<T>(comando, args);
  }
  return (await ejecutarSimulado(comando, args)) as T;
}

export async function suscribirEvento<T>(
  nombre: string,
  alRecibir: (dato: T) => void,
): Promise<UnlistenFn> {
  if (esEntornoTauri()) {
    return listen<T>(nombre, (evento) => alRecibir(evento.payload));
  }
  return suscribirEventoSimulado(nombre, () => alRecibir(undefined as T));
}

export interface PuenteVentana {
  minimizar: () => Promise<void>;
  maximizar: () => Promise<void>;
  alternarMaximizar: () => Promise<void>;
  ocultar: () => Promise<void>;
  redimensionarYCentrar: (ancho: number, alto: number) => Promise<void>;
  estaEnfocada: () => Promise<boolean>;
  alCambiarFoco: (cb: (enfocada: boolean) => void) => Promise<UnlistenFn>;
  alMover: (cb: () => void) => Promise<UnlistenFn>;
  alRedimensionar: (cb: () => void) => Promise<UnlistenFn>;
}

const noOp = async (): Promise<void> => {};

export function obtenerVentana(): PuenteVentana {
  if (!esEntornoTauri()) {
    return {
      minimizar: noOp,
      maximizar: noOp,
      alternarMaximizar: noOp,
      ocultar: noOp,
      redimensionarYCentrar: noOp,
      estaEnfocada: async () => (typeof document !== "undefined" ? document.hasFocus() : true),
      alCambiarFoco: async (cb) => {
        const onFocus = () => cb(true);
        const onBlur = () => cb(false);
        window.addEventListener("focus", onFocus);
        window.addEventListener("blur", onBlur);
        return () => {
          window.removeEventListener("focus", onFocus);
          window.removeEventListener("blur", onBlur);
        };
      },
      alMover: async () => () => {},
      alRedimensionar: async (cb) => {
        window.addEventListener("resize", cb);
        return () => window.removeEventListener("resize", cb);
      },
    };
  }

  const ventana = getCurrentWindow();
  return {
    minimizar: () => ventana.minimize(),
    maximizar: async () => {
      if (!(await ventana.isMaximized())) {
        await ventana.maximize();
      }
    },
    alternarMaximizar: () => ventana.toggleMaximize(),
    ocultar: () => ventana.hide(),
    redimensionarYCentrar: async (ancho: number, alto: number) => {
      if (await ventana.isMaximized()) {
        await ventana.unmaximize();
      }
      await ventana.setSize(new LogicalSize(ancho, alto));
      await ventana.center();
    },
    estaEnfocada: () => ventana.isFocused(),
    alCambiarFoco: (cb) => ventana.onFocusChanged(({ payload }) => cb(payload)),
    alMover: (cb) => ventana.onMoved(() => cb()),
    alRedimensionar: (cb) => ventana.onResized(() => cb()),
  };
}
