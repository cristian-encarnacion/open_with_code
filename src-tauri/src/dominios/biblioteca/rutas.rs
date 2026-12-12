use crate::dominios::biblioteca::Biblioteca;
use crate::errores::{ErrorApp, Resultado};
use crate::puertos::{RepositorioBloques, Sistema};
use std::path::Path;

pub fn ruta_proyecto<R: RepositorioBloques, S: Sistema>(
    repositorio: &R,
    sistema: &S,
    ruta: &str,
) -> Resultado<(String, Biblioteca)> {
    let texto = ruta.trim();
    if texto.is_empty() {
        return Err(ErrorApp::nuevo("validacion", "Falta la ruta del proyecto"));
    }
    let origen = Path::new(texto);
    if !sistema.es_directorio(origen) {
        return Err(ErrorApp::nuevo("ruta", "La carpeta no existe"));
    }
    let canonica = sistema.normalizar(origen)?;
    let padre = canonica
        .parent()
        .ok_or_else(|| ErrorApp::nuevo("ruta", "La ruta no es válida"))?;

    let biblioteca = repositorio.leer::<Biblioteca>()?.datos;
    if !biblioteca
        .raices
        .iter()
        .any(|raiz| raiz.ruta.as_path() == padre)
    {
        return Err(ErrorApp::nuevo(
            "ruta",
            "El proyecto no está en una carpeta raíz",
        ));
    }

    Ok((canonica.to_string_lossy().into_owned(), biblioteca))
}
