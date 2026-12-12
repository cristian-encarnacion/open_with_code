use super::despachar;
use crate::dominios::lanzadores::PreferenciasTerminal;
use crate::errores::Resultado;
use crate::estado::Estado;
use tauri::{AppHandle, State};

#[tauri::command]
pub fn listar_terminales(estado: State<'_, Estado>) -> Resultado<PreferenciasTerminal> {
    estado.app().listar_terminales()
}

#[tauri::command]
pub fn anadir_terminal(
    app: AppHandle,
    estado: State<'_, Estado>,
    id: String,
    nombre: String,
    comando: String,
    plantilla: Vec<String>,
) -> Resultado<PreferenciasTerminal> {
    despachar(
        &app,
        estado
            .app()
            .anadir_terminal(&id, &nombre, &comando, plantilla)?,
    )
}

#[tauri::command]
pub fn actualizar_terminal(
    app: AppHandle,
    estado: State<'_, Estado>,
    id: String,
    nombre: String,
    comando: String,
    plantilla: Vec<String>,
) -> Resultado<PreferenciasTerminal> {
    despachar(
        &app,
        estado
            .app()
            .actualizar_terminal(&id, &nombre, &comando, plantilla)?,
    )
}

#[tauri::command]
pub fn quitar_terminal(
    app: AppHandle,
    estado: State<'_, Estado>,
    id: String,
) -> Resultado<PreferenciasTerminal> {
    despachar(&app, estado.app().quitar_terminal(&id)?)
}

#[tauri::command]
pub fn elegir_terminal(
    app: AppHandle,
    estado: State<'_, Estado>,
    id: String,
) -> Resultado<PreferenciasTerminal> {
    despachar(&app, estado.app().elegir_terminal(&id)?)
}

#[tauri::command]
pub fn abrir_terminal(estado: State<'_, Estado>, ruta: String) -> Resultado<()> {
    estado.app().abrir_terminal(&ruta)
}
