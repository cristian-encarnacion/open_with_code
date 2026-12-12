use super::{Aplicacion, Salida};
use crate::dominios::biblioteca::{Biblioteca, Metadatos, Proyecto, Raiz, ServicioBiblioteca};
use crate::dominios::busqueda::ServicioBusqueda;
use crate::dominios::proyectos::ServicioProyectos;
use crate::errores::{ErrorApp, Resultado};
use crate::puertos::{RepositorioBloques, Sistema};
use std::path::Path;

const MAX_CONSULTA: usize = 200;

impl<'a, R: RepositorioBloques, S: Sistema> Aplicacion<'a, R, S> {
    pub fn listar_raices(&self) -> Resultado<Vec<Raiz>> {
        ServicioBiblioteca::new(self.repositorio, self.sistema).listar_raices()
    }

    pub fn listar_todos_proyectos(&self) -> Resultado<Vec<Proyecto>> {
        ServicioBiblioteca::new(self.repositorio, self.sistema).listar_todos_proyectos()
    }

    pub fn agregar_raiz(&self, ruta: &Path) -> Resultado<Salida<Biblioteca>> {
        let biblioteca = ServicioBiblioteca::new(self.repositorio, self.sistema).agregar_raiz(ruta)?;
        Ok(Salida::con_eventos(biblioteca, vec!["biblioteca_cambiada"]))
    }

    pub fn quitar_raiz(&self, ruta: &str) -> Resultado<Salida<Biblioteca>> {
        if ruta.trim().is_empty() {
            return Err(ErrorApp::nuevo("validacion", "Falta la ruta de la carpeta"));
        }
        let biblioteca = ServicioBiblioteca::new(self.repositorio, self.sistema)
            .quitar_raiz(Path::new(ruta))?;
        Ok(Salida::con_eventos(biblioteca, vec!["biblioteca_cambiada"]))
    }

    pub fn actualizar_metadatos(
        &self,
        ruta: &str,
        metadatos: Metadatos,
    ) -> Resultado<Salida<Proyecto>> {
        let proyecto = ServicioBiblioteca::new(self.repositorio, self.sistema)
            .actualizar_metadatos(ruta, metadatos)?;
        Ok(Salida::con_eventos(proyecto, vec!["biblioteca_cambiada"]))
    }

    pub fn buscar_proyectos(
        &self,
        consulta: &str,
        raiz: Option<&str>,
    ) -> Resultado<Vec<Proyecto>> {
        let limpia = consulta.trim();
        if limpia.chars().count() > MAX_CONSULTA {
            return Err(ErrorApp::nuevo(
                "validacion",
                "La búsqueda es demasiado larga",
            ));
        }
        ServicioBusqueda::new(self.repositorio, self.sistema).buscar_en(limpia, raiz)
    }

    pub fn abrir_proyecto(&self, ruta: &str) -> Resultado<Salida<()>> {
        let servicio = ServicioProyectos::new(self.repositorio, self.sistema);
        let apertura = servicio.preparar(ruta)?;
        servicio.abrir(&apertura)?;
        servicio.registrar_reciente(&apertura.ruta)?;
        Ok(Salida::con_eventos((), vec!["biblioteca_cambiada"]))
    }

    pub fn abrir_proyecto_con_editor(&self, ruta: &str, id_editor: &str) -> Resultado<Salida<()>> {
        let servicio = ServicioProyectos::new(self.repositorio, self.sistema);
        let apertura = servicio.preparar_con_editor(ruta, id_editor)?;
        servicio.abrir(&apertura)?;
        servicio.registrar_reciente(&apertura.ruta)?;
        Ok(Salida::con_eventos((), vec!["biblioteca_cambiada"]))
    }

    pub fn abrir_explorador(&self, ruta: &str) -> Resultado<Salida<()>> {
        let servicio = ServicioProyectos::new(self.repositorio, self.sistema);
        let apertura = servicio.preparar_explorador(ruta)?;
        servicio.abrir(&apertura)?;
        Ok(Salida::solo(()))
    }
}
