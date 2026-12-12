use crate::errores::{ErrorApp, Resultado};
use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::Path;

pub fn escribir_atomico(ruta: &Path, contenido: &[u8]) -> Resultado<()> {
    let directorio = ruta
        .parent()
        .ok_or_else(|| ErrorApp::nuevo("ruta", "La ruta de destino no tiene carpeta"))?;
    let nombre = ruta
        .file_name()
        .ok_or_else(|| ErrorApp::nuevo("ruta", "La ruta de destino no tiene nombre"))?
        .to_string_lossy();

    let mut numero: u32 = 0;
    loop {
        let temporal = directorio.join(format!(".{nombre}.tmp.{numero}"));
        if !temporal.exists() {
            return escribir_y_renombrar(&temporal, ruta, contenido);
        }
        numero = numero.saturating_add(1);
    }
}

fn escribir_y_renombrar(temporal: &Path, destino: &Path, contenido: &[u8]) -> Resultado<()> {
    let mut archivo = OpenOptions::new()
        .write(true)
        .create_new(true)
        .open(temporal)?;
    archivo.write_all(contenido)?;
    archivo.sync_all()?;
    drop(archivo);

    if let Err(error) = fs::rename(temporal, destino) {
        let _ = fs::remove_file(temporal);
        return Err(error.into());
    }
    Ok(())
}
