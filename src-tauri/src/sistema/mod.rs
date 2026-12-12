mod linux;

pub use crate::puertos::Sistema;
pub use linux::{
    elegir_archivo_abrir, elegir_archivo_guardar, elegir_carpeta, escribir_texto, leer_texto, Linux,
};
