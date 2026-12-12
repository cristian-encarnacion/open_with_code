import { useCallback, useEffect, useState } from "react";
import { textoError } from "../../api/errores";
import { escucharCambiosTemas } from "../../api/eventos";
import { importarTema, listarTemas, quitarTema } from "../../api/temas";
import type { Temas } from "../../api/tipos";

export function useTemas() {
  const [temas, setTemas] = useState<Temas>({ personalizados: {} });
  const [aviso, setAviso] = useState("");
  const [ocupado, setOcupado] = useState(false);

  const recargar = useCallback(async () => {
    try {
      setTemas(await listarTemas());
      setAviso("");
    } catch (error) {
      setAviso(textoError(error));
    }
  }, []);

  useEffect(() => {
    void recargar();
    let activo = true;
    let cancelar: (() => void) | undefined;

    void escucharCambiosTemas(() => {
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

  const importar = useCallback(async () => {
    setOcupado(true);
    setAviso("");
    try {
      const hecho = await importarTema();
      if (hecho) await recargar();
      return hecho;
    } catch (error) {
      setAviso(textoError(error));
      return false;
    } finally {
      setOcupado(false);
    }
  }, [recargar]);

  const quitar = useCallback(async (id: string) => {
    setOcupado(true);
    setAviso("");
    try {
      setTemas(await quitarTema(id));
      return true;
    } catch (error) {
      setAviso(textoError(error));
      return false;
    } finally {
      setOcupado(false);
    }
  }, []);

  return { temas, aviso, ocupado, recargar, importar, quitar };
}
