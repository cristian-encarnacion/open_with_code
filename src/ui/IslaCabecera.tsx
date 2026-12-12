import type { ReactNode } from "react";

interface IslaCabeceraProps {
  titulo: string;
  subtitulo?: string;
  contador?: number | string;
  icono?: ReactNode;
  acciones?: ReactNode;
}

export function IslaCabecera({
  titulo,
  subtitulo,
  contador,
  icono,
  acciones,
}: IslaCabeceraProps) {
  return (
    <header className="flex h-11 shrink-0 items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface)] px-4">
      <div className="flex min-w-0 items-center gap-2">
        {icono && <span className="shrink-0 text-[var(--accent)]">{icono}</span>}
        <h2 className="truncate text-sm font-semibold text-[var(--fg)]">{titulo}</h2>
        {subtitulo && (
          <>
            <span className="text-[var(--muted)]" aria-hidden="true">
              ·
            </span>
            <span className="truncate text-xs text-[var(--muted)]">{subtitulo}</span>
          </>
        )}
        {contador !== undefined && (
          <>
            <span className="text-[var(--muted)]" aria-hidden="true">
              ·
            </span>
            <span className="dm-tabular rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface-2)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
              {contador}
            </span>
          </>
        )}
      </div>
      {acciones && <div className="flex shrink-0 items-center gap-2">{acciones}</div>}
    </header>
  );
}
