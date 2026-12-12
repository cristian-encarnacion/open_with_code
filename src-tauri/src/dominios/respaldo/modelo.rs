use crate::dominios::ajustes::{Ajustes, TemaPreferencia};
use crate::dominios::biblioteca::Biblioteca;
use crate::dominios::temas::Temas;
use crate::errores::{ErrorApp, Resultado};
use crate::puertos::Validar;
use serde::{Deserialize, Serialize};

pub const VERSION: u32 = 1;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Respaldo {
    pub version: u32,
    pub biblioteca: Biblioteca,
    pub ajustes: Ajustes,
    pub temas: Temas,
}

impl Validar for Respaldo {
    fn validar(&self) -> Resultado<()> {
        if self.version != VERSION {
            return Err(ErrorApp::nuevo(
                "version",
                "La versión del respaldo no es compatible",
            ));
        }
        self.biblioteca.validar()?;
        self.ajustes.validar()?;
        self.temas.validar()?;
        if self.ajustes.tema == TemaPreferencia::Personalizado {
            let id = self.ajustes.tema_personalizado.as_deref().unwrap_or("");
            if !self.temas.personalizados.contains_key(id) {
                return Err(ErrorApp::nuevo(
                    "validacion",
                    "El respaldo usa un tema personalizado que no incluye",
                ));
            }
        }
        Ok(())
    }
}
