import {
  useCallback,
  useEffect,
  useRef,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { ventanaActual } from "../../api/ventana";
import { ocultarVentana } from "../../api/ventanas";

// Los desplegables nativos roban el foco de la ventana al abrirse.
const MARGEN_INTERACCION_MS = 400;
// Mover o redimensionar la ventana también cambia el foco mientras se arrastra.
const MARGEN_MOVIMIENTO_MS = 600;

/** Mantiene el buscador enfocado y evita ocultar la ventana durante interacciones propias. */
export function useEnfoqueVentana(
  campo: RefObject<HTMLInputElement | null>,
  ocultarAlPerderFoco: boolean,
) {
  const ultimaInteraccion = useRef(0);
  const ultimoMovimiento = useRef(0);

  const enfocarCampo = useCallback(() => {
    const activo = document.activeElement;
    const usandoOtroControl =
      activo instanceof HTMLElement &&
      activo !== campo.current &&
      activo.closest("[data-app-root]") !== null;
    if (!usandoOtroControl) campo.current?.focus();
  }, [campo]);

  const registrarInteraccion = useCallback(
    (evento: Event) => {
      if (evento instanceof PointerEvent && evento.type === "pointermove") {
        if (evento.buttons !== 0) ultimaInteraccion.current = Date.now();
        return;
      }
      if (evento.target === campo.current) return;
      ultimaInteraccion.current = Date.now();
    },
    [campo],
  );

  useEffect(() => {
    window.addEventListener("pointerdown", registrarInteraccion, true);
    window.addEventListener("pointermove", registrarInteraccion, true);
    window.addEventListener("pointerup", registrarInteraccion, true);
    window.addEventListener("focusin", registrarInteraccion, true);
    return () => {
      window.removeEventListener("pointerdown", registrarInteraccion, true);
      window.removeEventListener("pointermove", registrarInteraccion, true);
      window.removeEventListener("pointerup", registrarInteraccion, true);
      window.removeEventListener("focusin", registrarInteraccion, true);
    };
  }, [registrarInteraccion]);

  useEffect(() => {
    let activo = true;
    let cancelar: (() => void) | undefined;

    const alMover = () => {
      if (activo) ultimoMovimiento.current = Date.now();
    };

    void (async () => {
      const desuscriptores = await Promise.all([
        ventanaActual.alCambiarFoco((enfocado) => {
          if (!activo) return;
          if (enfocado) {
            enfocarCampo();
            return;
          }
          if (!ocultarAlPerderFoco) return;
          const interaccionReciente =
            Date.now() - ultimaInteraccion.current < MARGEN_INTERACCION_MS;
          const movimientoReciente =
            Date.now() - ultimoMovimiento.current < MARGEN_MOVIMIENTO_MS;
          if (!interaccionReciente && !movimientoReciente) void ocultarVentana();
        }),
        ventanaActual.alMover(alMover),
        ventanaActual.alRedimensionar(alMover),
      ]);
      if (activo) cancelar = () => desuscriptores.forEach((desuscribir) => desuscribir());
      else desuscriptores.forEach((desuscribir) => desuscribir());
    })();

    void ventanaActual.estaEnfocada().then((enfocado) => {
      if (activo && enfocado) enfocarCampo();
    });

    return () => {
      activo = false;
      cancelar?.();
    };
  }, [ocultarAlPerderFoco, enfocarCampo]);

  useEffect(() => {
    enfocarCampo();
  }, [enfocarCampo]);

  const registrarInteraccionEnSelect = useCallback(
    (evento: KeyboardEvent<HTMLSelectElement>) => {
      if (evento.altKey || evento.ctrlKey || evento.metaKey) return;
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(evento.key)) {
        ultimaInteraccion.current = Date.now();
      }
    },
    [],
  );

  return { registrarInteraccionEnSelect };
}
