import { Minus, Square, X } from "lucide-react";
import { ventanaActual } from "../api/ventana";
import { ocultarVentana } from "../api/ventanas";
import { useIdioma } from "../i18n/ProveedorIdioma";
import { AppLogo } from "./AppLogo";
import { CLASE_BOTON_ICONO } from "./estilos";

export function TopBar() {
  const { t } = useIdioma();

  return (
    <header
      className="flex h-12 shrink-0 items-center justify-between gap-3 bg-[var(--bg)] px-3 select-none"
      data-tauri-drag-region="deep"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <AppLogo className="h-7 w-7" />
        <span className="text-[13px] font-semibold tracking-tight text-[var(--fg)] whitespace-nowrap">
          Open With Code
        </span>
      </div>

      <div className="flex flex-1 self-stretch" data-tauri-drag-region />

      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          className={CLASE_BOTON_ICONO}
          aria-label={t("barra.minimizar")}
          title={t("barra.minimizar")}
          onClick={() => void ventanaActual.minimizar()}
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={CLASE_BOTON_ICONO}
          aria-label={t("barra.maximizar")}
          title={t("barra.maximizar")}
          onClick={() => void ventanaActual.alternarMaximizar()}
        >
          <Square className="h-3 w-3" aria-hidden="true" />
        </button>
        <button
          type="button"
          className={`${CLASE_BOTON_ICONO} hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]`}
          aria-label={t("barra.ocultar")}
          title={t("barra.ocultar")}
          onClick={() => void ocultarVentana()}
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
