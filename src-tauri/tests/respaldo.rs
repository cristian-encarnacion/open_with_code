use open_with_code_lib::almacenamiento::Almacenamiento;
use open_with_code_lib::dominios::ajustes::{Ajustes, TemaPreferencia};
use open_with_code_lib::dominios::biblioteca::{Biblioteca, Raiz};
use open_with_code_lib::dominios::respaldo::ServicioRespaldo;
use open_with_code_lib::dominios::temas::{TemaPersonalizado, Temas};
use std::collections::BTreeMap;
use std::path::PathBuf;

fn escenario() -> (tempfile::TempDir, Almacenamiento) {
    let temporal = tempfile::tempdir().expect("temporal de prueba");
    let almacenamiento =
        Almacenamiento::nuevo(temporal.path().to_path_buf()).expect("almacenamiento");
    (temporal, almacenamiento)
}

fn con_datos(almacenamiento: &Almacenamiento) {
    let mut biblioteca = Biblioteca::default();
    biblioteca.raices.push(Raiz {
        ruta: PathBuf::from("/tmp/proyectos"),
    });
    almacenamiento
        .escribir(&biblioteca)
        .expect("escribe biblioteca");

    let mut ajustes = Ajustes::default();
    ajustes.tema = TemaPreferencia::Oscuro;
    ajustes.ocultar_al_perder_foco = true;
    almacenamiento.escribir(&ajustes).expect("escribe ajustes");

    let mut temas = Temas::default();
    temas.personalizados.insert(
        "verde".to_owned(),
        TemaPersonalizado {
            nombre: "Verde".to_owned(),
            tokens: BTreeMap::new(),
        },
    );
    almacenamiento.escribir(&temas).expect("escribe temas");
}

fn archivos(temporal: &tempfile::TempDir) -> (Vec<u8>, Vec<u8>, Vec<u8>) {
    let raiz = temporal.path();
    (
        std::fs::read(raiz.join("biblioteca.json")).expect("biblioteca"),
        std::fs::read(raiz.join("ajustes.json")).expect("ajustes"),
        std::fs::read(raiz.join("temas.json")).expect("temas"),
    )
}

#[test]
fn exporta_los_tres_bloques_con_una_version() {
    let (_temporal, almacenamiento) = escenario();
    con_datos(&almacenamiento);

    let contenido = ServicioRespaldo::new(&almacenamiento)
        .serializar()
        .expect("serializa");
    let valor: serde_json::Value = serde_json::from_str(&contenido).expect("json válido");

    assert_eq!(valor["version"], 1);
    assert_eq!(valor["biblioteca"]["raices"][0]["ruta"], "/tmp/proyectos");
    assert_eq!(valor["ajustes"]["tema"], "oscuro");
    assert!(valor["temas"]["personalizados"].get("verde").is_some());
}

#[test]
fn exportar_borrar_e_importar_recupera_el_estado() {
    let (_temporal, almacenamiento) = escenario();
    con_datos(&almacenamiento);
    let contenido = ServicioRespaldo::new(&almacenamiento)
        .serializar()
        .expect("exporta");
    let antes = archivos(&_temporal);

    let servicio = ServicioRespaldo::new(&almacenamiento);
    servicio.restablecer().expect("restablece");
    assert_ne!(archivos(&_temporal), antes);

    servicio.importar(&contenido).expect("importa");
    assert_eq!(archivos(&_temporal), antes);
}

#[test]
fn un_respaldo_invalido_no_toca_los_datos() {
    let (temporal, almacenamiento) = escenario();
    con_datos(&almacenamiento);
    let antes = archivos(&temporal);
    let servicio = ServicioRespaldo::new(&almacenamiento);
    let contenido = servicio.serializar().expect("exporta");
    let base: serde_json::Value = serde_json::from_str(&contenido).expect("json base");

    let mut version_futura = base.clone();
    version_futura["version"] = serde_json::json!(99);
    let mut campo_extra = base.clone();
    campo_extra["desconocido"] = serde_json::json!(true);
    let mut bloque_invalido = base.clone();
    bloque_invalido["ajustes"]["editor"] = serde_json::json!("");
    let mut sin_temas = base.clone();
    sin_temas.as_object_mut().expect("objeto").remove("temas");
    let mut tema_ausente = base.clone();
    tema_ausente["ajustes"]["tema"] = serde_json::json!("personalizado");
    tema_ausente["ajustes"]["tema_personalizado"] = serde_json::json!("inexistente");

    let invalidos = [
        "{ esto no es json".to_owned(),
        version_futura.to_string(),
        campo_extra.to_string(),
        bloque_invalido.to_string(),
        sin_temas.to_string(),
        tema_ausente.to_string(),
    ];
    for invalido in &invalidos {
        assert!(servicio.importar(invalido).is_err());
        assert_eq!(archivos(&temporal), antes);
    }
}
