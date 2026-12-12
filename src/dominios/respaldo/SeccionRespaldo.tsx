import { AlertTriangle, ArrowLeftRight, Database, Download, RotateCcw, Upload } from "lucide-react";
import { useState } from "react";
import { textoError } from "../../api/errores";
import { exportarDatos, importarDatos, restablecerDatos } from "../../api/respaldo";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import {
  CLASE_BOTON_DESTRUCTIVO,
  CLASE_BOTON_SECUNDARIO,
} from "../../ui/estilos";
import { EstadoEtiqueta } from "../../ui/EstadoEtiqueta";
import { IslaCabecera } from "../../ui/IslaCabecera";
import { IslaPanel } from "../../ui/IslaPanel";
import { ModalBase } from "../../ui/ModalBase";

interface Aviso {
  texto: string;
  error: boolean;
}

interface SeccionRespaldoProps {
  carpetas: number;
  proyectos: number;
}

export function SeccionRespaldo({ carpetas, proyectos }: SeccionRespaldoProps) {
  const { t } = useIdioma();
  const [aviso, setAviso] = useState<Aviso | null>(null);
  const [ocupado, setOcupado] = useState(false);
  const [modalAbierto, setModalAbierto] = useState(false);

  const ejecutar = async (accion: () => Promise<boolean>, mensaje: string) => {
    setOcupado(true);
    setAviso(null);
    try {
      const hecho = await accion();
      setAviso({ texto: hecho ? mensaje : t("datos.cancelada"), error: false });
    } catch (error) {
      setAviso({ texto: textoError(error), error: true });
    } finally {
      setOcupado(false);
      setModalAbierto(false);
    }
  };

  return (
    <div className="flex flex-col gap-4" aria-label={t("datos.aria")}>
      <IslaPanel as="section">
        <IslaCabecera
          titulo={t("datos.aria")}
          subtitulo="JSON v1"
          icono={<Database className="h-4 w-4" aria-hidden="true" />}
        />
        <div className="flex flex-col gap-4 p-4">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--accent)]">
              <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-[13px] font-semibold text-[var(--fg)]">{t("datos.bajada")}</p>
              <p className="mt-1 text-xs text-[var(--muted)]">{t("datos.detalle")}</p>
            </div>
          </div>

          <div
            aria-label={t("datos.resumenAria")}
            className="grid grid-cols-1 gap-3 sm:grid-cols-3"
          >
            <div className="rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface)] p-3">
              <p className="dm-tabular text-xl font-semibold text-[var(--fg)]">{carpetas}</p>
              <p className="text-xs text-[var(--muted)]">{t("datos.carpetasRaiz")}</p>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface)] p-3">
              <p className="dm-tabular text-xl font-semibold text-[var(--fg)]">{proyectos}</p>
              <p className="text-xs text-[var(--muted)]">{t("datos.proyectos")}</p>
            </div>
            <div className="rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface)] p-3">
              <p className="font-mono text-xl font-semibold text-[var(--accent)]">JSON v1</p>
              <p className="text-xs text-[var(--muted)]">{t("datos.formatoCopia")}</p>
            </div>
          </div>
        </div>
      </IslaPanel>

      {aviso && (
        <div role={aviso.error ? "alert" : "status"}>
          <EstadoEtiqueta tipo={aviso.error ? "danger" : "ok"} texto={aviso.texto} />
        </div>
      )}

      <IslaPanel as="section">
        <IslaCabecera titulo={t("datos.copias")} />
        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2">
          <article className="flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface)] p-3.5">
            <div className="flex items-start gap-2.5">
              <Download className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h4 className="text-[13px] font-semibold text-[var(--fg)]">{t("datos.exportar")}</h4>
                <p className="mt-0.5 text-xs text-[var(--muted)]">{t("datos.exportarDetalle")}</p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                className={CLASE_BOTON_SECUNDARIO}
                type="button"
                disabled={ocupado}
                onClick={() => void ejecutar(exportarDatos, t("datos.exportados"))}
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("datos.exportarBoton")}</span>
              </button>
            </div>
          </article>

          <article className="flex flex-col justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface)] p-3.5">
            <div className="flex items-start gap-2.5">
              <Upload className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
              <div>
                <h4 className="text-[13px] font-semibold text-[var(--fg)]">{t("datos.importar")}</h4>
                <p className="mt-0.5 text-xs text-[var(--muted)]">{t("datos.importarDetalle")}</p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                className={CLASE_BOTON_SECUNDARIO}
                type="button"
                disabled={ocupado}
                onClick={() => void ejecutar(importarDatos, t("datos.importados"))}
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("datos.importarBoton")}</span>
              </button>
            </div>
          </article>
        </div>
      </IslaPanel>

      <IslaPanel
        as="section"
        ariaLabel={t("datos.restablecerAria")}
        className="border-[var(--danger)]/40"
      >
        <div className="flex flex-wrap items-center justify-between gap-4 p-4">
          <div className="flex min-w-0 flex-1 items-start gap-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[var(--danger)]" aria-hidden="true" />
            <div>
              <h3 className="text-[13px] font-semibold text-[var(--fg)]">
                {t("datos.restablecer")}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--muted)]">{t("datos.restablecerDetalle")}</p>
            </div>
          </div>
          <button
            className={CLASE_BOTON_DESTRUCTIVO}
            type="button"
            disabled={ocupado}
            onClick={() => setModalAbierto(true)}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t("datos.restablecerBoton")}</span>
          </button>
        </div>
      </IslaPanel>

      <ModalBase
        abierto={modalAbierto}
        titulo={t("datos.modalTitulo")}
        alCerrar={() => !ocupado && setModalAbierto(false)}
        pie={
          <>
            <button
              className={CLASE_BOTON_SECUNDARIO}
              type="button"
              disabled={ocupado}
              onClick={() => setModalAbierto(false)}
            >
              {t("comun.cancelar")}
            </button>
            <button
              className={CLASE_BOTON_DESTRUCTIVO}
              type="button"
              disabled={ocupado}
              onClick={() =>
                void ejecutar(
                  () => restablecerDatos().then(() => true),
                  t("datos.restablecidos"),
                )
              }
            >
              {t("datos.confirmar")}
            </button>
          </>
        }
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--danger)]" aria-hidden="true" />
          <p className="text-[13px] leading-relaxed text-[var(--fg)]">{t("datos.continuar")}</p>
        </div>
      </ModalBase>
    </div>
  );
}
