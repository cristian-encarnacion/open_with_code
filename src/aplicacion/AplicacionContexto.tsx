import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { actualizarAjustes, leerAjustes } from "../api/ajustes";
import { textoError } from "../api/errores";
import { escucharCambiosAjustes, escucharCambiosTemas } from "../api/eventos";
import { listarTemas } from "../api/temas";
import type { Ajustes, CambiosAjustes } from "../api/tipos";
import {
  centrarVentana,
  maximizarVentana,
  ventanaActual,
  type TamanoVentana,
} from "../api/ventana";
import type { NotificacionToast } from "../ui/ToastNotificacion";
import { aplicarTema } from "./tema";

export type Vista = "principal" | "gestor";

const TAMANO_PRINCIPAL: TamanoVentana = { ancho: 800, alto: 600 };

interface ContextoAplicacion {
  vista: Vista;
  cambiarVista: (nueva: Vista) => Promise<void>;
  ajustes: Ajustes | null;
  avisoAjustes: string;
  ocupadoAjustes: boolean;
  cambiarAjustes: (cambios: CambiosAjustes) => Promise<boolean>;
  enfocada: boolean;
  toast: NotificacionToast | null;
  notificar: (tipo: NotificacionToast["tipo"], mensaje: string) => void;
  cerrarToast: () => void;
}

const AplicacionContext = createContext<ContextoAplicacion | null>(null);

async function tokensDelTema(ajustes: Ajustes): Promise<Record<string, string>> {
  if (ajustes.tema !== "personalizado" || !ajustes.tema_personalizado) return {};
  const temas = await listarTemas();
  return temas.personalizados[ajustes.tema_personalizado]?.tokens ?? {};
}

export function ProveedorAplicacion({ children }: { children: ReactNode }) {
  const [vista, setVista] = useState<Vista>("principal");
  const [ajustes, setAjustes] = useState<Ajustes | null>(null);
  const [avisoAjustes, setAvisoAjustes] = useState("");
  const [ocupadoAjustes, setOcupadoAjustes] = useState(false);
  const [enfocada, setEnfocada] = useState(true);
  const [toast, setToast] = useState<NotificacionToast | null>(null);

  const notificar = useCallback((tipo: NotificacionToast["tipo"], mensaje: string) => {
    setToast({ id: Date.now(), tipo, mensaje });
  }, []);

  const cerrarToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const recargarAjustes = useCallback(async () => {
    try {
      const nuevos = await leerAjustes();
      setAjustes(nuevos);
      aplicarTema(nuevos, await tokensDelTema(nuevos));
      setAvisoAjustes("");
    } catch (error) {
      setAvisoAjustes(textoError(error));
    }
  }, []);

  useEffect(() => {
    void recargarAjustes();
    let activo = true;
    let cancelarAjustes: (() => void) | undefined;
    let cancelarTemas: (() => void) | undefined;

    void escucharCambiosAjustes(() => {
      if (activo) void recargarAjustes();
    }).then((desuscribir) => {
      if (activo) cancelarAjustes = desuscribir;
      else desuscribir();
    });

    void escucharCambiosTemas(() => {
      if (activo) void recargarAjustes();
    }).then((desuscribir) => {
      if (activo) cancelarTemas = desuscribir;
      else desuscribir();
    });

    return () => {
      activo = false;
      cancelarAjustes?.();
      cancelarTemas?.();
    };
  }, [recargarAjustes]);

  useEffect(() => {
    if (!ajustes || ajustes.tema !== "sistema") return;
    const media = window.matchMedia("(prefers-color-scheme: light)");
    const actualizar = () => aplicarTema(ajustes);
    media.addEventListener("change", actualizar);
    return () => media.removeEventListener("change", actualizar);
  }, [ajustes]);

  useEffect(() => {
    void centrarVentana(TAMANO_PRINCIPAL).catch(() => {});
  }, []);

  useEffect(() => {
    let activo = true;
    let cancelar: (() => void) | undefined;

    void (async () => {
      const desuscribir = await ventanaActual.alCambiarFoco((valor) => {
        if (activo) setEnfocada(valor);
      });
      if (activo) cancelar = desuscribir;
      else desuscribir();
    })();

    void ventanaActual.estaEnfocada().then((valor) => {
      if (activo) setEnfocada(valor);
    });

    return () => {
      activo = false;
      cancelar?.();
    };
  }, []);

  const cambiarVista = useCallback(
    async (nueva: Vista) => {
      if (nueva === vista) return;
      try {
        if (nueva === "gestor") {
          await maximizarVentana();
        } else {
          await centrarVentana(TAMANO_PRINCIPAL);
        }
      } catch {
        // En navegador o compositor restrictivo la vista cambia igualmente.
      }
      setVista(nueva);
    },
    [vista],
  );

  const cambiarAjustes = useCallback(async (cambios: CambiosAjustes): Promise<boolean> => {
    setOcupadoAjustes(true);
    try {
      const nuevos = await actualizarAjustes(cambios);
      setAjustes(nuevos);
      aplicarTema(nuevos, await tokensDelTema(nuevos));
      setAvisoAjustes("");
      return true;
    } catch (error) {
      setAvisoAjustes(textoError(error));
      return false;
    } finally {
      setOcupadoAjustes(false);
    }
  }, []);

  return (
    <AplicacionContext.Provider
      value={{
        vista,
        cambiarVista,
        ajustes,
        avisoAjustes,
        ocupadoAjustes,
        cambiarAjustes,
        enfocada,
        toast,
        notificar,
        cerrarToast,
      }}
    >
      {children}
    </AplicacionContext.Provider>
  );
}

export function useAplicacion(): ContextoAplicacion {
  const contexto = useContext(AplicacionContext);
  if (!contexto) {
    throw new Error("useAplicacion debe usarse dentro de ProveedorAplicacion");
  }
  return contexto;
}
