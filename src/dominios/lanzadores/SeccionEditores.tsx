import { Code2 } from "lucide-react";
import { useState } from "react";
import type { DatosEditor } from "../../api/tipos";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import { CLASE_BOTON_SECUNDARIO } from "../../ui/estilos";
import { EstadoEtiqueta } from "../../ui/EstadoEtiqueta";
import { IslaCabecera } from "../../ui/IslaCabecera";
import { IslaPanel } from "../../ui/IslaPanel";
import { FormularioLanzador } from "./FormularioLanzador";
import { ListaLanzadores } from "./ListaLanzadores";
import { useEditores } from "./useEditores";

export function SeccionEditores() {
  const { preferencias, fase, aviso, ocupado, recargar, anadir, actualizar, elegir, quitar } =
    useEditores();
  const [editando, setEditando] = useState("");
  const { t } = useIdioma();

  const guardar = async (datos: DatosEditor) => {
    const correcto = await (editando ? actualizar(datos) : anadir(datos));
    if (correcto) setEditando("");
    return correcto;
  };

  return (
    <IslaPanel as="section" ariaLabel={t("editores.aria")}>
      <IslaCabecera
        titulo={t("editores.preferido")}
        contador={preferencias?.editores.length ?? 0}
        icono={<Code2 className="h-4 w-4" aria-hidden="true" />}
      />

      <div className="flex flex-col gap-4 p-4">
        {aviso && (
          <div role="alert">
            <EstadoEtiqueta tipo="danger" texto={aviso} />
          </div>
        )}

        {fase === "cargando" && (
          <p role="status" className="py-6 text-center text-[13px] text-[var(--muted)]">
            {t("editores.cargando")}
          </p>
        )}

        {fase === "error" && (
          <div className="flex flex-col items-center gap-3 py-6">
            <EstadoEtiqueta tipo="danger" texto={t("editores.errorCarga")} />
            <button className={CLASE_BOTON_SECUNDARIO} type="button" onClick={() => void recargar()}>
              {t("comun.reintentar")}
            </button>
          </div>
        )}

        {fase === "lista" && preferencias && (
          <>
            <ListaLanzadores
              nombreGrupo="editor-preferido"
              elementos={preferencias.editores}
              preferido={preferencias.preferido}
              ocupado={ocupado}
              claveEditarAria="editores.editarAria"
              claveQuitarAria="editores.quitarAria"
              alElegir={(id) => void elegir(id)}
              alEditar={setEditando}
              alQuitar={(id) => void quitar(id)}
            />

            {editando ? (
              <FormularioLanzador
                tipo="editor"
                inicial={preferencias.editores.find((editor) => editor.id === editando)}
                alGuardar={guardar}
                alCancelar={() => setEditando("")}
                ocupado={ocupado}
              />
            ) : (
              <FormularioLanzador tipo="editor" alGuardar={guardar} ocupado={ocupado} />
            )}
          </>
        )}
      </div>
    </IslaPanel>
  );
}
