use crate::almacenamiento::Almacenamiento;
use crate::aplicacion::Aplicacion;
use crate::errores::{ErrorApp, Resultado};
use crate::sistema::Linux;
use tauri::{AppHandle, Manager};

const CARPETA_DATOS: &str = "open-with-code";

pub struct Estado {
    pub almacenamiento: Almacenamiento,
}

impl Estado {
    pub fn nuevo(app: &AppHandle) -> Resultado<Self> {
        let base = app.path().config_dir().map_err(|error| {
            ErrorApp::nuevo(
                "ruta",
                format!("No se pudo obtener la carpeta de configuración: {error}"),
            )
        })?;
        Ok(Self {
            almacenamiento: Almacenamiento::nuevo(base.join(CARPETA_DATOS))?,
        })
    }

    pub fn app(&self) -> Aplicacion<'_, Almacenamiento, Linux> {
        Aplicacion::nueva(&self.almacenamiento, &Linux)
    }
}
