use super::{Aplicacion, Salida};
use crate::dominios::lanzadores::{
    PreferenciasEditor, PreferenciasTerminal, ServicioEditores, ServicioTerminales,
};
use crate::dominios::proyectos::ServicioProyectos;
use crate::errores::Resultado;
use crate::puertos::{RepositorioBloques, Sistema};

impl<'a, R: RepositorioBloques, S: Sistema> Aplicacion<'a, R, S> {
    pub fn listar_editores(&self) -> Resultado<PreferenciasEditor> {
        ServicioEditores::new(self.repositorio).listar()
    }

    pub fn anadir_editor(
        &self,
        id: &str,
        nombre: &str,
        comando: &str,
        plantilla: Vec<String>,
    ) -> Resultado<Salida<PreferenciasEditor>> {
        let res = ServicioEditores::new(self.repositorio).anadir(id, nombre, comando, plantilla)?;
        Ok(Salida::con_eventos(res, vec!["ajustes_cambiados"]))
    }

    pub fn actualizar_editor(
        &self,
        id: &str,
        nombre: &str,
        comando: &str,
        plantilla: Vec<String>,
    ) -> Resultado<Salida<PreferenciasEditor>> {
        let res =
            ServicioEditores::new(self.repositorio).actualizar(id, nombre, comando, plantilla)?;
        Ok(Salida::con_eventos(res, vec!["ajustes_cambiados"]))
    }

    pub fn quitar_editor(&self, id: &str) -> Resultado<Salida<PreferenciasEditor>> {
        let res = ServicioEditores::new(self.repositorio).quitar(id)?;
        Ok(Salida::con_eventos(res, vec!["ajustes_cambiados"]))
    }

    pub fn elegir_editor(&self, id: &str) -> Resultado<Salida<PreferenciasEditor>> {
        let res = ServicioEditores::new(self.repositorio).elegir(id)?;
        Ok(Salida::con_eventos(res, vec!["ajustes_cambiados"]))
    }

    pub fn listar_terminales(&self) -> Resultado<PreferenciasTerminal> {
        ServicioTerminales::new(self.repositorio).listar()
    }

    pub fn anadir_terminal(
        &self,
        id: &str,
        nombre: &str,
        comando: &str,
        plantilla: Vec<String>,
    ) -> Resultado<Salida<PreferenciasTerminal>> {
        let res =
            ServicioTerminales::new(self.repositorio).anadir(id, nombre, comando, plantilla)?;
        Ok(Salida::con_eventos(res, vec!["ajustes_cambiados"]))
    }

    pub fn actualizar_terminal(
        &self,
        id: &str,
        nombre: &str,
        comando: &str,
        plantilla: Vec<String>,
    ) -> Resultado<Salida<PreferenciasTerminal>> {
        let res =
            ServicioTerminales::new(self.repositorio).actualizar(id, nombre, comando, plantilla)?;
        Ok(Salida::con_eventos(res, vec!["ajustes_cambiados"]))
    }

    pub fn quitar_terminal(&self, id: &str) -> Resultado<Salida<PreferenciasTerminal>> {
        let res = ServicioTerminales::new(self.repositorio).quitar(id)?;
        Ok(Salida::con_eventos(res, vec!["ajustes_cambiados"]))
    }

    pub fn elegir_terminal(&self, id: &str) -> Resultado<Salida<PreferenciasTerminal>> {
        let res = ServicioTerminales::new(self.repositorio).elegir(id)?;
        Ok(Salida::con_eventos(res, vec!["ajustes_cambiados"]))
    }

    pub fn abrir_terminal(&self, ruta: &str) -> Resultado<()> {
        let servicio = ServicioProyectos::new(self.repositorio, self.sistema);
        let apertura = servicio.preparar_terminal(ruta)?;
        servicio.abrir(&apertura)
    }
}
