use super::modelo::{TemaImportado, TemaPersonalizado, Temas};
use crate::dominios::ajustes::{Ajustes, TemaPreferencia};
use crate::errores::{ErrorApp, Resultado};
use crate::puertos::{RepositorioBloques, Validar};

pub struct ServicioTemas<'a, R: RepositorioBloques> {
    repositorio: &'a R,
}

impl<'a, R: RepositorioBloques> ServicioTemas<'a, R> {
    pub fn new(repositorio: &'a R) -> Self {
        Self { repositorio }
    }

    pub fn listar(&self) -> Resultado<Temas> {
        Ok(self.repositorio.leer::<Temas>()?.datos)
    }

    pub fn importar(&self, importado: &TemaImportado) -> Resultado<Temas> {
        importado.validar()?;
        let mut temas = self.listar()?;
        if temas.personalizados.contains_key(&importado.id) {
            return Err(ErrorApp::nuevo(
                "validacion",
                "Ya existe un tema con ese id",
            ));
        }
        temas.personalizados.insert(
            importado.id.clone(),
            TemaPersonalizado {
                nombre: importado.nombre.clone(),
                tokens: importado.tokens.clone(),
            },
        );
        temas.validar()?;
        self.repositorio.escribir(&temas)?;
        Ok(temas)
    }

    pub fn quitar(&self, id: &str) -> Resultado<Temas> {
        let mut temas = self.listar()?;
        if temas.personalizados.remove(id).is_none() {
            return Err(ErrorApp::nuevo("validacion", "No existe ese tema"));
        }
        temas.validar()?;
        self.repositorio.escribir(&temas)?;

        let mut ajustes = self.repositorio.leer::<Ajustes>()?.datos;
        if ajustes.tema == TemaPreferencia::Personalizado
            && ajustes.tema_personalizado.as_deref() == Some(id)
        {
            ajustes.tema = TemaPreferencia::Sistema;
            ajustes.tema_personalizado = None;
            ajustes.validar()?;
            self.repositorio.escribir(&ajustes)?;
        }
        Ok(temas)
    }
}
