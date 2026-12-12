use crate::dominios::validacion::{campo_no_vacio, id_valido};
use crate::errores::{ErrorApp, Resultado};
use crate::puertos::{Bloque, Validar};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

const MAX_TOKENS: usize = 24;
const MAX_COLOR: usize = 32;

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct TemaImportado {
    pub id: String,
    pub nombre: String,
    #[serde(default)]
    pub tokens: BTreeMap<String, String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TemaPersonalizado {
    pub nombre: String,
    #[serde(default)]
    pub tokens: BTreeMap<String, String>,
}

impl Default for TemaPersonalizado {
    fn default() -> Self {
        Self {
            nombre: "Personalizado".into(),
            tokens: BTreeMap::new(),
        }
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize, Default)]
#[serde(default)]
pub struct Temas {
    pub personalizados: BTreeMap<String, TemaPersonalizado>,
}

fn validar_tokens(tokens: &BTreeMap<String, String>) -> Resultado<()> {
    if tokens.len() > MAX_TOKENS {
        return Err(ErrorApp::nuevo(
            "validacion",
            "El tema tiene demasiados colores",
        ));
    }
    for (clave, valor) in tokens {
        let nombre = clave.strip_prefix("--").ok_or_else(|| {
            ErrorApp::nuevo(
                "validacion",
                format!("El color {clave} no es una variable CSS"),
            )
        })?;
        if nombre.is_empty()
            || !nombre.chars().all(|caracter| {
                caracter.is_ascii_lowercase() || caracter.is_ascii_digit() || caracter == '-'
            })
        {
            return Err(ErrorApp::nuevo(
                "validacion",
                format!("El nombre del color {clave} no es válido"),
            ));
        }
        if valor.is_empty() || valor.chars().count() > MAX_COLOR || !es_color(valor) {
            return Err(ErrorApp::nuevo(
                "validacion",
                format!("El color {clave} no es válido"),
            ));
        }
    }
    Ok(())
}

fn es_color(valor: &str) -> bool {
    let limpio = valor.trim();
    let hex = limpio.strip_prefix('#');
    match hex {
        Some(hex) => {
            [3usize, 4, 6, 8].contains(&hex.len()) && hex.chars().all(|c| c.is_ascii_hexdigit())
        }
        None => false,
    }
}

impl Validar for TemaImportado {
    fn validar(&self) -> Resultado<()> {
        id_valido(&self.id, "El id del tema")?;
        campo_no_vacio(&self.nombre, "El nombre del tema")?;
        validar_tokens(&self.tokens)
    }
}

impl Validar for Temas {
    fn validar(&self) -> Resultado<()> {
        for (id, tema) in &self.personalizados {
            campo_no_vacio(id, "El id del tema")?;
            campo_no_vacio(&tema.nombre, "El nombre del tema")?;
            validar_tokens(&tema.tokens)?;
        }
        Ok(())
    }
}

impl Bloque for Temas {
    const NOMBRE: &'static str = "temas";
    const VERSION: u32 = 1;
}
