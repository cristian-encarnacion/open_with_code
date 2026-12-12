import { Folder, Trash2 } from "lucide-react";
import type { Raiz } from "../../api/tipos";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import { CLASE_BOTON_SECUNDARIO } from "../../ui/estilos";

interface ListaRaicesProps {
  raices: Raiz[];
  ocupado: boolean;
  alQuitar: (ruta: string) => void;
}

export function ListaRaices({ raices, ocupado, alQuitar }: ListaRaicesProps) {
  const { t } = useIdioma();

  if (raices.length === 0) {
    return (
      <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-4 py-6 text-center text-[13px] text-[var(--muted)]">
        {t("lista.sinRaices")}
      </p>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      {raices.map(({ ruta }) => (
        <li
          key={ruta}
          className="flex items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2.5"
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <Folder className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span className="truncate font-mono text-xs text-[var(--fg-code)]" title={ruta}>
              {ruta}
            </span>
          </div>
          <button
            className={CLASE_BOTON_SECUNDARIO}
            type="button"
            disabled={ocupado}
            aria-label={t("lista.quitarCarpetaAria", { ruta })}
            onClick={() => alQuitar(ruta)}
          >
            <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" aria-hidden="true" />
            <span>{t("comun.quitar")}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
