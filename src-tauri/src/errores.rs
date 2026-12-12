use serde::Serialize;
use std::fmt;
use std::io;

#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct ErrorApp {
    pub codigo: String,
    pub mensaje: String,
}

pub type Resultado<T> = Result<T, ErrorApp>;

impl ErrorApp {
    pub fn nuevo(codigo: &str, mensaje: impl Into<String>) -> Self {
        Self {
            codigo: codigo.to_owned(),
            mensaje: mensaje.into(),
        }
    }
}

impl fmt::Display for ErrorApp {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "{}: {}", self.codigo, self.mensaje)
    }
}

impl std::error::Error for ErrorApp {}

impl From<io::Error> for ErrorApp {
    fn from(error: io::Error) -> Self {
        Self::nuevo(
            "io",
            format!("No se pudo completar la operación ({})", error.kind()),
        )
    }
}

impl From<serde_json::Error> for ErrorApp {
    fn from(_error: serde_json::Error) -> Self {
        Self::nuevo("json", "El archivo JSON no es válido")
    }
}
