use super::despachar;
use crate::errores::Resultado;
use crate::estado::Estado;
use tauri::{AppHandle, State};

#[tauri::command]
pub fn abrir_proyecto(app: AppHandle, estado: State<'_, Estado>, ruta: String) -> Resultado<()> {
    despachar(&app, estado.app().abrir_proyecto(&ruta)?)
}

#[tauri::command]
pub fn abrir_proyecto_con_editor(
    app: AppHandle,
    estado: State<'_, Estado>,
    ruta: String,
    id_editor: String,
) -> Resultado<()> {
    despachar(
        &app,
        estado.app().abrir_proyecto_con_editor(&ruta, &id_editor)?,
    )
}

#[tauri::command]
pub fn abrir_explorador(estado: State<'_, Estado>, ruta: String) -> Resultado<()> {
    estado.app().abrir_explorador(&ruta).map(|_| ())
}
