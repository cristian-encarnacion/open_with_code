import { useCallback, useEffect, useState } from "react";
import {
  actualizarMetadatos,
  anadirRaiz,
  listarProyectosGestor,
  listarRaices,
  quitarRaiz,
} from "../../api/biblioteca";
import { textoError } from "../../api/errores";
import { escucharCambiosBiblioteca } from "../../api/eventos";
import type { Metadatos, Proyecto, Raiz } from "../../api/tipos";

type Fase = "cargando" | "lista" | "error";

export function useBiblioteca() {
  const [raices, setRaices] = useState<Raiz[]>([]);
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [fase, setFase] = useState<Fase>("cargando");
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const recargar = useCallback(async () => {
    try {
      const [nuevasRaices, nuevosProyectos] = await Promise.all([
        listarRaices(),
        listarProyectosGestor(),
      ]);
      setRaices(nuevasRaices);
      setProyectos(nuevosProyectos);
      setAviso("");
      setFase("lista");
    } catch (error) {
      setAviso(textoError(error));
      setFase("error");
    }
  }, []);

  useEffect(() => {
    void recargar();
    let activo = true;
    let cancelar: (() => void) | undefined;

    void escucharCambiosBiblioteca(() => {
      if (activo) void recargar();
    }).then((desuscribir) => {
      if (activo) cancelar = desuscribir;
      else desuscribir();
    });

    return () => {
      activo = false;
      cancelar?.();
    };
  }, [recargar]);

  const anadir = useCallback(async () => {
    setOcupado(true);
    try {
      await anadirRaiz();
      await recargar();
    } catch (error) {
      setAviso(textoError(error));
    } finally {
      setOcupado(false);
    }
  }, [recargar]);

  const quitar = useCallback(
    async (ruta: string) => {
      setOcupado(true);
      try {
        await quitarRaiz(ruta);
        await recargar();
      } catch (error) {
        setAviso(textoError(error));
      } finally {
        setOcupado(false);
      }
    },
    [recargar],
  );

  const guardarMetadatos = useCallback(
    async (ruta: string, metadatos: Metadatos): Promise<boolean> => {
      setOcupado(true);
      try {
        await actualizarMetadatos(ruta, metadatos);
        await recargar();
        setAviso("");
        return true;
      } catch (error) {
        setAviso(textoError(error));
        return false;
      } finally {
        setOcupado(false);
      }
    },
    [recargar],
  );

  return {
    raices,
    proyectos,
    fase,
    aviso,
    ocupado,
    recargar,
    anadir,
    quitar,
    guardarMetadatos,
  };
}
