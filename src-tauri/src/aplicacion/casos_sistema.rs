use super::{Aplicacion, Salida};
use crate::dominios::ajustes::{Ajustes, CambiosAjustes, ServicioAjustes};
use crate::dominios::respaldo::ServicioRespaldo;
use crate::dominios::temas::{ServicioTemas, TemaImportado, Temas};
use crate::errores::Resultado;
use crate::puertos::{RepositorioBloques, Sistema};

impl<'a, R: RepositorioBloques, S: Sistema> Aplicacion<'a, R, S> {
    pub fn leer_ajustes(&self) -> Resultado<Ajustes> {
        ServicioAjustes::new(self.repositorio).leer()
    }

    pub fn actualizar_ajustes(&self, cambios: CambiosAjustes) -> Resultado<Salida<Ajustes>> {
        let ajustes = ServicioAjustes::new(self.repositorio).actualizar(cambios)?;
        Ok(Salida::con_eventos(ajustes, vec!["ajustes_cambiados"]))
    }

    pub fn listar_temas(&self) -> Resultado<Temas> {
        ServicioTemas::new(self.repositorio).listar()
    }

    pub fn importar_tema_json(&self, contenido: &str) -> Resultado<Salida<Temas>> {
        let importado: TemaImportado = serde_json::from_str(contenido)?;
        let temas = ServicioTemas::new(self.repositorio).importar(&importado)?;
        Ok(Salida::con_eventos(temas, vec!["temas_cambiados"]))
    }

    pub fn quitar_tema(&self, id: &str) -> Resultado<Salida<Temas>> {
        let temas = ServicioTemas::new(self.repositorio).quitar(id)?;
        Ok(Salida::con_eventos(
            temas,
            vec!["temas_cambiados", "ajustes_cambiados"],
        ))
    }

    pub fn serializar_respaldo(&self) -> Resultado<String> {
        ServicioRespaldo::new(self.repositorio).serializar()
    }

    pub fn importar_respaldo(&self, contenido: &str) -> Resultado<Salida<()>> {
        ServicioRespaldo::new(self.repositorio).importar(contenido)?;
        Ok(Salida::con_eventos(
            (),
            vec![
                "biblioteca_cambiada",
                "ajustes_cambiados",
                "temas_cambiados",
            ],
        ))
    }

    pub fn restablecer_datos(&self) -> Resultado<Salida<()>> {
        ServicioRespaldo::new(self.repositorio).restablecer()?;
        Ok(Salida::con_eventos(
            (),
            vec![
                "biblioteca_cambiada",
                "ajustes_cambiados",
                "temas_cambiados",
            ],
        ))
    }
}
