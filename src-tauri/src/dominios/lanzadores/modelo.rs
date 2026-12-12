use crate::dominios::validacion::validar_lanzador;
use crate::errores::Resultado;
use crate::puertos::Validar;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Editor {
    pub id: String,
    pub nombre: String,
    pub comando: String,
    pub plantilla: Vec<String>,
}

impl Default for Editor {
    fn default() -> Self {
        Self {
            id: "code".into(),
            nombre: "Visual Studio Code".into(),
            comando: "code".into(),
            plantilla: vec!["--new-window".into(), "{path}".into()],
        }
    }
}

impl Validar for Editor {
    fn validar(&self) -> Resultado<()> {
        validar_lanzador(
            &self.id,
            &self.nombre,
            &self.comando,
            &self.plantilla,
            "editor",
        )
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct PreferenciasEditor {
    pub editores: Vec<Editor>,
    pub preferido: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Terminal {
    pub id: String,
    pub nombre: String,
    pub comando: String,
    pub plantilla: Vec<String>,
}

impl Default for Terminal {
    fn default() -> Self {
        Self {
            id: "gnome-terminal".into(),
            nombre: "GNOME Terminal".into(),
            comando: "gnome-terminal".into(),
            plantilla: vec!["--working-directory".into(), "{path}".into()],
        }
    }
}

impl Validar for Terminal {
    fn validar(&self) -> Resultado<()> {
        validar_lanzador(
            &self.id,
            &self.nombre,
            &self.comando,
            &self.plantilla,
            "terminal",
        )
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct PreferenciasTerminal {
    pub terminales: Vec<Terminal>,
    pub preferido: String,
}
