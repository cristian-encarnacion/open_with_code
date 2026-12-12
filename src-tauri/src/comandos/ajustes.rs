use super::despachar;
use crate::dominios::ajustes::{Ajustes, CambiosAjustes};
use crate::errores::Resultado;
use crate::estado::Estado;
use tauri::{AppHandle, State};

#[tauri::command]
pub fn leer_ajustes(estado: State<'_, Estado>) -> Resultado<Ajustes> {
    estado.app().leer_ajustes()
}

#[tauri::command]
pub fn actualizar_ajustes(
    app: AppHandle,
    estado: State<'_, Estado>,
    cambios: CambiosAjustes,
) -> Resultado<Ajustes> {
    despachar(&app, estado.app().actualizar_ajustes(cambios)?)
}
