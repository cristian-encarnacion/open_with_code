import { useCallback, useEffect, useState } from "react";
import { textoError } from "../../api/errores";
import {
  actualizarTerminal,
  anadirTerminal,
  elegirTerminal,
  listarTerminales,
  quitarTerminal,
} from "../../api/terminales";
import type { DatosTerminal, PreferenciasTerminal } from "../../api/tipos";

type Fase = "cargando" | "lista" | "error";

export function useTerminales() {
  const [preferencias, setPreferencias] = useState<PreferenciasTerminal | null>(null);
  const [fase, setFase] = useState<Fase>("cargando");
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const recargar = useCallback(async () => {
    try {
      setPreferencias(await listarTerminales());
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
    async (accion: () => Promise<PreferenciasTerminal>): Promise<boolean> => {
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
    (datos: DatosTerminal) => ejecutar(() => anadirTerminal(datos)),
    [ejecutar],
  );
  const actualizar = useCallback(
    (datos: DatosTerminal) => ejecutar(() => actualizarTerminal(datos)),
    [ejecutar],
  );
  const elegir = useCallback(
    (id: string) => ejecutar(() => elegirTerminal(id)),
    [ejecutar],
  );
  const quitar = useCallback(
    (id: string) => ejecutar(() => quitarTerminal(id)),
    [ejecutar],
  );

  return { preferencias, fase, aviso, ocupado, recargar, anadir, actualizar, elegir, quitar };
}
