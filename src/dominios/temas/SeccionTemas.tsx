import { Check, Palette, Trash2, Upload } from "lucide-react";
import type { Ajustes, Temas } from "../../api/tipos";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import type { Clave } from "../../i18n/textos";
import { CLASE_BOTON_PRIMARIO, CLASE_BOTON_SECUNDARIO } from "../../ui/estilos";
import { EstadoEtiqueta } from "../../ui/EstadoEtiqueta";
import { IslaCabecera } from "../../ui/IslaCabecera";
import { IslaPanel } from "../../ui/IslaPanel";
import { VistaPreviaTema } from "../ajustes/VistaPreviaTema";

interface SeccionTemasProps {
  temas: Temas;
  ajustes: Ajustes;
  aviso: string;
  ocupado: boolean;
  alImportar: () => Promise<boolean>;
  alQuitar: (id: string) => Promise<boolean>;
  alUsar: (id: string) => void;
}

const BASES: { nombre: Clave; detalle: Clave }[] = [
  { nombre: "themes.baseSistema", detalle: "themes.baseSistemaDetalle" },
  { nombre: "themes.baseClaro", detalle: "themes.baseIncluido" },
  { nombre: "themes.baseOscuro", detalle: "themes.baseIncluido" },
];

const EJEMPLO = {
  id: "cobalto-noche",
  tokens: {
    "--bg": "#2b2d30",
    "--surface-island": "#1e1f22",
    "--fg": "#dfe1e5",
    "--accent-strong": "#3574f0",
  },
};

export function SeccionTemas({
  temas,
  ajustes,
  aviso,
  ocupado,
  alImportar,
  alQuitar,
  alUsar,
}: SeccionTemasProps) {
  const { t } = useIdioma();
  const instalados = Object.entries(temas.personalizados);
  const activo = ajustes.tema === "personalizado" ? ajustes.tema_personalizado : null;
  const jsonEjemplo = JSON.stringify(
    { ...EJEMPLO, nombre: t("themes.ejemploNombre") },
    null,
    2,
  );

  return (
    <div className="flex flex-col gap-4" aria-label={t("themes.aria")}>
      {aviso && (
        <div role="alert">
          <EstadoEtiqueta tipo="danger" texto={aviso} />
        </div>
      )}

      <IslaPanel as="section">
        <IslaCabecera
          titulo={t("themes.aria")}
          subtitulo={t("themes.bajada")}
          icono={<Palette className="h-4 w-4" aria-hidden="true" />}
        />
        <div className="flex flex-col gap-3 p-4 text-[13px] text-[var(--muted)]">
          <p>
            {t("themes.detalleInicio")} <code className="text-[var(--fg-code)]">id</code>,{" "}
            <code className="text-[var(--fg-code)]">nombre</code> {t("themes.detalleUnion")}{" "}
            <code className="text-[var(--fg-code)]">tokens</code> {t("themes.detalleFinal")}
          </p>
          <p>
            {t("themes.ayudaInicio")} <code className="text-[var(--fg-code)]">id</code>{" "}
            {t("themes.ayudaFinal")}
          </p>
          <pre
            aria-label={t("themes.ejemploAria")}
            className="overflow-x-auto rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--editor-bg)] p-3 font-mono text-xs text-[var(--fg-code)]"
          >
            <code>{jsonEjemplo}</code>
          </pre>
        </div>
      </IslaPanel>

      <IslaPanel as="section">
        <IslaCabecera titulo={t("themes.incluidos")} contador={BASES.length} />
        <ul className="grid grid-cols-1 gap-2.5 p-4 sm:grid-cols-3">
          {BASES.map((base) => (
            <li
              key={base.nombre}
              className="rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface)] px-3 py-2.5"
            >
              <p className="text-[13px] font-semibold text-[var(--fg)]">{t(base.nombre)}</p>
              <p className="text-xs text-[var(--muted)]">{t(base.detalle)}</p>
            </li>
          ))}
        </ul>
      </IslaPanel>

      <IslaPanel as="section">
        <IslaCabecera
          titulo={t("themes.instalados")}
          contador={instalados.length}
          acciones={
            <button
              className={CLASE_BOTON_PRIMARIO}
              type="button"
              disabled={ocupado}
              onClick={() => void alImportar()}
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("themes.importar")}</span>
            </button>
          }
        />

        <div className="p-4">
          {instalados.length === 0 ? (
            <p className="rounded-[var(--radius-md)] border border-dashed border-[var(--line-strong)] bg-[var(--surface)] px-4 py-6 text-center text-[13px] text-[var(--muted)]">
              {t("themes.vacio")}
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {instalados.map(([id, tema]) => {
                const enUso = activo === id;
                return (
                  <li
                    key={id}
                    className={`flex flex-col gap-3 rounded-[var(--radius-lg)] border p-3 ${
                      enUso
                        ? "border-[var(--accent)] bg-[var(--accent-soft)]/30"
                        : "border-[var(--line-strong)] bg-[var(--surface)]"
                    }`}
                  >
                    <VistaPreviaTema tema="personalizado" personalizado={tema} />
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-[var(--fg)]">
                          {tema.nombre}
                        </p>
                        <p className="dm-tabular truncate font-mono text-[11px] text-[var(--muted)]">
                          {t("themes.colores", { count: Object.keys(tema.tokens).length, id })}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          className={enUso ? CLASE_BOTON_SECUNDARIO : CLASE_BOTON_PRIMARIO}
                          type="button"
                          disabled={ocupado || enUso}
                          onClick={() => alUsar(id)}
                        >
                          {enUso && <Check className="h-3.5 w-3.5 text-[var(--ok)]" aria-hidden="true" />}
                          <span>{enUso ? t("themes.enUso") : t("themes.usar")}</span>
                        </button>
                        <button
                          className={CLASE_BOTON_SECUNDARIO}
                          type="button"
                          disabled={ocupado}
                          aria-label={t("themes.quitarAria", { nombre: tema.nombre })}
                          onClick={() => void alQuitar(id)}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-[var(--danger)]" aria-hidden="true" />
                          <span>{t("comun.quitar")}</span>
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </IslaPanel>
    </div>
  );
}
