import { AlertTriangle, CheckCircle2, XCircle } from "lucide-react";

export type TipoEstado = "ok" | "warn" | "danger" | "info";

interface EstadoEtiquetaProps {
  tipo: TipoEstado;
  texto: string;
  compacto?: boolean;
}

const ESTILOS: Record<TipoEstado, string> = {
  ok: "border-[var(--ok)]/40 bg-[var(--ok-soft)] text-[var(--ok)]",
  warn: "border-[var(--warn)]/40 bg-[var(--warn-soft)] text-[var(--warn)]",
  danger: "border-[var(--danger)]/40 bg-[var(--danger-soft)] text-[var(--danger)]",
  info: "border-[var(--line-strong)] bg-[var(--surface-2)] text-[var(--muted)]",
};

function IconoEstado({ tipo }: { tipo: TipoEstado }) {
  if (tipo === "ok") return <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  if (tipo === "warn") return <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  if (tipo === "danger") return <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  return <span className="h-2 w-2 shrink-0 rounded-[2px] bg-[var(--accent)]" aria-hidden="true" />;
}

export function EstadoEtiqueta({ tipo, texto, compacto = false }: EstadoEtiquetaProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border ${compacto ? "px-1.5 py-0.5 text-[11px]" : "px-2 py-1 text-xs"} font-medium whitespace-nowrap shrink-0 ${ESTILOS[tipo]}`}
    >
      <IconoEstado tipo={tipo} />
      <span>{texto}</span>
    </span>
  );
}
