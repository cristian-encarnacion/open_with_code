use super::despachar;
use crate::dominios::lanzadores::PreferenciasEditor;
use crate::errores::Resultado;
use crate::estado::Estado;
use tauri::{AppHandle, State};

#[tauri::command]
pub fn listar_editores(estado: State<'_, Estado>) -> Resultado<PreferenciasEditor> {
    estado.app().listar_editores()
}

#[tauri::command]
pub fn anadir_editor(
    app: AppHandle,
    estado: State<'_, Estado>,
    id: String,
    nombre: String,
    comando: String,
    plantilla: Vec<String>,
) -> Resultado<PreferenciasEditor> {
    despachar(
        &app,
        estado
            .app()
            .anadir_editor(&id, &nombre, &comando, plantilla)?,
    )
}

#[tauri::command]
pub fn actualizar_editor(
    app: AppHandle,
    estado: State<'_, Estado>,
    id: String,
    nombre: String,
    comando: String,
    plantilla: Vec<String>,
) -> Resultado<PreferenciasEditor> {
    despachar(
        &app,
        estado
            .app()
            .actualizar_editor(&id, &nombre, &comando, plantilla)?,
    )
}

#[tauri::command]
pub fn quitar_editor(
    app: AppHandle,
    estado: State<'_, Estado>,
    id: String,
) -> Resultado<PreferenciasEditor> {
    despachar(&app, estado.app().quitar_editor(&id)?)
}

#[tauri::command]
pub fn elegir_editor(
    app: AppHandle,
    estado: State<'_, Estado>,
    id: String,
) -> Resultado<PreferenciasEditor> {
    despachar(&app, estado.app().elegir_editor(&id)?)
}
