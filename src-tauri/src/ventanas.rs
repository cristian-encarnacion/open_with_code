use crate::errores::{ErrorApp, Resultado};
use std::env;
use tauri::{AppHandle, Manager, WebviewWindow};

pub const PRINCIPAL: &str = "principal";
const ARGUMENTO_OCULTO: &str = "--oculto";

fn principal(app: &AppHandle) -> Resultado<WebviewWindow> {
    app.get_webview_window(PRINCIPAL)
        .ok_or_else(|| ErrorApp::nuevo("ventana", "No está la ventana principal"))
}

fn arranca_oculto<I>(argumentos: I) -> bool
where
    I: IntoIterator<Item = String>,
{
    argumentos
        .into_iter()
        .any(|argumento| argumento == ARGUMENTO_OCULTO)
}

/// Muestra la ventana al arrancar salvo que se haya pedido arrancar oculta.
/// La configuración de Tauri la crea oculta para evitar un destello en ese caso.
pub fn preparar_principal(app: &AppHandle) -> Resultado<()> {
    if arranca_oculto(env::args().skip(1)) {
        return Ok(());
    }
    let ventana = principal(app)?;
    ventana
        .show()
        .map_err(|error| ErrorApp::nuevo("ventana", format!("No se pudo mostrar: {error}")))
}

pub fn enfocar_principal(app: &AppHandle) -> Resultado<()> {
    let ventana = principal(app)?;
    ventana
        .show()
        .map_err(|error| ErrorApp::nuevo("ventana", format!("No se pudo mostrar: {error}")))?;
    ventana
        .set_focus()
        .map_err(|error| ErrorApp::nuevo("ventana", format!("No se pudo enfocar: {error}")))
}

#[cfg(test)]
mod pruebas {
    use super::arranca_oculto;

    #[test]
    fn detecta_el_argumento_oculto() {
        let argumentos = ["/usr/bin/open-with-code", "--oculto"];
        assert!(arranca_oculto(argumentos.map(String::from)));
    }

    #[test]
    fn no_confunde_otros_argumentos_con_el_oculto() {
        let argumentos = ["/usr/bin/open-with-code", "--otro", "oculto"];
        assert!(!arranca_oculto(argumentos.map(String::from)));
    }
}
