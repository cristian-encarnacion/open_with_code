import type {
  Ajustes,
  Biblioteca,
  CambiosAjustes,
  Editor,
  Metadatos,
  Proyecto,
  Temas,
} from "../api/tipos";
import {
  descargarJson,
  errorApp,
  estadoInicial,
  guardarEstado,
  leerEstado,
  listarProyectosEstado,
  normalizarTexto,
  seleccionarArchivoJson,
  type EstadoSimulado,
} from "./simulacionDatos";

type EscuchaEvento = () => void;
const escuchas = new Map<string, Set<EscuchaEvento>>();

export function suscribirEventoSimulado(nombre: string, cb: EscuchaEvento): () => void {
  const grupo = escuchas.get(nombre) ?? new Set<EscuchaEvento>();
  grupo.add(cb);
  escuchas.set(nombre, grupo);
  return () => {
    grupo.delete(cb);
  };
}

function emitirEventoSimulado(nombre: string): void {
  escuchas.get(nombre)?.forEach((cb) => cb());
}

function leerDatosLanzador(args: Record<string, unknown>): Editor {
  return {
    id: String(args.id ?? "").trim(),
    nombre: String(args.nombre ?? "").trim(),
    comando: String(args.comando ?? "").trim(),
    plantilla: (args.plantilla as string[]) ?? ["{path}"],
  };
}

function ejecutarLanzador(
  estado: EstadoSimulado,
  tipo: "editor" | "terminal",
  operacion: "listar" | "anadir" | "actualizar" | "quitar" | "elegir",
  args: Record<string, unknown>,
) {
  const lista = tipo === "editor" ? estado.biblioteca.editores : estado.biblioteca.terminales;
  const preferido = tipo === "editor" ? estado.ajustes.editor : estado.ajustes.terminal;
  const etiqueta = tipo === "editor" ? "editor" : "terminal";
  const responder = (elementos: Editor[], pref: string) =>
    tipo === "editor"
      ? { editores: elementos, preferido: pref }
      : { terminales: elementos, preferido: pref };

  if (operacion === "listar") return responder(lista, preferido);

  const id = String(args.id ?? "").trim();
  if (operacion === "anadir") {
    if (lista.some((item) => item.id === id)) {
      errorApp("validacion", `Ya existe un ${etiqueta} con ese id`);
    }
    lista.push(leerDatosLanzador(args));
  } else if (operacion === "actualizar") {
    const idx = lista.findIndex((item) => item.id === id);
    if (idx === -1) errorApp("validacion", `No existe ese ${etiqueta}`);
    lista[idx] = leerDatosLanzador(args);
  } else if (operacion === "quitar") {
    if (preferido === id) errorApp("validacion", `Elige otro ${etiqueta} antes de quitar este`);
    if (lista.length === 1) errorApp("validacion", `No se puede quitar el único ${etiqueta}`);
    const filtrados = lista.filter((item) => item.id !== id);
    if (tipo === "editor") estado.biblioteca.editores = filtrados;
    else estado.biblioteca.terminales = filtrados;
  } else if (operacion === "elegir") {
    if (tipo === "editor") estado.ajustes.editor = id;
    else estado.ajustes.terminal = id;
  }

  guardarEstado(estado);
  emitirEventoSimulado("ajustes_cambiados");
  return responder(
    tipo === "editor" ? estado.biblioteca.editores : estado.biblioteca.terminales,
    tipo === "editor" ? estado.ajustes.editor : estado.ajustes.terminal,
  );
}

export async function ejecutarSimulado(
  comando: string,
  args: Record<string, unknown> = {},
): Promise<unknown> {
  const estado = leerEstado();

  switch (comando) {
    case "leer_ajustes":
      return estado.ajustes;
    case "actualizar_ajustes": {
      const cambios = (args.cambios ?? {}) as CambiosAjustes;
      const siguientes = { ...estado.ajustes, ...cambios };
      if (siguientes.tema !== "personalizado") siguientes.tema_personalizado = null;
      estado.ajustes = siguientes;
      guardarEstado(estado);
      emitirEventoSimulado("ajustes_cambiados");
      return siguientes;
    }
    case "listar_raices":
      return estado.biblioteca.raices;
    case "listar_todos_proyectos":
      return listarProyectosEstado(estado, true);
    case "actualizar_metadatos": {
      const ruta = String(args.ruta ?? "");
      const metadatos = args.metadatos as Metadatos;
      estado.biblioteca.proyectos[ruta] = {
        nombre: null,
        etiquetas: [],
        categoria: null,
        editor: null,
        favorito: metadatos.favorito,
        oculto: metadatos.oculto,
      };
      guardarEstado(estado);
      emitirEventoSimulado("biblioteca_cambiada");
      const partes = ruta.split("/");
      const carpeta = partes[partes.length - 1] ?? ruta;
      return {
        ruta,
        nombre: carpeta,
        raiz: partes.slice(0, -1).join("/"),
        metadatos: estado.biblioteca.proyectos[ruta],
      } satisfies Proyecto;
    }
    case "anadir_raiz": {
      const candidatas = ["/home/dev/sandbox", "/home/dev/clientes", "/home/dev/laboratorio"];
      const nueva = candidatas.find(
        (ruta) => !estado.biblioteca.raices.some((r) => r.ruta === ruta),
      );
      if (!nueva) return null;
      estado.biblioteca.raices.push({ ruta: nueva });
      estado.proyectosPorRaiz[nueva] = ["demo-rust", "ui-kit"];
      guardarEstado(estado);
      emitirEventoSimulado("biblioteca_cambiada");
      return estado.biblioteca;
    }
    case "quitar_raiz": {
      const ruta = String(args.ruta ?? "");
      estado.biblioteca.raices = estado.biblioteca.raices.filter((r) => r.ruta !== ruta);
      guardarEstado(estado);
      emitirEventoSimulado("biblioteca_cambiada");
      return estado.biblioteca;
    }
    case "buscar_proyectos": {
      const consulta = normalizarTexto(String(args.consulta ?? ""));
      const raiz = args.raiz ? String(args.raiz) : null;
      const proyectos = listarProyectosEstado(estado, false).filter((p) => {
        if (raiz && p.raiz !== raiz) return false;
        return normalizarTexto(p.nombre).includes(consulta);
      });
      proyectos.sort((a, b) => {
        if (a.metadatos.favorito !== b.metadatos.favorito) {
          return a.metadatos.favorito ? -1 : 1;
        }
        const ia = estado.biblioteca.recientes.indexOf(a.ruta);
        const ib = estado.biblioteca.recientes.indexOf(b.ruta);
        const ra = ia === -1 ? Number.MAX_SAFE_INTEGER : ia;
        const rb = ib === -1 ? Number.MAX_SAFE_INTEGER : ib;
        return ra !== rb ? ra - rb : a.nombre.localeCompare(b.nombre);
      });
      return proyectos;
    }
    case "abrir_proyecto":
    case "abrir_proyecto_con_editor": {
      const ruta = String(args.ruta ?? "");
      estado.biblioteca.recientes = [
        ruta,
        ...estado.biblioteca.recientes.filter((r) => r !== ruta),
      ].slice(0, 12);
      guardarEstado(estado);
      emitirEventoSimulado("biblioteca_cambiada");
      return null;
    }
    case "abrir_terminal":
    case "abrir_explorador":
      return null;
    case "listar_editores":
      return ejecutarLanzador(estado, "editor", "listar", args);
    case "anadir_editor":
      return ejecutarLanzador(estado, "editor", "anadir", args);
    case "actualizar_editor":
      return ejecutarLanzador(estado, "editor", "actualizar", args);
    case "quitar_editor":
      return ejecutarLanzador(estado, "editor", "quitar", args);
    case "elegir_editor":
      return ejecutarLanzador(estado, "editor", "elegir", args);
    case "listar_terminales":
      return ejecutarLanzador(estado, "terminal", "listar", args);
    case "anadir_terminal":
      return ejecutarLanzador(estado, "terminal", "anadir", args);
    case "actualizar_terminal":
      return ejecutarLanzador(estado, "terminal", "actualizar", args);
    case "quitar_terminal":
      return ejecutarLanzador(estado, "terminal", "quitar", args);
    case "elegir_terminal":
      return ejecutarLanzador(estado, "terminal", "elegir", args);
    case "listar_temas":
      return estado.temas;
    case "importar_tema": {
      const texto = await seleccionarArchivoJson();
      if (!texto) return false;
      const datos = JSON.parse(texto) as {
        id?: string;
        nombre?: string;
        tokens?: Record<string, string>;
      };
      if (!datos.id || !datos.nombre) errorApp("validacion", "El archivo JSON no es válido");
      if (estado.temas.personalizados[datos.id]) {
        errorApp("validacion", "Ya existe un tema con ese id");
      }
      estado.temas.personalizados[datos.id] = {
        nombre: datos.nombre,
        tokens: datos.tokens ?? {},
      };
      guardarEstado(estado);
      emitirEventoSimulado("temas_cambiados");
      return true;
    }
    case "quitar_tema": {
      const id = String(args.id ?? "");
      delete estado.temas.personalizados[id];
      if (estado.ajustes.tema === "personalizado" && estado.ajustes.tema_personalizado === id) {
        estado.ajustes.tema = "oscuro";
        estado.ajustes.tema_personalizado = null;
      }
      guardarEstado(estado);
      emitirEventoSimulado("temas_cambiados");
      emitirEventoSimulado("ajustes_cambiados");
      return estado.temas;
    }
    case "exportar_datos": {
      descargarJson(
        "open-with-code.json",
        JSON.stringify(
          {
            version: 1,
            biblioteca: estado.biblioteca,
            ajustes: estado.ajustes,
            temas: estado.temas,
          },
          null,
          2,
        ),
      );
      return true;
    }
    case "importar_datos": {
      const texto = await seleccionarArchivoJson();
      if (!texto) return false;
      const respaldo = JSON.parse(texto) as {
        version?: number;
        biblioteca?: Biblioteca;
        ajustes?: Ajustes;
        temas?: Temas;
      };
      if (respaldo.version !== 1 || !respaldo.biblioteca || !respaldo.ajustes || !respaldo.temas) {
        errorApp("validacion", "La versión del respaldo no es compatible");
      }
      estado.biblioteca = respaldo.biblioteca;
      estado.ajustes = respaldo.ajustes;
      estado.temas = respaldo.temas;
      guardarEstado(estado);
      emitirEventoSimulado("biblioteca_cambiada");
      emitirEventoSimulado("ajustes_cambiados");
      emitirEventoSimulado("temas_cambiados");
      return true;
    }
    case "restablecer_datos": {
      guardarEstado(estadoInicial());
      emitirEventoSimulado("biblioteca_cambiada");
      emitirEventoSimulado("ajustes_cambiados");
      emitirEventoSimulado("temas_cambiados");
      return null;
    }
    default:
      errorApp("comando", `Comando desconocido: ${comando}`);
  }
}
