import {
  ArrowLeft,
  Code2,
  Database,
  FolderGit2,
  Palette,
  Settings,
  Terminal,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { useAplicacion } from "../../aplicacion/AplicacionContexto";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import type { Clave } from "../../i18n/textos";
import { CLASE_BOTON_SECUNDARIO } from "../../ui/estilos";
import { EstadoEtiqueta } from "../../ui/EstadoEtiqueta";
import { IslaPanel } from "../../ui/IslaPanel";
import { SeccionAjustes } from "../ajustes/SeccionAjustes";
import { SeccionBiblioteca } from "../biblioteca/SeccionBiblioteca";
import { useBiblioteca } from "../biblioteca/useBiblioteca";
import { SeccionEditores } from "../lanzadores/SeccionEditores";
import { SeccionTerminales } from "../lanzadores/SeccionTerminales";
import { SeccionRespaldo } from "../respaldo/SeccionRespaldo";
import { SeccionTemas } from "../temas/SeccionTemas";
import { useTemas } from "../temas/useTemas";

type Seccion = "biblioteca" | "editores" | "terminales" | "ajustes" | "datos" | "themes";

const SECCIONES: { id: Seccion; clave: Clave; icono: (clase: string) => ReactNode }[] = [
  {
    id: "biblioteca",
    clave: "gestor.carpetasProyectos",
    icono: (clase) => <FolderGit2 className={clase} aria-hidden="true" />,
  },
  {
    id: "editores",
    clave: "gestor.editores",
    icono: (clase) => <Code2 className={clase} aria-hidden="true" />,
  },
  {
    id: "terminales",
    clave: "gestor.terminales",
    icono: (clase) => <Terminal className={clase} aria-hidden="true" />,
  },
  {
    id: "ajustes",
    clave: "gestor.ajustes",
    icono: (clase) => <Settings className={clase} aria-hidden="true" />,
  },
  {
    id: "datos",
    clave: "gestor.datos",
    icono: (clase) => <Database className={clase} aria-hidden="true" />,
  },
  {
    id: "themes",
    clave: "gestor.themes",
    icono: (clase) => <Palette className={clase} aria-hidden="true" />,
  },
];

export function Gestor() {
  const [seccion, setSeccion] = useState<Seccion>("biblioteca");
  const { ajustes, avisoAjustes, ocupadoAjustes, cambiarAjustes, cambiarVista } = useAplicacion();
  const { t } = useIdioma();
  const { raices, proyectos, fase, aviso, ocupado, recargar, anadir, quitar, guardarMetadatos } =
    useBiblioteca();
  const {
    temas,
    aviso: avisoTemas,
    ocupado: ocupadoTemas,
    importar: importarTema,
    quitar: quitarTema,
  } = useTemas();

  const titulo = t(SECCIONES.find((opcion) => opcion.id === seccion)?.clave ?? "gestor.biblioteca");

  return (
    <div className="flex min-h-0 flex-1 gap-[var(--island-gap)] px-3 pb-3">
      <IslaPanel as="aside" className="flex w-[228px] shrink-0">
        <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--line)] bg-[var(--surface)] px-3.5">
          <span className="text-xs font-semibold tracking-wider text-[var(--muted)] uppercase">
            {t("gestor.biblioteca")}
          </span>
          <span className="dm-tabular rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface-2)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--muted)]">
            {proyectos.length}
          </span>
        </div>

        <nav className="flex flex-1 flex-col gap-1 p-2" aria-label={t("gestor.navAria")}>
          {SECCIONES.map((item) => {
            const activa = seccion === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={activa ? "page" : undefined}
                onClick={() => setSeccion(item.id)}
                className={`flex items-center gap-2.5 rounded-[var(--radius-md)] px-3 py-2 text-left text-[13px] font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none ${
                  activa
                    ? "bg-[var(--accent-soft)] text-[var(--fg)] border border-[var(--accent)]/40"
                    : "border border-transparent text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"
                }`}
              >
                <span className={activa ? "text-[var(--accent)]" : "text-[var(--muted)]"}>
                  {item.icono("h-4 w-4 shrink-0")}
                </span>
                <span className="truncate">{t(item.clave)}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[var(--line)] bg-[var(--surface)] p-2.5">
          <button
            type="button"
            onClick={() => void cambiarVista("principal")}
            className="flex w-full items-center justify-center gap-2 rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface-2)] px-3 py-2 text-xs font-medium text-[var(--fg)] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            <span>{t("gestor.volverLanzador")}</span>
          </button>
        </div>
      </IslaPanel>

      <main className="dm-scroll flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1">
        <header className="flex shrink-0 items-center justify-between gap-3 pt-1">
          <h1 className="text-xl font-semibold tracking-tight text-[var(--fg)]">{titulo}</h1>
        </header>

        {aviso && (
          <div role="alert">
            <EstadoEtiqueta tipo="danger" texto={aviso} />
          </div>
        )}

        {fase === "cargando" && (
          <p role="status" className="py-8 text-center text-[13px] text-[var(--muted)]">
            {t("gestor.cargando")}
          </p>
        )}

        {fase === "error" && (
          <div className="flex flex-col items-center gap-3 py-8">
            <EstadoEtiqueta tipo="danger" texto={t("gestor.errorCarga")} />
            <button className={CLASE_BOTON_SECUNDARIO} type="button" onClick={() => void recargar()}>
              {t("comun.reintentar")}
            </button>
          </div>
        )}

        {seccion === "biblioteca" && fase === "lista" && (
          <SeccionBiblioteca
            raices={raices}
            proyectos={proyectos}
            ocupado={ocupado}
            alAnadir={anadir}
            alQuitar={quitar}
            alGuardarMetadatos={guardarMetadatos}
          />
        )}

        {seccion === "editores" && <SeccionEditores />}

        {seccion === "terminales" && <SeccionTerminales />}

        {seccion === "ajustes" && ajustes && (
          <SeccionAjustes
            ajustes={ajustes}
            temas={temas}
            aviso={avisoAjustes}
            ocupado={ocupadoAjustes}
            alCambiar={cambiarAjustes}
          />
        )}

        {seccion === "datos" && (
          <SeccionRespaldo carpetas={raices.length} proyectos={proyectos.length} />
        )}

        {seccion === "themes" && ajustes && (
          <SeccionTemas
            temas={temas}
            ajustes={ajustes}
            aviso={avisoTemas}
            ocupado={ocupadoTemas || ocupadoAjustes}
            alImportar={importarTema}
            alQuitar={quitarTema}
            alUsar={(id) =>
              void cambiarAjustes({ tema: "personalizado", tema_personalizado: id })
            }
          />
        )}
      </main>
    </div>
  );
}
