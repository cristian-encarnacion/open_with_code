import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { listarRaices } from "../../api/biblioteca";
import { listarEditores } from "../../api/editores";
import { textoError } from "../../api/errores";
import { escucharCambiosAjustes, escucharCambiosBiblioteca } from "../../api/eventos";
import {
  abrirExplorador,
  abrirProyecto,
  buscarProyectos,
} from "../../api/proyectos";
import { abrirTerminal as invocarTerminal } from "../../api/terminales";
import type { Editor, Proyecto, Raiz } from "../../api/tipos";
import { alOcultarVentana, ocultarVentana } from "../../api/ventanas";
import { useAplicacion } from "../../aplicacion/AplicacionContexto";
import { useIdioma } from "../../i18n/ProveedorIdioma";

type Fase = "cargando" | "lista" | "error";

const RETARDO_BUSQUEDA_MS = 120;

export function useBusqueda() {
  const { notificar } = useAplicacion();
  const { t } = useIdioma();
  const [consulta, setConsulta] = useState("");
  const [raices, setRaices] = useState<Raiz[]>([]);
  const [editores, setEditores] = useState<Editor[]>([]);
  const [editorPreferido, setEditorPreferido] = useState("");
  const [raiz, setRaiz] = useState("");
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [indice, setIndice] = useState(0);
  const [fase, setFase] = useState<Fase>("cargando");
  const [aviso, setAviso] = useState("");
  const peticion = useRef(0);
  const temporizador = useRef<number | undefined>(undefined);
  const consultaActual = useRef("");
  const raizActual = useRef("");

  const buscar = useCallback(async (texto: string, carpeta = raizActual.current) => {
    const numero = ++peticion.current;
    consultaActual.current = texto;
    raizActual.current = carpeta;
    try {
      const resultados = await buscarProyectos(texto, carpeta || undefined);
      if (numero !== peticion.current) return;
      setProyectos(resultados);
      setIndice(0);
      setAviso("");
      setFase("lista");
    } catch (error) {
      if (numero !== peticion.current) return;
      setAviso(textoError(error));
      setFase("error");
    }
  }, []);

  useEffect(() => {
    return () => {
      if (temporizador.current !== undefined) {
        window.clearTimeout(temporizador.current);
      }
    };
  }, []);

  useEffect(() => {
    let activo = true;
    const cargarRaices = () => {
      void listarRaices()
        .then((lista) => {
          if (activo) setRaices(lista);
        })
        .catch((error) => {
          if (activo) setAviso(textoError(error));
        });
    };
    cargarRaices();
    let cancelar: (() => void) | undefined;
    void escucharCambiosBiblioteca(cargarRaices).then((desuscribir) => {
      if (activo) cancelar = desuscribir;
      else desuscribir();
    });
    return () => {
      activo = false;
      cancelar?.();
    };
  }, []);

  useEffect(() => {
    let activo = true;
    const cargar = () => {
      void listarEditores()
        .then((preferencias) => {
          if (activo) {
            setEditores(preferencias.editores);
            setEditorPreferido(preferencias.preferido);
          }
        })
        .catch((error) => {
          if (activo) setAviso(textoError(error));
        });
    };
    cargar();
    let cancelar: (() => void) | undefined;
    void escucharCambiosAjustes(cargar).then((desuscribir) => {
      if (activo) cancelar = desuscribir;
      else desuscribir();
    });
    return () => {
      activo = false;
      cancelar?.();
    };
  }, []);

  useEffect(() => {
    void buscar("");
    let activo = true;
    let cancelar: (() => void) | undefined;

    void escucharCambiosBiblioteca(() => {
      if (activo) void buscar(consultaActual.current, raizActual.current);
    }).then((desuscribir) => {
      if (activo) cancelar = desuscribir;
      else desuscribir();
    });

    return () => {
      activo = false;
      cancelar?.();
    };
  }, [buscar]);

  const reiniciar = useCallback(() => {
    if (temporizador.current !== undefined) {
      window.clearTimeout(temporizador.current);
      temporizador.current = undefined;
    }
    setConsulta("");
    setRaiz("");
    void buscar("", "");
  }, [buscar]);

  useEffect(() => alOcultarVentana(reiniciar), [reiniciar]);

  const cambiarConsulta = useCallback(
    (texto: string) => {
      setConsulta(texto);
      consultaActual.current = texto;
      if (temporizador.current !== undefined) {
        window.clearTimeout(temporizador.current);
      }
      if (!texto.trim()) {
        void buscar(texto);
        return;
      }
      temporizador.current = window.setTimeout(() => {
        void buscar(texto);
      }, RETARDO_BUSQUEDA_MS);
    },
    [buscar],
  );

  const cambiarRaiz = useCallback(
    (carpeta: string) => {
      if (temporizador.current !== undefined) {
        window.clearTimeout(temporizador.current);
        temporizador.current = undefined;
      }
      setRaiz(carpeta);
      void buscar(consultaActual.current, carpeta);
    },
    [buscar],
  );

  const mover = useCallback((paso: number, total: number) => {
    if (total === 0) return;
    setIndice((actual) => (actual + paso + total) % total);
  }, []);

  const seleccionar = useCallback((posicion: number) => {
    setIndice(posicion);
  }, []);

  const abrir = useCallback(
    async (proyecto: Proyecto) => {
      try {
        await abrirProyecto(proyecto.ruta);
        notificar("ok", t("lanzador.abiertoProyecto", { nombre: proyecto.nombre }));
        await ocultarVentana();
      } catch (error) {
        setAviso(textoError(error));
      }
    },
    [notificar, t],
  );

  const abrirTerminal = useCallback(
    async (proyecto: Proyecto) => {
      try {
        await invocarTerminal(proyecto.ruta);
        notificar("ok", t("lanzador.abiertoTerminal", { nombre: proyecto.nombre }));
        await ocultarVentana();
      } catch (error) {
        setAviso(textoError(error));
      }
    },
    [notificar, t],
  );

  const explorar = useCallback(
    async (proyecto: Proyecto) => {
      try {
        await abrirExplorador(proyecto.ruta);
        notificar("ok", t("lanzador.abiertoExplorador", { nombre: proyecto.nombre }));
        await ocultarVentana();
      } catch (error) {
        setAviso(textoError(error));
      }
    },
    [notificar, t],
  );

  const editorDefecto = useMemo(
    () => editores.find((editor) => editor.id === editorPreferido) ?? editores[0] ?? null,
    [editores, editorPreferido],
  );

  return {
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
  };
}
