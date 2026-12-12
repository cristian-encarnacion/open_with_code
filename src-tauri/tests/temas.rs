use open_with_code_lib::almacenamiento::Almacenamiento;
use open_with_code_lib::dominios::ajustes::{
    Ajustes, CambiosAjustes, ServicioAjustes, TemaPreferencia,
};
use open_with_code_lib::dominios::temas::{ServicioTemas, TemaImportado};
use std::collections::BTreeMap;

fn escenario() -> (tempfile::TempDir, Almacenamiento) {
    let temporal = tempfile::tempdir().expect("temporal de prueba");
    let almacenamiento =
        Almacenamiento::nuevo(temporal.path().to_path_buf()).expect("almacenamiento");
    (temporal, almacenamiento)
}

fn tema(id: &str, nombre: &str) -> TemaImportado {
    let mut tokens = BTreeMap::new();
    tokens.insert("--bg".to_owned(), "#101820".to_owned());
    tokens.insert("--accent-strong".to_owned(), "#3574f0".to_owned());
    TemaImportado {
        id: id.to_owned(),
        nombre: nombre.to_owned(),
        tokens,
    }
}

#[test]
fn importa_y_lista_un_tema_personalizado() {
    let (_temporal, almacenamiento) = escenario();
    let servicio = ServicioTemas::new(&almacenamiento);

    let temas = servicio.importar(&tema("verde", "Verde")).expect("importa");
    assert_eq!(temas.personalizados.len(), 1);
    assert_eq!(temas.personalizados["verde"].nombre, "Verde");
    assert_eq!(temas.personalizados["verde"].tokens["--bg"], "#101820");

    assert!(servicio.importar(&tema("verde", "Otro")).is_err());
    assert!(servicio.importar(&tema("ID malo", "Otro")).is_err());
}

#[test]
fn rechaza_tokens_invalidos() {
    let (_temporal, almacenamiento) = escenario();
    let servicio = ServicioTemas::new(&almacenamiento);

    let mut sin_guiones = tema("malo", "Malo");
    sin_guiones.tokens = BTreeMap::from([("bg".to_owned(), "#ffffff".to_owned())]);
    assert!(servicio.importar(&sin_guiones).is_err());

    let mut color_invalido = tema("malo", "Malo");
    color_invalido.tokens = BTreeMap::from([("--bg".to_owned(), "url(x)".to_owned())]);
    assert!(servicio.importar(&color_invalido).is_err());
}

#[test]
fn selecciona_y_quita_el_tema_personalizado() {
    let (_temporal, almacenamiento) = escenario();
    ServicioTemas::new(&almacenamiento)
        .importar(&tema("verde", "Verde"))
        .expect("importa");
    let ajustes = ServicioAjustes::new(&almacenamiento);

    let activo = ajustes
        .actualizar(CambiosAjustes {
            tema: Some(TemaPreferencia::Personalizado),
            tema_personalizado: Some("verde".to_owned()),
            ..Default::default()
        })
        .expect("selecciona tema");
    assert_eq!(activo.tema, TemaPreferencia::Personalizado);
    assert_eq!(activo.tema_personalizado.as_deref(), Some("verde"));

    assert!(ajustes
        .actualizar(CambiosAjustes {
            tema: Some(TemaPreferencia::Personalizado),
            tema_personalizado: Some("inexistente".to_owned()),
            ..Default::default()
        })
        .is_err());

    let temas = ServicioTemas::new(&almacenamiento)
        .quitar("verde")
        .expect("quita tema");
    assert!(temas.personalizados.is_empty());
    let despues = ajustes.leer().expect("lee ajustes");
    assert_eq!(despues.tema, TemaPreferencia::Sistema);
    assert_eq!(despues.tema_personalizado, None);
}

#[test]
fn elegir_otro_tema_limpia_el_personalizado() {
    let (_temporal, almacenamiento) = escenario();
    ServicioTemas::new(&almacenamiento)
        .importar(&tema("verde", "Verde"))
        .expect("importa");
    let ajustes = ServicioAjustes::new(&almacenamiento);
    ajustes
        .actualizar(CambiosAjustes {
            tema: Some(TemaPreferencia::Personalizado),
            tema_personalizado: Some("verde".to_owned()),
            ..Default::default()
        })
        .expect("selecciona tema");

    let claro = ajustes
        .actualizar(CambiosAjustes {
            tema: Some(TemaPreferencia::Claro),
            ..Default::default()
        })
        .expect("cambia a claro");
    assert_eq!(claro.tema, TemaPreferencia::Claro);
    assert_eq!(claro.tema_personalizado, None);
}

#[test]
fn un_respaldo_json_con_tema_personalizado_es_valido() {
    let (_temporal, almacenamiento) = escenario();
    ServicioTemas::new(&almacenamiento)
        .importar(&tema("verde", "Verde"))
        .expect("importa");
    let ajustes = almacenamiento.leer::<Ajustes>().expect("lee").datos;
    assert_eq!(ajustes.tema, TemaPreferencia::Sistema);
}
