import { useCallback, useEffect, useState } from "react";
import {
  actualizarEditor,
  anadirEditor,
  elegirEditor,
  listarEditores,
  quitarEditor,
} from "../../api/editores";
import { textoError } from "../../api/errores";
import type { DatosEditor, PreferenciasEditor } from "../../api/tipos";

type Fase = "cargando" | "lista" | "error";

export function useEditores() {
  const [preferencias, setPreferencias] = useState<PreferenciasEditor | null>(null);
  const [fase, setFase] = useState<Fase>("cargando");
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const recargar = useCallback(async () => {
    try {
      setPreferencias(await listarEditores());
      setAviso("");
      setFase("lista");
    } catch (error) {
      setAviso(textoError(error));
      setFase("error");
    }
  }, []);

  useEffect(() => {
    void recargar();
  }, [recargar]);

  const ejecutar = useCallback(
    async (accion: () => Promise<PreferenciasEditor>): Promise<boolean> => {
      setOcupado(true);
      try {
        setPreferencias(await accion());
        setAviso("");
        setFase("lista");
        return true;
      } catch (error) {
        setAviso(textoError(error));
        return false;
      } finally {
        setOcupado(false);
      }
    },
    [],
  );

  const anadir = useCallback(
    (datos: DatosEditor) => ejecutar(() => anadirEditor(datos)),
    [ejecutar],
  );
  const actualizar = useCallback(
    (datos: DatosEditor) => ejecutar(() => actualizarEditor(datos)),
    [ejecutar],
  );
  const elegir = useCallback(
    (id: string) => ejecutar(() => elegirEditor(id)),
    [ejecutar],
  );
  const quitar = useCallback(
    (id: string) => ejecutar(() => quitarEditor(id)),
    [ejecutar],
  );

  return { preferencias, fase, aviso, ocupado, recargar, anadir, actualizar, elegir, quitar };
}
