use super::despachar;
use crate::dominios::biblioteca::{Biblioteca, Metadatos, Proyecto, Raiz};
use crate::errores::Resultado;
use crate::estado::Estado;
use crate::sistema;
use tauri::{AppHandle, State};

#[tauri::command]
pub async fn listar_raices(estado: State<'_, Estado>) -> Resultado<Vec<Raiz>> {
    estado.app().listar_raices()
}

#[tauri::command]
pub async fn listar_todos_proyectos(estado: State<'_, Estado>) -> Resultado<Vec<Proyecto>> {
    estado.app().listar_todos_proyectos()
}

#[tauri::command]
pub async fn actualizar_metadatos(
    app: AppHandle,
    estado: State<'_, Estado>,
    ruta: String,
    metadatos: Metadatos,
) -> Resultado<Proyecto> {
    despachar(&app, estado.app().actualizar_metadatos(&ruta, metadatos)?)
}

#[tauri::command]
pub async fn anadir_raiz(
    app: AppHandle,
    estado: State<'_, Estado>,
) -> Resultado<Option<Biblioteca>> {
    let Some(carpeta) = sistema::elegir_carpeta(&app)? else {
        return Ok(None);
    };
    let biblioteca = despachar(&app, estado.app().agregar_raiz(&carpeta)?)?;
    Ok(Some(biblioteca))
}

#[tauri::command]
pub async fn quitar_raiz(
    app: AppHandle,
    estado: State<'_, Estado>,
    ruta: String,
) -> Resultado<Biblioteca> {
    despachar(&app, estado.app().quitar_raiz(&ruta)?)
}
