pub mod ajustes;
pub mod biblioteca;
pub mod busqueda;
pub mod editores;
pub mod proyectos;
pub mod respaldo;
pub mod temas;
pub mod terminales;

use crate::aplicacion::Salida;
use crate::errores::Resultado;
use crate::eventos::avisar;
use tauri::AppHandle;

pub(crate) fn despachar<T>(app: &AppHandle, salida: Salida<T>) -> Resultado<T> {
    for evento in salida.eventos {
        avisar(app, evento)?;
    }
    Ok(salida.dato)
}
