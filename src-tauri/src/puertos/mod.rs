use crate::errores::Resultado;
use serde::de::DeserializeOwned;
use serde::Serialize;
use std::path::{Path, PathBuf};

/// Contrato de validación para entidades y agregados de dominio.
pub trait Validar {
    fn validar(&self) -> Resultado<()>;
}

/// Bloque persistible y versionado en almacenamiento.
pub trait Bloque: Serialize + DeserializeOwned + Default + Validar {
    const NOMBRE: &'static str;
    const VERSION: u32;
}

/// Resultado de lectura de un bloque persistido.
#[derive(Debug, Clone, PartialEq, Eq, Serialize)]
pub struct Lectura<T> {
    pub datos: T,
    pub recuperado: bool,
}

/// Puerto de persistencia de bloques (Dependency Inversion).
pub trait RepositorioBloques {
    fn leer<T: Bloque>(&self) -> Resultado<Lectura<T>>;
    fn escribir<T: Bloque>(&self, datos: &T) -> Resultado<()>;
}

/// Puerto del sistema operativo para directorios y procesos.
pub trait Sistema {
    fn existe_directorio(&self, ruta: &Path) -> bool;
    fn es_directorio(&self, ruta: &Path) -> bool;
    fn hijas(&self, ruta: &Path) -> Resultado<Vec<PathBuf>>;
    fn normalizar(&self, ruta: &Path) -> Resultado<PathBuf>;
    fn abrir(&self, comando: &str, argumentos: &[String]) -> Resultado<()>;
}
