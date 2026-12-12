import { ChevronDown, Eye, EyeOff, FolderGit2, Star } from "lucide-react";
import { memo, useMemo } from "react";
import type { Metadatos, Proyecto } from "../../api/tipos";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import { EstadoEtiqueta } from "../../ui/EstadoEtiqueta";

interface ListaProyectosProps {
  proyectos: Proyecto[];
  alGuardar: (ruta: string, metadatos: Metadatos) => Promise<boolean>;
  ocupado: boolean;
}

interface FilaProyectoGestorProps {
  proyecto: Proyecto;
  ocupado: boolean;
  etiquetaFavorito: string;
  etiquetaOculto: string;
  alAlternarFavorito: (proyecto: Proyecto) => void;
  alAlternarOculto: (proyecto: Proyecto) => void;
}

const FilaProyectoGestor = memo(function FilaProyectoGestor({
  proyecto,
  ocupado,
  etiquetaFavorito,
  etiquetaOculto,
  alAlternarFavorito,
  alAlternarOculto,
}: FilaProyectoGestorProps) {
  const { favorito, oculto } = proyecto.metadatos;

  return (
    <li className="flex items-center justify-between gap-3 px-3.5 py-2.5">
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <FolderGit2 className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-[13px] font-semibold text-[var(--fg)]">
              {proyecto.nombre}
            </span>
            {oculto && <EstadoEtiqueta tipo="warn" texto={etiquetaOculto} compacto />}
          </div>
          <p className="truncate font-mono text-[11px] text-[var(--muted)]" title={proyecto.ruta}>
            {proyecto.ruta}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          disabled={ocupado}
          aria-pressed={favorito}
          onClick={() => alAlternarFavorito(proyecto)}
          className={`inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none ${
            favorito
              ? "border-[var(--warn)]/50 bg-[var(--warn-soft)] text-[var(--warn)]"
              : "border-[var(--line-strong)] bg-[var(--surface-island)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"
          }`}
        >
          <Star className={`h-3.5 w-3.5 ${favorito ? "fill-current" : ""}`} aria-hidden="true" />
          <span>{etiquetaFavorito}</span>
        </button>

        <button
          type="button"
          disabled={ocupado}
          aria-pressed={oculto}
          onClick={() => alAlternarOculto(proyecto)}
          className={`inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none ${
            oculto
              ? "border-[var(--warn)]/50 bg-[var(--warn-soft)] text-[var(--warn)]"
              : "border-[var(--line-strong)] bg-[var(--surface-island)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"
          }`}
        >
          {oculto ? (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{etiquetaOculto}</span>
        </button>
      </div>
    </li>
  );
});

export function ListaProyectos({ proyectos, alGuardar, ocupado }: ListaProyectosProps) {
  const { t } = useIdioma();

  const grupos = useMemo(() => {
    const porRaiz = new Map<string, Proyecto[]>();
    for (const proyecto of proyectos) {
      const delGrupo = porRaiz.get(proyecto.raiz) ?? [];
      delGrupo.push(proyecto);
      porRaiz.set(proyecto.raiz, delGrupo);
    }
    return [...porRaiz.entries()]
      .sort(([primera], [segunda]) => primera.localeCompare(segunda))
      .map(([raiz, delGrupo]) => ({ raiz, proyectos: delGrupo }));
  }, [proyectos]);

  const actualizarEstado = (proyecto: Proyecto, cambios: Partial<Pick<Metadatos, "favorito" | "oculto">>) => {
    void alGuardar(proyecto.ruta, {
      nombre: null,
      etiquetas: [],
      categoria: null,
      editor: null,
      favorito: cambios.favorito ?? proyecto.metadatos.favorito,
      oculto: cambios.oculto ?? proyecto.metadatos.oculto,
    });
  };

  if (proyectos.length === 0) {
    return (
      <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-4 py-6 text-center text-[13px] text-[var(--muted)]">
        {t("lista.sinProyectos")}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {grupos.map(({ raiz, proyectos: delGrupo }) => (
        <details
          key={raiz}
          className="group overflow-hidden rounded-[var(--radius-lg)] border border-[var(--line-strong)] bg-[var(--surface)]"
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 bg-[var(--surface-2)]/50 px-3.5 py-2.5 select-none group-open:border-b group-open:border-[var(--line)]">
            <div className="flex min-w-0 items-center gap-2">
              <ChevronDown
                className="h-4 w-4 shrink-0 text-[var(--muted)] transition-transform duration-150 group-open:rotate-0 -rotate-90"
                aria-hidden="true"
              />
              <span className="truncate font-mono text-xs font-semibold text-[var(--fg-code)]" title={raiz}>
                {raiz}
              </span>
            </div>
            <span className="dm-tabular rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
              {delGrupo.length}
            </span>
          </summary>

          <ul className="divide-y divide-[var(--line)]">
            {delGrupo.map((proyecto) => (
              <FilaProyectoGestor
                key={proyecto.ruta}
                proyecto={proyecto}
                ocupado={ocupado}
                etiquetaFavorito={t("lista.favorito")}
                etiquetaOculto={t("lista.oculto")}
                alAlternarFavorito={(item) =>
                  actualizarEstado(item, { favorito: !item.metadatos.favorito })
                }
                alAlternarOculto={(item) =>
                  actualizarEstado(item, { oculto: !item.metadatos.oculto })
                }
              />
            ))}
          </ul>
        </details>
      ))}
    </div>
  );
}
