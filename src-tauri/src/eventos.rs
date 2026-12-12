use crate::errores::{ErrorApp, Resultado};
use std::collections::BTreeMap;
use std::sync::OnceLock;
use tauri::{AppHandle, Emitter};

static NOMBRES: OnceLock<BTreeMap<String, String>> = OnceLock::new();

fn nombres() -> &'static BTreeMap<String, String> {
    NOMBRES.get_or_init(|| {
        serde_json::from_str(include_str!("../../eventos.json")).unwrap_or_default()
    })
}

pub fn nombre(clave: &str) -> &'static str {
    nombres().get(clave).map(String::as_str).unwrap_or_default()
}

pub fn avisar(app: &AppHandle, clave: &str) -> Resultado<()> {
    app.emit(nombre(clave), ()).map_err(|error| {
        ErrorApp::nuevo(
            "evento",
            format!("No se pudo avisar a las ventanas: {error}"),
        )
    })
}
