import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CLASE_BOTON_ICONO } from "./estilos";

interface ModalBaseProps {
  abierto: boolean;
  titulo: string;
  alCerrar: () => void;
  children: ReactNode;
  pie?: ReactNode;
  anchoMax?: string;
}

export function ModalBase({
  abierto,
  titulo,
  alCerrar,
  children,
  pie,
  anchoMax = "max-w-md",
}: ModalBaseProps) {
  const contenedorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const previo = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = contenedorRef.current;
    dialog?.focus({ preventScroll: true });

    const alTeclear = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        evento.preventDefault();
        alCerrar();
        return;
      }
      if (evento.key === "Tab" && dialog) {
        const enfocables = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (enfocables.length === 0) return;
        const primero = enfocables[0];
        const ultimo = enfocables[enfocables.length - 1];
        if (evento.shiftKey && document.activeElement === primero) {
          evento.preventDefault();
          ultimo.focus();
        } else if (!evento.shiftKey && document.activeElement === ultimo) {
          evento.preventDefault();
          primero.focus();
        }
      }
    };

    window.addEventListener("keydown", alTeclear);
    return () => {
      window.removeEventListener("keydown", alTeclear);
      previo?.focus({ preventScroll: true });
    };
  }, [abierto, alCerrar]);

  if (!abierto) return null;

  return createPortal(
    <div
      className="dm-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(evento) => {
        if (evento.target === evento.currentTarget) alCerrar();
      }}
    >
      <div
        ref={contenedorRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-base-titulo"
        tabIndex={-1}
        className={`flex max-h-[90vh] w-full ${anchoMax} flex-col overflow-hidden rounded-[var(--radius-island)] border border-[var(--line-strong)] bg-[var(--surface)] shadow-2xl focus:outline-none`}
      >
        <header className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--line)] px-4">
          <h3 id="modal-base-titulo" className="text-sm font-semibold text-[var(--fg)]">
            {titulo}
          </h3>
          <button
            type="button"
            className={CLASE_BOTON_ICONO}
            aria-label="Cerrar"
            onClick={alCerrar}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>
        <div className="dm-scroll flex-1 overflow-y-auto p-4 text-[13px] text-[var(--fg)]">
          {children}
        </div>
        {pie && (
          <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-[var(--line)] bg-[var(--surface-island)] px-4 py-3">
            {pie}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
