import type { CSSProperties } from "react";
import type { TemaPersonalizado, TemaPreferencia } from "../../api/tipos";

interface VistaPreviaTemaProps {
  tema: TemaPreferencia;
  personalizado?: TemaPersonalizado;
}

interface PaletaMini {
  bg: string;
  island: string;
  surface: string;
  line: string;
  fg: string;
  accent: string;
}

const PALETA_OSCURO: PaletaMini = {
  bg: "#2b2d30",
  island: "#1e1f22",
  surface: "#26282e",
  line: "#43454a",
  fg: "#dfe1e5",
  accent: "#548af7",
};

const PALETA_CLARO: PaletaMini = {
  bg: "#f7f8fa",
  island: "#ffffff",
  surface: "#f0f2f5",
  line: "#d3d5db",
  fg: "#1e1f22",
  accent: "#3574f0",
};

function paletaDesdeTokens(tokens: Record<string, string>): PaletaMini {
  return {
    bg: tokens["--bg"] ?? PALETA_OSCURO.bg,
    island: tokens["--surface-island"] ?? tokens["--surface"] ?? PALETA_OSCURO.island,
    surface: tokens["--surface"] ?? tokens["--surface-2"] ?? PALETA_OSCURO.surface,
    line: tokens["--line-strong"] ?? tokens["--line"] ?? PALETA_OSCURO.line,
    fg: tokens["--fg"] ?? PALETA_OSCURO.fg,
    accent: tokens["--accent-strong"] ?? tokens["--accent-solid"] ?? tokens["--accent"] ?? PALETA_OSCURO.accent,
  };
}

function MiniVentana({ paleta }: { paleta: PaletaMini }) {
  const estilo = {
    backgroundColor: paleta.bg,
    borderColor: paleta.line,
  } as CSSProperties;

  return (
    <span
      className="flex h-full w-full flex-col gap-1 p-1.5"
      style={estilo}
    >
      <span className="flex items-center justify-between px-0.5">
        <span className="flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-[2px] bg-[var(--danger)]" />
          <span className="h-1.5 w-1.5 rounded-[2px] bg-[var(--warn)]" />
          <span className="h-1.5 w-1.5 rounded-[2px] bg-[var(--ok)]" />
        </span>
        <span className="h-1.5 w-6 rounded-[2px]" style={{ backgroundColor: paleta.accent }} />
      </span>
      <span className="grid flex-1 grid-cols-[18px_1fr] gap-1">
        <span
          className="flex flex-col gap-1 rounded-[4px] border p-1"
          style={{ backgroundColor: paleta.island, borderColor: paleta.line }}
        >
          <span className="h-1 w-full rounded-[2px]" style={{ backgroundColor: paleta.accent }} />
          <span className="h-1 w-full rounded-[2px] opacity-40" style={{ backgroundColor: paleta.fg }} />
          <span className="h-1 w-3/4 rounded-[2px] opacity-40" style={{ backgroundColor: paleta.fg }} />
        </span>
        <span
          className="flex flex-col justify-center gap-1 rounded-[4px] border p-1.5"
          style={{ backgroundColor: paleta.island, borderColor: paleta.line }}
        >
          <span className="h-1.5 w-3/5 rounded-[2px]" style={{ backgroundColor: paleta.fg }} />
          <span className="h-1 w-full rounded-[2px] opacity-35" style={{ backgroundColor: paleta.fg }} />
          <span className="h-1 w-4/5 rounded-[2px] opacity-35" style={{ backgroundColor: paleta.fg }} />
        </span>
      </span>
    </span>
  );
}

export function VistaPreviaTema({ tema, personalizado }: VistaPreviaTemaProps) {
  if (tema === "sistema") {
    return (
      <span
        aria-hidden="true"
        className="relative grid h-16 w-full grid-cols-2 overflow-hidden rounded-[var(--radius-md)] border border-[var(--line-strong)]"
      >
        <MiniVentana paleta={PALETA_CLARO} />
        <MiniVentana paleta={PALETA_OSCURO} />
      </span>
    );
  }

  const paleta =
    tema === "claro"
      ? PALETA_CLARO
      : tema === "personalizado" && personalizado
        ? paletaDesdeTokens(personalizado.tokens)
        : PALETA_OSCURO;

  return (
    <span
      aria-hidden="true"
      className="block h-16 w-full overflow-hidden rounded-[var(--radius-md)] border border-[var(--line-strong)]"
    >
      <MiniVentana paleta={paleta} />
    </span>
  );
}
