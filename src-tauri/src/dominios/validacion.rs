use crate::errores::{ErrorApp, Resultado};

pub fn campo_no_vacio(valor: &str, nombre: &str) -> Resultado<()> {
    if valor.trim().is_empty() {
        return Err(ErrorApp::nuevo(
            "validacion",
            format!("{nombre} no puede estar vacío"),
        ));
    }
    Ok(())
}

pub fn id_valido(valor: &str, nombre: &str) -> Resultado<()> {
    let limpio = valor.trim();
    if limpio.is_empty()
        || limpio.chars().count() > 64
        || !limpio
            .chars()
            .all(|caracter| caracter.is_ascii_alphanumeric() || caracter == '-' || caracter == '_')
    {
        return Err(ErrorApp::nuevo(
            "validacion",
            format!("{nombre} admite hasta 64 letras, números, guiones o guiones bajos"),
        ));
    }
    Ok(())
}

pub fn validar_lanzador(
    id: &str,
    nombre: &str,
    comando: &str,
    plantilla: &[String],
    tipo: &str,
) -> Resultado<()> {
    id_valido(id, &format!("El id del {tipo}"))?;
    campo_no_vacio(nombre, &format!("El nombre del {tipo}"))?;
    campo_no_vacio(comando, &format!("El comando del {tipo}"))?;
    if plantilla.is_empty()
        || plantilla
            .iter()
            .any(|argumento| argumento.trim().is_empty())
    {
        return Err(ErrorApp::nuevo(
            "validacion",
            format!("La plantilla del {tipo} tiene argumentos vacíos"),
        ));
    }
    if plantilla
        .iter()
        .filter(|argumento| *argumento == "{path}")
        .count()
        != 1
    {
        return Err(ErrorApp::nuevo(
            "validacion",
            format!("La plantilla del {tipo} debe usar {{path}} una vez"),
        ));
    }
    Ok(())
}
