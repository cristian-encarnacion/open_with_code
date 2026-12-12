import { FolderGit2, FolderPlus, FolderTree } from "lucide-react";
import type { Metadatos, Proyecto, Raiz } from "../../api/tipos";
import { useIdioma } from "../../i18n/ProveedorIdioma";
import { CLASE_BOTON_PRIMARIO } from "../../ui/estilos";
import { IslaCabecera } from "../../ui/IslaCabecera";
import { IslaPanel } from "../../ui/IslaPanel";
import { ListaProyectos } from "./ListaProyectos";
import { ListaRaices } from "./ListaRaices";

interface SeccionBibliotecaProps {
  raices: Raiz[];
  proyectos: Proyecto[];
  ocupado: boolean;
  alAnadir: () => Promise<void>;
  alQuitar: (ruta: string) => Promise<void>;
  alGuardarMetadatos: (ruta: string, metadatos: Metadatos) => Promise<boolean>;
}

export function SeccionBiblioteca({
  raices,
  proyectos,
  ocupado,
  alAnadir,
  alQuitar,
  alGuardarMetadatos,
}: SeccionBibliotecaProps) {
  const { t } = useIdioma();

  return (
    <div className="flex flex-col gap-4">
      <IslaPanel as="section" ariaLabelledBy="titulo-raices">
        <IslaCabecera
          titulo={t("gestor.carpetasRaiz")}
          contador={raices.length}
          icono={<FolderTree className="h-4 w-4" aria-hidden="true" />}
          acciones={
            <button
              className={CLASE_BOTON_PRIMARIO}
              type="button"
              disabled={ocupado}
              onClick={() => void alAnadir()}
            >
              <FolderPlus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t("gestor.anadirCarpeta")}</span>
            </button>
          }
        />
        <div className="p-4">
          <ListaRaices raices={raices} ocupado={ocupado} alQuitar={(ruta) => void alQuitar(ruta)} />
        </div>
      </IslaPanel>

      <IslaPanel as="section" ariaLabelledBy="titulo-proyectos">
        <IslaCabecera
          titulo={t("gestor.proyectos")}
          contador={proyectos.length}
          icono={<FolderGit2 className="h-4 w-4" aria-hidden="true" />}
        />
        <div className="p-4">
          <ListaProyectos
            proyectos={proyectos}
            alGuardar={alGuardarMetadatos}
            ocupado={ocupado}
          />
        </div>
      </IslaPanel>
    </div>
  );
}
