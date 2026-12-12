import {
  Code2,
  FolderGit2,
  FolderOpen,
  FolderTree,
  Search,
  SlidersHorizontal,
  Terminal,
} from "lucide-react";
import { memo, useEffect, useRef, type KeyboardEvent } from "react";
import type { AccionEnter, Editor, Proyecto } from "../../api/tipos";
import { ocultarVentana } from "../../api/ventanas";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import { CLASE_BOTON_SECUNDARIO } from "../../ui/estilos";
import { EstadoEtiqueta } from "../../ui/EstadoEtiqueta";
import { IslaCabecera } from "../../ui/IslaCabecera";
import { IslaPanel } from "../../ui/IslaPanel";
import { etiquetaRaiz } from "./etiquetaRaiz";
import { useBusqueda } from "./useBusqueda";
import { useEnfoqueVentana } from "./useEnfoqueVentana";

interface LanzadorProps {
  alGestionar: () => void;
  ocultarAlPerderFoco: boolean;
  accionEnter: AccionEnter;
}

interface BotonAccionProyectoProps {
  etiqueta: string;
  titulo: string;
  icono: "editor" | "terminal" | "explorador";
  alPulsar: () => void;
}

function BotonAccionProyecto({ etiqueta, titulo, icono, alPulsar }: BotonAccionProyectoProps) {
  return (
    <button
      type="button"
      title={titulo}
      aria-label={titulo}
      onMouseDown={(evento) => evento.preventDefault()}
      onClick={(evento) => {
        evento.stopPropagation();
        alPulsar();
      }}
      onDoubleClick={(evento) => evento.stopPropagation()}
      className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--surface)] px-2 py-1 text-[11px] font-medium text-[var(--fg)] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-150 hover:border-[var(--accent)] hover:bg-[var(--surface-2)] focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:outline-none"
    >
      {icono === "editor" && <Code2 className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />}
      {icono === "terminal" && (
        <Terminal className="h-3 w-3 text-[var(--accent)]" aria-hidden="true" />
      )}
      {icono === "explorador" && (
        <FolderOpen className="h-3 w-3 text-[var(--muted)]" aria-hidden="true" />
      )}
      <span>{etiqueta}</span>
    </button>
  );
}

interface ProyectoFilaProps {
  proyecto: Proyecto;
  posicion: number;
  activo: boolean;
  editorDefecto: Editor | null;
  textoAbrirEditor: string;
  textoTerminal: string;
  textoAbrirTerminal: string;
  textoExplorador: string;
  textoAbrirExplorador: string;
  alSeleccionar: (posicion: number) => void;
  alAbrir: (proyecto: Proyecto) => void;
  alAbrirTerminal: (proyecto: Proyecto) => void;
  alExplorar: (proyecto: Proyecto) => void;
}

const ProyectoFila = memo(function ProyectoFila({
  proyecto,
  posicion,
  activo,
  editorDefecto,
  textoAbrirEditor,
  textoTerminal,
  textoAbrirTerminal,
  textoExplorador,
  textoAbrirExplorador,
  alSeleccionar,
  alAbrir,
  alAbrirTerminal,
  alExplorar,
}: ProyectoFilaProps) {
  return (
    <li
      id={`resultado-${posicion}`}
      role="option"
      aria-selected={activo}
      title={proyecto.ruta}
      onMouseDown={(evento) => evento.preventDefault()}
      onClick={() => alSeleccionar(posicion)}
      onDoubleClick={() => alAbrir(proyecto)}
      className={`group flex items-center justify-between gap-3 rounded-[var(--radius-md)] border px-3 py-2 cursor-pointer transition-colors duration-150 ${
        activo
          ? "border-[var(--accent)]/50 bg-[var(--accent-soft)]/55"
          : "border-transparent hover:border-[var(--line)] hover:bg-[var(--surface-2)]"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-2.5">
        <FolderGit2
          className={`h-4 w-4 shrink-0 ${
            activo ? "text-[var(--accent)]" : "text-[var(--muted)]"
          }`}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <span className="block truncate text-[13px] font-semibold text-[var(--fg)]">
            {proyecto.nombre}
          </span>
          <p className="truncate font-mono text-[11px] text-[var(--muted)]">{proyecto.ruta}</p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        {editorDefecto && (
          <BotonAccionProyecto
            etiqueta={editorDefecto.nombre}
            titulo={textoAbrirEditor}
            icono="editor"
            alPulsar={() => alAbrir(proyecto)}
          />
        )}
        <BotonAccionProyecto
          etiqueta={textoTerminal}
          titulo={textoAbrirTerminal}
          icono="terminal"
          alPulsar={() => alAbrirTerminal(proyecto)}
        />
        <BotonAccionProyecto
          etiqueta={textoExplorador}
          titulo={textoAbrirExplorador}
          icono="explorador"
          alPulsar={() => alExplorar(proyecto)}
        />
      </div>
    </li>
  );
});

export function Lanzador({ alGestionar, ocultarAlPerderFoco, accionEnter }: LanzadorProps) {
  const campo = useRef<HTMLInputElement>(null);
  const {
    consulta,
    raices,
    editorDefecto,
    raiz,
    proyectos,
    indice,
    fase,
    aviso,
    cambiarConsulta,
    cambiarRaiz,
    mover,
    seleccionar,
    abrir,
    abrirTerminal,
    explorar,
    buscar,
  } = useBusqueda();
  const { t } = useIdioma();
  const { registrarInteraccionEnSelect } = useEnfoqueVentana(campo, ocultarAlPerderFoco);

  useEffect(() => {
    const alTeclear = (evento: globalThis.KeyboardEvent) => {
      if (evento.key === "Escape") {
        evento.preventDefault();
        void ocultarVentana();
      }
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, []);

  const ejecutarAccionPrincipal = (proyecto: Proyecto, ctrl: boolean) => {
    if (ctrl || accionEnter === "terminal") {
      void abrirTerminal(proyecto);
    } else if (accionEnter === "explorador") {
      void explorar(proyecto);
    } else {
      void abrir(proyecto);
    }
  };

  const alTeclearEnCampo = (evento: KeyboardEvent<HTMLInputElement>) => {
    if (evento.key === "ArrowDown") {
      evento.preventDefault();
      mover(1, proyectos.length);
    } else if (evento.key === "ArrowUp") {
      evento.preventDefault();
      mover(-1, proyectos.length);
    } else if (evento.key === "Enter") {
      evento.preventDefault();
      const proyecto = proyectos[indice];
      if (!proyecto) return;
      ejecutarAccionPrincipal(proyecto, evento.ctrlKey);
    }
  };

  const hayResultados = fase === "lista" && proyectos.length > 0;
  const textoAbrirEditor = editorDefecto
    ? t("lanzador.abrirConEditor", { nombre: editorDefecto.nombre })
    : "";

  return (
    <main className="flex min-h-0 flex-1 flex-col gap-[var(--island-gap)] px-3 pb-3">
      <IslaPanel as="section" className="shrink-0 p-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1.35fr_1fr]">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="buscador-proyectos"
              className="text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase"
            >
              {t("lanzador.buscarTitulo")}
            </label>
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--muted)]"
                aria-hidden="true"
              />
              <input
                id="buscador-proyectos"
                ref={campo}
                className="w-full rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--editor-bg)] py-2 pr-3 pl-9 text-[13px] text-[var(--fg)] placeholder:text-[var(--muted)] transition-colors duration-150 focus:border-[var(--accent)] focus:outline-none"
                type="search"
                placeholder={t("lanzador.buscarPlaceholder")}
                aria-label={t("lanzador.buscarAria")}
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={fase === "lista"}
                aria-controls="resultados-busqueda"
                aria-activedescendant={hayResultados ? `resultado-${indice}` : undefined}
                maxLength={200}
                autoComplete="off"
                value={consulta}
                onChange={(evento) => cambiarConsulta(evento.target.value)}
                onKeyDown={alTeclearEnCampo}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="filtro-raiz"
              className="text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase"
            >
              {t("lanzador.raizTitulo")}
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex min-w-0 flex-1 items-center">
                <FolderTree
                  className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--muted)]"
                  aria-hidden="true"
                />
                <select
                  id="filtro-raiz"
                  className="w-full truncate rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--editor-bg)] py-2 pr-3 pl-8 text-[13px] text-[var(--fg)] transition-colors duration-150 focus:border-[var(--accent)] focus:outline-none"
                  aria-label={t("lanzador.raizAria")}
                  value={raiz}
                  onChange={(evento) => cambiarRaiz(evento.target.value)}
                  onKeyDown={registrarInteraccionEnSelect}
                >
                  <option value="">{t("lanzador.todas")}</option>
                  {raices.map((raizDisponible) => (
                    <option
                      key={raizDisponible.ruta}
                      value={raizDisponible.ruta}
                      title={raizDisponible.ruta}
                    >
                      {etiquetaRaiz(raizDisponible.ruta)}
                    </option>
                  ))}
                </select>
              </div>
              <button
                className={CLASE_BOTON_SECUNDARIO}
                type="button"
                title={t("lanzador.gestionar")}
                aria-label={t("lanzador.gestionar")}
                onClick={alGestionar}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
                <span>{t("lanzador.gestionar")}</span>
              </button>
            </div>
          </div>
        </div>
      </IslaPanel>

      {aviso && (
        <div role="alert" className="shrink-0">
          <EstadoEtiqueta tipo="danger" texto={aviso} />
        </div>
      )}

      <IslaPanel as="section" className="flex-1">
        <IslaCabecera
          titulo={t("lanzador.resultadosTitulo")}
          contador={proyectos.length}
          icono={<FolderGit2 className="h-4 w-4" aria-hidden="true" />}
        />

        <div className="dm-scroll flex-1 overflow-y-auto p-2">
          {fase === "cargando" && (
            <p role="status" className="px-3 py-8 text-center text-[13px] text-[var(--muted)]">
              {t("lanzador.cargando")}
            </p>
          )}

          {fase === "error" && (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
              <EstadoEtiqueta tipo="danger" texto={t("lanzador.errorCarga")} />
              <button
                className={CLASE_BOTON_SECUNDARIO}
                type="button"
                onClick={() => void buscar(consulta, raiz)}
              >
                {t("comun.reintentar")}
              </button>
            </div>
          )}

          {fase === "lista" && proyectos.length === 0 && (
            <p className="px-3 py-10 text-center text-[13px] text-[var(--muted)]">
              {consulta ? t("lanzador.sinResultados") : t("lanzador.sinCarpetas")}
            </p>
          )}

          {hayResultados && (
            <ul
              id="resultados-busqueda"
              role="listbox"
              aria-label={t("lanzador.proyectosAria")}
              className="flex flex-col gap-1"
            >
              {proyectos.map((proyecto, posicion) => (
                <ProyectoFila
                  key={proyecto.ruta}
                  proyecto={proyecto}
                  posicion={posicion}
                  activo={posicion === indice}
                  editorDefecto={editorDefecto}
                  textoAbrirEditor={textoAbrirEditor}
                  textoTerminal={t("lanzador.terminal")}
                  textoAbrirTerminal={t("lanzador.abrirTerminal")}
                  textoExplorador={t("lanzador.explorador")}
                  textoAbrirExplorador={t("lanzador.abrirExplorador")}
                  alSeleccionar={seleccionar}
                  alAbrir={(p) => void abrir(p)}
                  alAbrirTerminal={(p) => void abrirTerminal(p)}
                  alExplorar={(p) => void explorar(p)}
                />
              ))}
            </ul>
          )}
        </div>
      </IslaPanel>

      <footer className="flex shrink-0 items-center justify-between px-1 text-[11px] text-[var(--muted)]">
        <span className="truncate">{t("lanzador.pista")}</span>
        <span className="dm-tabular hidden shrink-0 font-mono sm:inline">
          {proyectos.length > 0 ? `${indice + 1}/${proyectos.length}` : "0/0"}
        </span>
      </footer>
    </main>
  );
}
