import { createContext, useContext, useMemo, type ReactNode } from "react";
import type { Idioma } from "../api/tipos";
import { fijarIdioma } from "./idioma";
import { texto, type Clave } from "./textos";

type Traducir = (clave: Clave, valores?: Record<string, string | number>) => string;

interface ContextoIdioma {
  idioma: Idioma;
  t: Traducir;
}

const Contexto = createContext<ContextoIdioma | null>(null);

export function ProveedorIdioma({ idioma, children }: { idioma: Idioma; children: ReactNode }) {
  fijarIdioma(idioma);
  const valor = useMemo<ContextoIdioma>(
    () => ({ idioma, t: (clave, valores) => texto(idioma, clave, valores) }),
    [idioma],
  );
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useIdioma(): ContextoIdioma {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error("Falta el proveedor de idioma");
  return contexto;
}
