use super::despachar;
use crate::dominios::temas::Temas;
use crate::errores::Resultado;
use crate::estado::Estado;
use crate::sistema;
use tauri::{AppHandle, State};

#[tauri::command]
pub fn listar_temas(estado: State<'_, Estado>) -> Resultado<Temas> {
    estado.app().listar_temas()
}

#[tauri::command]
pub async fn importar_tema(app: AppHandle, estado: State<'_, Estado>) -> Resultado<bool> {
    let Some(ruta) = sistema::elegir_archivo_abrir(&app)? else {
        return Ok(false);
    };
    let contenido = sistema::leer_texto(&ruta)?;
    despachar(&app, estado.app().importar_tema_json(&contenido)?)?;
    Ok(true)
}

#[tauri::command]
pub fn quitar_tema(app: AppHandle, estado: State<'_, Estado>, id: String) -> Resultado<Temas> {
    despachar(&app, estado.app().quitar_tema(&id)?)
}
