import { Terminal } from "lucide-react";
import { useState } from "react";
import type { DatosTerminal } from "../../api/tipos";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import { CLASE_BOTON_SECUNDARIO } from "../../ui/estilos";
import { EstadoEtiqueta } from "../../ui/EstadoEtiqueta";
import { IslaCabecera } from "../../ui/IslaCabecera";
import { IslaPanel } from "../../ui/IslaPanel";
import { FormularioLanzador } from "./FormularioLanzador";
import { ListaLanzadores } from "./ListaLanzadores";
import { useTerminales } from "./useTerminales";

export function SeccionTerminales() {
  const { preferencias, fase, aviso, ocupado, recargar, anadir, actualizar, elegir, quitar } =
    useTerminales();
  const [editando, setEditando] = useState("");
  const { t } = useIdioma();

  const guardar = async (datos: DatosTerminal) => {
    const correcto = await (editando ? actualizar(datos) : anadir(datos));
    if (correcto) setEditando("");
    return correcto;
  };

  return (
    <IslaPanel as="section" ariaLabel={t("terminales.aria")}>
      <IslaCabecera
        titulo={t("terminales.preferido")}
        contador={preferencias?.terminales.length ?? 0}
        icono={<Terminal className="h-4 w-4" aria-hidden="true" />}
      />

      <div className="flex flex-col gap-4 p-4">
        {aviso && (
          <div role="alert">
            <EstadoEtiqueta tipo="danger" texto={aviso} />
          </div>
        )}

        {fase === "cargando" && (
          <p role="status" className="py-6 text-center text-[13px] text-[var(--muted)]">
            {t("terminales.cargando")}
          </p>
        )}

        {fase === "error" && (
          <div className="flex flex-col items-center gap-3 py-6">
            <EstadoEtiqueta tipo="danger" texto={t("terminales.errorCarga")} />
            <button className={CLASE_BOTON_SECUNDARIO} type="button" onClick={() => void recargar()}>
              {t("comun.reintentar")}
            </button>
          </div>
        )}

        {fase === "lista" && preferencias && (
          <>
            <ListaLanzadores
              nombreGrupo="terminal-preferido"
              elementos={preferencias.terminales}
              preferido={preferencias.preferido}
              ocupado={ocupado}
              claveEditarAria="terminales.editarAria"
              claveQuitarAria="terminales.quitarAria"
              alElegir={(id) => void elegir(id)}
              alEditar={setEditando}
              alQuitar={(id) => void quitar(id)}
            />

            {editando ? (
              <FormularioLanzador
                tipo="terminal"
                inicial={preferencias.terminales.find((terminal) => terminal.id === editando)}
                alGuardar={guardar}
                alCancelar={() => setEditando("")}
                ocupado={ocupado}
              />
            ) : (
              <FormularioLanzador tipo="terminal" alGuardar={guardar} ocupado={ocupado} />
            )}
          </>
        )}
      </div>
    </IslaPanel>
  );
}
