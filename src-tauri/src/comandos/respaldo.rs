use super::despachar;
use crate::errores::Resultado;
use crate::estado::Estado;
use crate::sistema;
use tauri::{AppHandle, State};

#[tauri::command]
pub async fn exportar_datos(app: AppHandle, estado: State<'_, Estado>) -> Resultado<bool> {
    let Some(ruta) = sistema::elegir_archivo_guardar(&app)? else {
        return Ok(false);
    };
    let contenido = estado.app().serializar_respaldo()?;
    sistema::escribir_texto(&ruta, &contenido)?;
    Ok(true)
}

#[tauri::command]
pub async fn importar_datos(app: AppHandle, estado: State<'_, Estado>) -> Resultado<bool> {
    let Some(ruta) = sistema::elegir_archivo_abrir(&app)? else {
        return Ok(false);
    };
    let contenido = sistema::leer_texto(&ruta)?;
    despachar(&app, estado.app().importar_respaldo(&contenido)?)?;
    Ok(true)
}

#[tauri::command]
pub async fn restablecer_datos(app: AppHandle, estado: State<'_, Estado>) -> Resultado<()> {
    despachar(&app, estado.app().restablecer_datos()?)
}
