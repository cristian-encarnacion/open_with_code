use super::modelo::{Respaldo, VERSION as VERSION_RESPALDO};
use crate::dominios::ajustes::Ajustes;
use crate::dominios::biblioteca::Biblioteca;
use crate::dominios::temas::Temas;
use crate::errores::Resultado;
use crate::puertos::{RepositorioBloques, Validar};

pub struct ServicioRespaldo<'a, R: RepositorioBloques> {
    repositorio: &'a R,
}

impl<'a, R: RepositorioBloques> ServicioRespaldo<'a, R> {
    pub fn new(repositorio: &'a R) -> Self {
        Self { repositorio }
    }

    pub fn serializar(&self) -> Resultado<String> {
        let respaldo = Respaldo {
            version: VERSION_RESPALDO,
            biblioteca: self.repositorio.leer::<Biblioteca>()?.datos,
            ajustes: self.repositorio.leer::<Ajustes>()?.datos,
            temas: self.repositorio.leer::<Temas>()?.datos,
        };
        Ok(serde_json::to_string_pretty(&respaldo)?)
    }

    pub fn importar(&self, contenido: &str) -> Resultado<()> {
        let respaldo: Respaldo = serde_json::from_str(contenido)?;
        respaldo.validar()?;

        self.repositorio.escribir(&respaldo.biblioteca)?;
        self.repositorio.escribir(&respaldo.ajustes)?;
        self.repositorio.escribir(&respaldo.temas)?;
        Ok(())
    }

    pub fn restablecer(&self) -> Resultado<()> {
        self.repositorio.escribir(&Biblioteca::default())?;
        self.repositorio.escribir(&Ajustes::default())?;
        self.repositorio.escribir(&Temas::default())?;
        Ok(())
    }
}
