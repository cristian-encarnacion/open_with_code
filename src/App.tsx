import { lazy, Suspense } from "react";
import { ProveedorAplicacion, useAplicacion } from "./aplicacion/AplicacionContexto";
import { esEntornoTauri } from "./aplicacion/puenteTauri";
import { Lanzador } from "./dominios/lanzador/Lanzador";
import { ProveedorIdioma, useIdioma } from "./i18n/ProveedorIdioma";
import { ToastNotificacion } from "./ui/ToastNotificacion";
import { TopBar } from "./ui/TopBar";

const Gestor = lazy(() =>
  import("./dominios/gestor/Gestor").then((modulo) => ({ default: modulo.Gestor })),
);

function CargandoGestor() {
  const { t } = useIdioma();
  return (
    <div className="flex flex-1 items-center justify-center text-[13px] text-[var(--muted)]">
      {t("gestor.cargando")}
    </div>
  );
}

function ContenidoAplicacion() {
  const { vista, cambiarVista, ajustes, enfocada, toast, cerrarToast } = useAplicacion();
  const enTauri = esEntornoTauri();
  const extendida = enTauri || vista === "gestor";

  const claseVentana = extendida
    ? "flex h-full w-full flex-col bg-[var(--bg)]"
    : "flex h-[min(600px,100%)] w-full max-w-[800px] flex-col overflow-hidden rounded-[var(--radius-island)] border border-[var(--line-strong)] bg-[var(--bg)] shadow-2xl";

  return (
    <ProveedorIdioma idioma={ajustes?.idioma ?? "es"}>
      <div
        className={
          extendida
            ? "h-full w-full bg-[var(--bg)]"
            : "flex h-full w-full items-center justify-center bg-[var(--bg)] p-2 sm:p-4"
        }
      >
        <div
          data-app-root
          data-enfocada={enfocada ? "true" : "false"}
          className={claseVentana}
        >
          <TopBar />
          {vista === "principal" ? (
            <Lanzador
              alGestionar={() => void cambiarVista("gestor")}
              ocultarAlPerderFoco={ajustes?.ocultar_al_perder_foco ?? false}
              accionEnter={ajustes?.accion_enter ?? "editor"}
            />
          ) : (
            <Suspense fallback={<CargandoGestor />}>
              <Gestor />
            </Suspense>
          )}
        </div>
      </div>
      <ToastNotificacion toast={toast} alCerrar={cerrarToast} />
    </ProveedorIdioma>
  );
}

export function App() {
  return (
    <ProveedorAplicacion>
      <ContenidoAplicacion />
    </ProveedorAplicacion>
  );
}
