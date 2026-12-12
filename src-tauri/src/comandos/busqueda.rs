use crate::dominios::biblioteca::Proyecto;
use crate::errores::Resultado;
use crate::estado::Estado;
use tauri::State;

#[tauri::command]
pub fn buscar_proyectos(
    consulta: String,
    raiz: Option<String>,
    estado: State<'_, Estado>,
) -> Resultado<Vec<Proyecto>> {
    estado.app().buscar_proyectos(&consulta, raiz.as_deref())
}
