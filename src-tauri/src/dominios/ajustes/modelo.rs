use crate::dominios::validacion::{campo_no_vacio, id_valido};
use crate::errores::{ErrorApp, Resultado};
use crate::puertos::{Bloque, Validar};
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Default, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct CambiosAjustes {
    pub tema: Option<TemaPreferencia>,
    /// Cadena vacía para quitar el tema personalizado activo.
    pub tema_personalizado: Option<String>,
    pub ocultar_al_perder_foco: Option<bool>,
    pub animaciones: Option<bool>,
    pub configuracion_inicial: Option<bool>,
    pub idioma: Option<Idioma>,
    pub accion_enter: Option<AccionEnter>,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
pub enum Idioma {
    #[default]
    #[serde(rename = "es")]
    Español,
    #[serde(rename = "en")]
    Inglés,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum TemaPreferencia {
    #[default]
    Sistema,
    Claro,
    Oscuro,
    Personalizado,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(rename_all = "snake_case")]
pub enum AccionEnter {
    #[default]
    Editor,
    Terminal,
    Explorador,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct Ajustes {
    pub tema: TemaPreferencia,
    #[serde(default)]
    pub tema_personalizado: Option<String>,
    pub ocultar_al_perder_foco: bool,
    pub animaciones: bool,
    pub configuracion_inicial: bool,
    pub idioma: Idioma,
    pub editor: String,
    pub terminal: String,
    #[serde(default)]
    pub accion_enter: AccionEnter,
}

impl Default for Ajustes {
    fn default() -> Self {
        Self {
            tema: TemaPreferencia::Sistema,
            tema_personalizado: None,
            ocultar_al_perder_foco: false,
            animaciones: true,
            configuracion_inicial: false,
            idioma: Idioma::Español,
            editor: "code".into(),
            terminal: "gnome-terminal".into(),
            accion_enter: AccionEnter::default(),
        }
    }
}

impl Validar for Ajustes {
    fn validar(&self) -> Resultado<()> {
        if self.tema == TemaPreferencia::Personalizado {
            let id = self
                .tema_personalizado
                .as_deref()
                .ok_or_else(|| ErrorApp::nuevo("validacion", "Falta el tema personalizado"))?;
            id_valido(id, "El tema personalizado")?;
        }
        campo_no_vacio(&self.editor, "El editor preferido")?;
        campo_no_vacio(&self.terminal, "El terminal preferido")?;
        Ok(())
    }
}

impl Bloque for Ajustes {
    const NOMBRE: &'static str = "ajustes";
    const VERSION: u32 = 1;
}
