import { Plus, Save } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import type { DatosEditor } from "../../api/tipos";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import {
  CLASE_BOTON_PRIMARIO,
  CLASE_BOTON_SECUNDARIO,
  CLASE_CAMPO,
} from "../../ui/estilos";
import { EstadoEtiqueta } from "../../ui/EstadoEtiqueta";

export type DatosLanzador = DatosEditor;

interface FormularioLanzadorProps {
  tipo: "editor" | "terminal";
  alGuardar: (datos: DatosLanzador) => Promise<boolean>;
  alCancelar?: () => void;
  ocupado: boolean;
  inicial?: DatosLanzador;
}

const CONFIG = {
  editor: {
    plantillaInicial: "--new-window\n{path}",
    placeholderId: "zed",
    placeholderNombre: "Zed",
    placeholderComando: "zed",
    claveAnadir: "form.anadirEditor" as const,
  },
  terminal: {
    plantillaInicial: "--working-directory\n{path}",
    placeholderId: "alacritty",
    placeholderNombre: "Alacritty",
    placeholderComando: "alacritty",
    claveAnadir: "form.anadirTerminal" as const,
  },
};

export function FormularioLanzador({
  tipo,
  alGuardar,
  alCancelar,
  ocupado,
  inicial,
}: FormularioLanzadorProps) {
  const cfg = CONFIG[tipo];
  const [id, setId] = useState(inicial?.id ?? "");
  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [comando, setComando] = useState(inicial?.comando ?? "");
  const [plantilla, setPlantilla] = useState(
    inicial?.plantilla.join("\n") ?? cfg.plantillaInicial,
  );
  const [error, setError] = useState(false);
  const editando = Boolean(inicial);
  const { t } = useIdioma();

  useEffect(() => {
    setId(inicial?.id ?? "");
    setNombre(inicial?.nombre ?? "");
    setComando(inicial?.comando ?? "");
    setPlantilla(inicial?.plantilla.join("\n") ?? cfg.plantillaInicial);
    setError(false);
  }, [inicial, cfg.plantillaInicial]);

  const enviar = async (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const argumentos = plantilla
      .split(/\r?\n/)
      .map((linea) => linea.trim())
      .filter(Boolean);
    if (!argumentos.includes("{path}")) {
      setError(true);
      return;
    }

    setError(false);
    const correcto = await alGuardar({
      id,
      nombre,
      comando,
      plantilla: argumentos,
    });
    if (correcto && !editando) {
      setId("");
      setNombre("");
      setComando("");
      setPlantilla(cfg.plantillaInicial);
    }
  };

  return (
    <form
      onSubmit={(evento) => void enviar(evento)}
      className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[var(--line-strong)] bg-[var(--surface)] p-4"
    >
      <h3 className="text-sm font-semibold text-[var(--fg)]">
        {editando ? t("form.editar", { nombre: inicial?.nombre ?? "" }) : t(cfg.claveAnadir)}
      </h3>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase">
            {t("form.identificador")}
          </span>
          <input
            className={`${CLASE_CAMPO} font-mono`}
            value={id}
            onChange={(evento) => setId(evento.target.value)}
            placeholder={cfg.placeholderId}
            maxLength={64}
            required
            readOnly={editando}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase">
            {t("form.nombre")}
          </span>
          <input
            className={CLASE_CAMPO}
            value={nombre}
            onChange={(evento) => setNombre(evento.target.value)}
            placeholder={cfg.placeholderNombre}
            maxLength={120}
            required
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase">
            {t("form.comando")}
          </span>
          <input
            className={`${CLASE_CAMPO} font-mono`}
            value={comando}
            onChange={(evento) => setComando(evento.target.value)}
            placeholder={cfg.placeholderComando}
            maxLength={120}
            required
          />
        </label>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-[11px] font-semibold tracking-wider text-[var(--muted)] uppercase">
          {t("form.argumentos")}
        </span>
        <textarea
          className={`${CLASE_CAMPO} font-mono`}
          value={plantilla}
          onChange={(evento) => setPlantilla(evento.target.value)}
          rows={3}
          aria-describedby={error ? "error-plantilla" : undefined}
          required
        />
      </label>

      {error && (
        <div id="error-plantilla" role="alert">
          <EstadoEtiqueta tipo="danger" texto={t("form.plantillaError")} />
        </div>
      )}

      <div className="flex items-center justify-end gap-2 border-t border-[var(--line)] pt-3">
        {alCancelar && (
          <button className={CLASE_BOTON_SECUNDARIO} type="button" onClick={alCancelar}>
            {t("comun.cancelar")}
          </button>
        )}
        <button className={CLASE_BOTON_PRIMARIO} type="submit" disabled={ocupado}>
          {editando ? (
            <>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("comun.guardarCambios")}</span>
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t(cfg.claveAnadir)}</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}
