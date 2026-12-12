import { CornerDownLeft, Globe, Palette, Sliders } from "lucide-react";
import type {
  AccionEnter,
  Ajustes,
  CambiosAjustes,
  Idioma,
  TemaPersonalizado,
  TemaPreferencia,
  Temas,
} from "../../api/tipos";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import type { Clave } from "../../i18n/textos";
import { EstadoEtiqueta } from "../../ui/EstadoEtiqueta";
import { IslaCabecera } from "../../ui/IslaCabecera";
import { IslaPanel } from "../../ui/IslaPanel";
import { VistaPreviaTema } from "./VistaPreviaTema";

interface SeccionAjustesProps {
  ajustes: Ajustes;
  temas: Temas;
  aviso: string;
  ocupado: boolean;
  alCambiar: (cambios: CambiosAjustes) => Promise<boolean>;
}

const IDIOMAS: { valor: Idioma; etiqueta: string }[] = [
  { valor: "es", etiqueta: "Español" },
  { valor: "en", etiqueta: "English" },
];

const BASES: { valor: TemaPreferencia; nombre: Clave; ayuda: Clave }[] = [
  { valor: "sistema", nombre: "ajustes.sistema", ayuda: "ajustes.sistemaAyuda" },
  { valor: "claro", nombre: "ajustes.claro", ayuda: "ajustes.claroAyuda" },
  { valor: "oscuro", nombre: "ajustes.oscuro", ayuda: "ajustes.oscuroAyuda" },
];

const ACCIONES_ENTER: { valor: AccionEnter; nombre: Clave }[] = [
  { valor: "editor", nombre: "ajustes.accionEditor" },
  { valor: "terminal", nombre: "ajustes.accionTerminal" },
  { valor: "explorador", nombre: "ajustes.accionExplorador" },
];

interface TarjetaTema {
  valor: TemaPreferencia;
  etiqueta: string;
  ayuda: string;
  personalizado?: TemaPersonalizado;
  deshabilitada?: boolean;
}

interface InterruptorRowProps {
  nombre: string;
  ayuda: string;
  checked: boolean;
  disabled: boolean;
  alCambiar: (valor: boolean) => void;
}

function InterruptorRow({ nombre, ayuda, checked, disabled, alCambiar }: InterruptorRowProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--line-strong)] bg-[var(--surface)] px-3.5 py-2.5">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-[var(--fg)]">{nombre}</p>
        <p className="text-xs text-[var(--muted)]">{ayuda}</p>
      </div>
      <span className="relative inline-flex shrink-0 items-center">
        <input
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          disabled={disabled}
          onChange={(evento) => alCambiar(evento.target.checked)}
        />
        <span
          aria-hidden="true"
          className="flex h-6 w-11 items-center rounded-[var(--radius-sm)] border border-[var(--line-strong)] bg-[var(--surface-2)] p-0.5 transition-colors duration-150 peer-checked:border-[var(--accent-strong)] peer-checked:bg-[var(--accent-strong)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--accent)]"
        >
          <span
            className={`h-4 w-4 rounded-[3px] bg-[var(--on-accent)] transition-transform duration-150 ${
              checked ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </span>
      </span>
    </label>
  );
}

export function SeccionAjustes({
  ajustes,
  temas,
  aviso,
  ocupado,
  alCambiar,
}: SeccionAjustesProps) {
  const { t } = useIdioma();
  const instalados = Object.entries(temas.personalizados);
  const idPersonalizado = ajustes.tema_personalizado ?? instalados[0]?.[0] ?? "";
  const personalizado = instalados.find(([id]) => id === idPersonalizado)?.[1];

  const tarjetas: TarjetaTema[] = [
    ...BASES.map((base) => ({
      valor: base.valor,
      etiqueta: t(base.nombre),
      ayuda: t(base.ayuda),
    })),
    {
      valor: "personalizado",
      etiqueta: personalizado?.nombre ?? t("ajustes.instalado"),
      ayuda: personalizado ? t("ajustes.temaImportado") : t("ajustes.temaFaltante"),
      personalizado,
      deshabilitada: !personalizado,
    },
  ];

  const elegirTema = (tarjeta: TarjetaTema) => {
    if (tarjeta.valor === "personalizado") {
      void alCambiar({
        tema: "personalizado",
        tema_personalizado: idPersonalizado || null,
      });
    } else {
      void alCambiar({ tema: tarjeta.valor, tema_personalizado: null });
    }
  };

  return (
    <div className="flex flex-col gap-4" aria-label={t("ajustes.aria")}>
      {aviso && (
        <div role="alert">
          <EstadoEtiqueta tipo="danger" texto={aviso} />
        </div>
      )}

      <IslaPanel as="section">
        <IslaCabecera
          titulo={t("ajustes.tema")}
          subtitulo={t("ajustes.temaAyuda")}
          icono={<Palette className="h-4 w-4" aria-hidden="true" />}
        />
        <fieldset disabled={ocupado} className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          {tarjetas.map((tarjeta) => {
            const activo = ajustes.tema === tarjeta.valor;
            return (
              <label
                key={tarjeta.valor}
                className={`flex flex-col gap-2.5 rounded-[var(--radius-lg)] border p-2.5 transition-colors duration-150 ${
                  tarjeta.deshabilitada
                    ? "cursor-not-allowed border-[var(--line)] bg-[var(--surface)]/50 opacity-55"
                    : activo
                      ? "cursor-pointer border-[var(--accent)] bg-[var(--accent-soft)]/30"
                      : "cursor-pointer border-[var(--line-strong)] bg-[var(--surface)] hover:bg-[var(--surface-2)]"
                }`}
              >
                <input
                  className="sr-only"
                  type="radio"
                  name="tema"
                  value={tarjeta.valor}
                  checked={activo}
                  disabled={tarjeta.deshabilitada}
                  onChange={() => elegirTema(tarjeta)}
                />
                <VistaPreviaTema tema={tarjeta.valor} personalizado={tarjeta.personalizado} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-[var(--fg)]">
                    {tarjeta.etiqueta}
                  </p>
                  <p className="truncate text-[11px] text-[var(--muted)]">{tarjeta.ayuda}</p>
                </div>
              </label>
            );
          })}
        </fieldset>
      </IslaPanel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <IslaPanel as="section">
          <IslaCabecera
            titulo={t("ajustes.idioma")}
            subtitulo={t("ajustes.idiomaAyuda")}
            icono={<Globe className="h-4 w-4" aria-hidden="true" />}
          />
          <fieldset disabled={ocupado} className="flex flex-wrap gap-2 p-4">
            {IDIOMAS.map(({ valor, etiqueta }) => {
              const activo = ajustes.idioma === valor;
              return (
                <label
                  key={valor}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border px-3.5 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    activo
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]/45 text-[var(--fg)]"
                      : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="idioma"
                    value={valor}
                    checked={activo}
                    onChange={() => void alCambiar({ idioma: valor })}
                    className="h-3.5 w-3.5 accent-[var(--accent-strong)]"
                  />
                  <span>{etiqueta}</span>
                </label>
              );
            })}
          </fieldset>
        </IslaPanel>

        <IslaPanel as="section">
          <IslaCabecera
            titulo={t("ajustes.accionEnter")}
            subtitulo={t("ajustes.accionEnterAyuda")}
            icono={<CornerDownLeft className="h-4 w-4" aria-hidden="true" />}
          />
          <fieldset disabled={ocupado} className="flex flex-wrap gap-2 p-4">
            {ACCIONES_ENTER.map(({ valor, nombre }) => {
              const activo = ajustes.accion_enter === valor;
              return (
                <label
                  key={valor}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border px-3 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    activo
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]/45 text-[var(--fg)]"
                      : "border-[var(--line-strong)] bg-[var(--surface)] text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="accion-enter"
                    value={valor}
                    checked={activo}
                    onChange={() => void alCambiar({ accion_enter: valor })}
                    className="h-3.5 w-3.5 accent-[var(--accent-strong)]"
                  />
                  <span>{t(nombre)}</span>
                </label>
              );
            })}
          </fieldset>
        </IslaPanel>
      </div>

      <IslaPanel as="section">
        <IslaCabecera
          titulo={t("ajustes.comportamiento")}
          icono={<Sliders className="h-4 w-4" aria-hidden="true" />}
        />
        <fieldset disabled={ocupado} className="flex flex-col gap-2.5 p-4">
          <InterruptorRow
            nombre={t("ajustes.ocultarFoco")}
            ayuda={t("ajustes.ocultarFocoAyuda")}
            checked={ajustes.ocultar_al_perder_foco}
            disabled={ocupado}
            alCambiar={(valor) => void alCambiar({ ocultar_al_perder_foco: valor })}
          />
          <InterruptorRow
            nombre={t("ajustes.animaciones")}
            ayuda={t("ajustes.animacionesAyuda")}
            checked={ajustes.animaciones}
            disabled={ocupado}
            alCambiar={(valor) => void alCambiar({ animaciones: valor })}
          />
        </fieldset>
      </IslaPanel>
    </div>
  );
}
