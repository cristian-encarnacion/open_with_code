use super::modelo::{Ajustes, CambiosAjustes, TemaPreferencia};
use crate::dominios::temas::Temas;
use crate::errores::{ErrorApp, Resultado};
use crate::puertos::{RepositorioBloques, Validar};

pub struct ServicioAjustes<'a, R: RepositorioBloques> {
    repositorio: &'a R,
}

impl<'a, R: RepositorioBloques> ServicioAjustes<'a, R> {
    pub fn new(repositorio: &'a R) -> Self {
        Self { repositorio }
    }

    pub fn leer(&self) -> Resultado<Ajustes> {
        Ok(self.repositorio.leer::<Ajustes>()?.datos)
    }

    pub fn actualizar(&self, cambios: CambiosAjustes) -> Resultado<Ajustes> {
        let mut ajustes = self.leer()?;
        if let Some(tema) = cambios.tema {
            ajustes.tema = tema;
        }
        if let Some(id) = cambios.tema_personalizado {
            ajustes.tema_personalizado = if id.is_empty() { None } else { Some(id) };
        }
        if ajustes.tema != TemaPreferencia::Personalizado {
            ajustes.tema_personalizado = None;
        } else {
            let temas = self.repositorio.leer::<Temas>()?.datos;
            let id = ajustes.tema_personalizado.as_deref().unwrap_or("");
            if !temas.personalizados.contains_key(id) {
                return Err(ErrorApp::nuevo(
                    "validacion",
                    "Elige un tema personalizado instalado",
                ));
            }
        }
        if let Some(valor) = cambios.ocultar_al_perder_foco {
            ajustes.ocultar_al_perder_foco = valor;
        }
        if let Some(valor) = cambios.animaciones {
            ajustes.animaciones = valor;
        }
        if let Some(valor) = cambios.configuracion_inicial {
            ajustes.configuracion_inicial = valor;
        }
        if let Some(idioma) = cambios.idioma {
            ajustes.idioma = idioma;
        }
        if let Some(valor) = cambios.accion_enter {
            ajustes.accion_enter = valor;
        }
        ajustes.validar()?;
        self.repositorio.escribir(&ajustes)?;
        Ok(ajustes)
    }
}
