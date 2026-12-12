use crate::errores::{ErrorApp, Resultado};
use crate::puertos::Sistema;
use std::fs;
use std::path::{Path, PathBuf};
use tauri::AppHandle;
use tauri_plugin_dialog::DialogExt;

pub fn elegir_carpeta(app: &AppHandle) -> Resultado<Option<PathBuf>> {
    match app.dialog().file().blocking_pick_folder() {
        None => Ok(None),
        Some(seleccion) => seleccion.into_path().map(Some).map_err(|error| {
            ErrorApp::nuevo("dialogo", format!("No se pudo leer la carpeta: {error}"))
        }),
    }
}

pub fn elegir_archivo_guardar(app: &AppHandle) -> Resultado<Option<PathBuf>> {
    let seleccion = app
        .dialog()
        .file()
        .add_filter("JSON", &["json"])
        .set_file_name("open-with-code.json")
        .blocking_save_file();
    match seleccion {
        None => Ok(None),
        Some(ruta) => ruta.into_path().map(Some).map_err(|error| {
            ErrorApp::nuevo("dialogo", format!("No se pudo leer la ruta: {error}"))
        }),
    }
}

pub fn elegir_archivo_abrir(app: &AppHandle) -> Resultado<Option<PathBuf>> {
    let seleccion = app
        .dialog()
        .file()
        .add_filter("JSON", &["json"])
        .blocking_pick_file();
    match seleccion {
        None => Ok(None),
        Some(ruta) => ruta.into_path().map(Some).map_err(|error| {
            ErrorApp::nuevo("dialogo", format!("No se pudo leer la ruta: {error}"))
        }),
    }
}

pub fn leer_texto(ruta: &Path) -> Resultado<String> {
    fs::read_to_string(ruta)
        .map_err(|error| ErrorApp::nuevo("archivo", format!("No se pudo leer el archivo: {error}")))
}

pub fn escribir_texto(ruta: &Path, contenido: &str) -> Resultado<()> {
    fs::write(ruta, contenido).map_err(|error| {
        ErrorApp::nuevo(
            "archivo",
            format!("No se pudo escribir el archivo: {error}"),
        )
    })
}

pub struct Linux;

impl Sistema for Linux {
    fn existe_directorio(&self, ruta: &Path) -> bool {
        ruta.is_dir()
    }

    fn es_directorio(&self, ruta: &Path) -> bool {
        ruta.is_dir()
    }

    fn hijas(&self, ruta: &Path) -> Resultado<Vec<PathBuf>> {
        let mut hijas = Vec::new();
        for entrada in fs::read_dir(ruta)? {
            hijas.push(entrada?.path());
        }
        Ok(hijas)
    }

    fn normalizar(&self, ruta: &Path) -> Resultado<PathBuf> {
        fs::canonicalize(ruta)
            .map_err(|_| ErrorApp::nuevo("ruta", "La carpeta no existe o no se puede abrir"))
    }

    fn abrir(&self, comando: &str, argumentos: &[String]) -> Resultado<()> {
        let mut hijo = std::process::Command::new(comando)
            .args(argumentos)
            .spawn()
            .map_err(|error| {
                ErrorApp::nuevo("proceso", format!("No se pudo abrir {comando}: {error}"))
            })?;
        std::thread::spawn(move || {
            let _ = hijo.wait();
        });
        Ok(())
    }
}
