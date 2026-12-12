use crate::dominios::lanzadores::{Editor, Terminal};
use crate::errores::{ErrorApp, Resultado};
use crate::puertos::{Bloque, Validar};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};
use std::path::PathBuf;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Default)]
pub struct Raiz {
    pub ruta: PathBuf,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Proyecto {
    pub ruta: PathBuf,
    pub nombre: String,
    pub raiz: PathBuf,
    #[serde(default)]
    pub metadatos: Metadatos,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Default)]
pub struct Metadatos {
    #[serde(default)]
    pub nombre: Option<String>,
    #[serde(default)]
    pub etiquetas: Vec<String>,
    #[serde(default)]
    pub categoria: Option<String>,
    #[serde(default)]
    pub favorito: bool,
    #[serde(default)]
    pub editor: Option<String>,
    #[serde(default)]
    pub oculto: bool,
}

impl Validar for Metadatos {
    fn validar(&self) -> Resultado<()> {
        const MAX_NOMBRE: usize = 120;
        const MAX_CATEGORIA: usize = 60;
        const MAX_ETIQUETAS: usize = 12;
        const MAX_ETIQUETA: usize = 40;
        const MAX_EDITOR: usize = 64;

        if self
            .nombre
            .as_ref()
            .is_some_and(|nombre| nombre.chars().count() > MAX_NOMBRE)
        {
            return Err(ErrorApp::nuevo(
                "validacion",
                "El nombre es demasiado largo",
            ));
        }
        if self
            .categoria
            .as_ref()
            .is_some_and(|categoria| categoria.chars().count() > MAX_CATEGORIA)
        {
            return Err(ErrorApp::nuevo(
                "validacion",
                "La categoría es demasiado larga",
            ));
        }
        if self.etiquetas.len() > MAX_ETIQUETAS
            || self
                .etiquetas
                .iter()
                .any(|etiqueta| etiqueta.chars().count() > MAX_ETIQUETA)
        {
            return Err(ErrorApp::nuevo(
                "validacion",
                "Las etiquetas son demasiado largas o demasiadas",
            ));
        }
        if let Some(editor) = &self.editor {
            if editor.is_empty() || editor.chars().count() > MAX_EDITOR {
                return Err(ErrorApp::nuevo(
                    "validacion",
                    "El id del editor no es válido",
                ));
            }
        }
        Ok(())
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(default)]
pub struct Biblioteca {
    pub raices: Vec<Raiz>,
    pub proyectos: BTreeMap<String, Metadatos>,
    pub editores: Vec<Editor>,
    pub terminales: Vec<Terminal>,
    #[serde(default)]
    pub recientes: Vec<String>,
}

impl Default for Biblioteca {
    fn default() -> Self {
        Self {
            raices: Vec::new(),
            proyectos: BTreeMap::new(),
            editores: vec![Editor::default()],
            terminales: vec![Terminal::default()],
            recientes: Vec::new(),
        }
    }
}

impl Validar for Biblioteca {
    fn validar(&self) -> Resultado<()> {
        let mut rutas = BTreeSet::new();
        for raiz in &self.raices {
            if raiz.ruta.as_os_str().is_empty() {
                return Err(ErrorApp::nuevo("validacion", "Hay una raíz sin ruta"));
            }
            if !rutas.insert(&raiz.ruta) {
                return Err(ErrorApp::nuevo("validacion", "Hay raíces repetidas"));
            }
        }

        let mut ids = BTreeSet::new();
        for editor in &self.editores {
            editor.validar()?;
            if !ids.insert(&editor.id) {
                return Err(ErrorApp::nuevo("validacion", "Hay editores repetidos"));
            }
        }

        ids.clear();
        for terminal in &self.terminales {
            terminal.validar()?;
            if !ids.insert(&terminal.id) {
                return Err(ErrorApp::nuevo("validacion", "Hay terminales repetidos"));
            }
        }
        Ok(())
    }
}

impl Bloque for Biblioteca {
    const NOMBRE: &'static str = "biblioteca";
    const VERSION: u32 = 1;
}
