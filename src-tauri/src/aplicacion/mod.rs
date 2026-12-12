mod casos_biblioteca;
mod casos_lanzadores;
mod casos_sistema;

use crate::puertos::{RepositorioBloques, Sistema};

/// Resultado de un caso de uso acompañado de los eventos de dominio emitidos.
#[derive(Debug, Clone)]
pub struct Salida<T> {
    pub dato: T,
    pub eventos: Vec<&'static str>,
}

impl<T> Salida<T> {
    pub(crate) fn solo(dato: T) -> Self {
        Self {
            dato,
            eventos: Vec::new(),
        }
    }

    pub(crate) fn con_eventos(dato: T, eventos: Vec<&'static str>) -> Self {
        Self { dato, eventos }
    }
}

/// Capa de Aplicación Única del monolito modular.
/// Orquesta todos los dominios sin depender de detalles de transporte (Tauri) ni SO concreto.
pub struct Aplicacion<'a, R: RepositorioBloques, S: Sistema> {
    pub(crate) repositorio: &'a R,
    pub(crate) sistema: &'a S,
}

impl<'a, R: RepositorioBloques, S: Sistema> Aplicacion<'a, R, S> {
    pub fn nueva(repositorio: &'a R, sistema: &'a S) -> Self {
        Self {
            repositorio,
            sistema,
        }
    }
}
