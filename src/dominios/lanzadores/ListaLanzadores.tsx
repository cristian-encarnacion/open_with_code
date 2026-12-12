import { Pencil, Trash2 } from "lucide-react";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import type { Clave } from "../../i18n/textos";
import { CLASE_BOTON_SECUNDARIO } from "../../ui/estilos";
import { EstadoEtiqueta } from "../../ui/EstadoEtiqueta";
import type { DatosLanzador } from "./FormularioLanzador";

interface ListaLanzadoresProps {
  nombreGrupo: string;
  elementos: DatosLanzador[];
  preferido: string;
  ocupado: boolean;
  claveEditarAria: Clave;
  claveQuitarAria: Clave;
  alElegir: (id: string) => void;
  alEditar: (id: string) => void;
  alQuitar: (id: string) => void;
}

export function ListaLanzadores({
  nombreGrupo,
  elementos,
  preferido,
  ocupado,
  claveEditarAria,
  claveQuitarAria,
  alElegir,
  alEditar,
  alQuitar,
}: ListaLanzadoresProps) {
  const { t } = useIdioma();

  return (
    <fieldset disabled={ocupado} className="flex flex-col gap-2">
      <ul className="flex flex-col gap-2">
        {elementos.map((item) => {
          const esPreferido = preferido === item.id;
          return (
            <li
              key={item.id}
              className={`flex items-center justify-between gap-3 rounded-[var(--radius-md)] border px-3.5 py-2.5 transition-colors duration-150 ${
                esPreferido
                  ? "border-[var(--accent)]/60 bg-[var(--accent-soft)]/35"
                  : "border-[var(--line-strong)] bg-[var(--surface)]"
              }`}
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3">
                <input
                  type="radio"
                  name={nombreGrupo}
                  value={item.id}
                  checked={esPreferido}
                  onChange={() => alElegir(item.id)}
                  className="h-4 w-4 shrink-0 accent-[var(--accent-strong)]"
                />
                <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
                  <span className="text-[13px] font-semibold text-[var(--fg)]">{item.nombre}</span>
                  {esPreferido && <EstadoEtiqueta tipo="ok" texto="Preferido" compacto />}
                  <code className="truncate rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--editor-bg)] px-2 py-0.5 text-[11px] text-[var(--fg-code)]">
                    {item.comando} {item.plantilla.join(" ")}
                  </code>
                </div>
              </label>

              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  className={CLASE_BOTON_SECUNDARIO}
                  type="button"
                  disabled={ocupado}
                  aria-label={t(claveEditarAria, { nombre: item.nombre })}
                  onClick={() => alEditar(item.id)}
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("comun.editar")}</span>
                </button>
                <button
                  className={CLASE_BOTON_SECUNDARIO}
                  type="button"
                  disabled={ocupado || elementos.length === 1 || esPreferido}
                  aria-label={t(claveQuitarAria, { nombre: item.nombre })}
                  onClick={() => alQuitar(item.id)}
                >
                  <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" aria-hidden="true" />
                  <span>{t("comun.quitar")}</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </fieldset>
  );
}
