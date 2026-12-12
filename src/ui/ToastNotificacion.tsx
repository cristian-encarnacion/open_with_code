import { AlertTriangle, CheckCircle2, X, XCircle } from "lucide-react";
import { CLASE_BOTON_ICONO } from "./estilos";

export interface NotificacionToast {
  id: number;
  tipo: "ok" | "warn" | "danger";
  mensaje: string;
}

interface ToastNotificacionProps {
  toast: NotificacionToast | null;
  alCerrar: () => void;
}

const BORDES: Record<NotificacionToast["tipo"], string> = {
  ok: "border-[var(--ok)]",
  warn: "border-[var(--warn)]",
  danger: "border-[var(--danger)]",
};

export function ToastNotificacion({ toast, alCerrar }: ToastNotificacionProps) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed right-4 bottom-4 z-50 flex max-w-md items-center gap-2.5 rounded-[var(--radius-md)] border ${BORDES[toast.tipo]} bg-[var(--surface)] px-3.5 py-2.5 text-[13px] text-[var(--fg)] shadow-xl`}
    >
      {toast.tipo === "ok" && (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--ok)]" aria-hidden="true" />
      )}
      {toast.tipo === "warn" && (
        <AlertTriangle className="h-4 w-4 shrink-0 text-[var(--warn)]" aria-hidden="true" />
      )}
      {toast.tipo === "danger" && (
        <XCircle className="h-4 w-4 shrink-0 text-[var(--danger)]" aria-hidden="true" />
      )}
      <span className="truncate font-medium">{toast.mensaje}</span>
      <button
        type="button"
        className={`${CLASE_BOTON_ICONO} ml-1`}
        aria-label="Cerrar notificación"
        onClick={alCerrar}
      >
        <X className="h-3.5 w-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
