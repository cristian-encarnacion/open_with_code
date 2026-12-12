use open_with_code_lib::almacenamiento::Almacenamiento;
use open_with_code_lib::dominios::ajustes::{Ajustes, TemaPreferencia};
use open_with_code_lib::dominios::biblioteca::{Biblioteca, Raiz};
use open_with_code_lib::dominios::temas::Temas;
use std::fs;
use std::path::PathBuf;

fn almacenamiento() -> (tempfile::TempDir, Almacenamiento) {
    let temporal = tempfile::tempdir().expect("temporal de prueba");
    let app = Almacenamiento::nuevo(temporal.path().to_path_buf()).expect("almacenamiento");
    (temporal, app)
}

#[test]
fn crea_valores_por_defecto_y_archivos_versionados() {
    let (temporal, app) = almacenamiento();

    let biblioteca = app.leer::<Biblioteca>().expect("lee biblioteca");
    let ajustes = app.leer::<Ajustes>().expect("lee ajustes");
    let temas = app.leer::<Temas>().expect("lee temas");

    assert!(!biblioteca.recuperado);
    assert!(biblioteca.datos.raices.is_empty());
    assert_eq!(ajustes.datos.tema, TemaPreferencia::Sistema);
    assert!(temas.datos.personalizados.is_empty());
    for nombre in ["biblioteca.json", "ajustes.json", "temas.json"] {
        let contenido = fs::read_to_string(temporal.path().join(nombre)).expect("archivo creado");
        assert!(contenido.contains("\"version\": 1"));
    }
}

#[test]
fn conserva_el_original_y_devuelve_default_si_el_json_esta_danado() {
    let (temporal, app) = almacenamiento();
    let archivo = temporal.path().join("biblioteca.json");
    fs::write(&archivo, "{ esto no es json").expect("escribe archivo dañado");

    let lectura = app.leer::<Biblioteca>().expect("no tumba la app");

    assert!(lectura.recuperado);
    assert!(lectura.datos.raices.is_empty());
    let respaldo = fs::read_to_string(temporal.path().join("biblioteca.json.danado"))
        .expect("copia del original");
    assert_eq!(respaldo, "{ esto no es json");
    let reparado = fs::read_to_string(&archivo).expect("archivo reparado");
    assert!(reparado.contains("\"version\": 1"));
}

#[test]
fn recupera_si_la_version_de_esquema_no_coincide() {
    let (temporal, app) = almacenamiento();
    fs::write(
        temporal.path().join("ajustes.json"),
        r#"{"version": 99, "datos": {"tema": "claro"}}"#,
    )
    .expect("escribe versión futura");

    let lectura = app.leer::<Ajustes>().expect("lee ajustes");

    assert!(lectura.recuperado);
    assert_eq!(lectura.datos.tema, TemaPreferencia::Sistema);
}

#[test]
fn un_temporal_huerfano_no_impide_leer_el_bloque() {
    let (temporal, app) = almacenamiento();
    fs::write(temporal.path().join("biblioteca.json.tmp.1"), "a medias")
        .expect("escribe temporal huérfano");

    let lectura = app.leer::<Biblioteca>().expect("lee biblioteca");

    assert!(!lectura.recuperado);
    assert!(temporal.path().join("biblioteca.json.tmp.1").exists());
}

#[test]
fn escribe_y_lee_los_tres_bloques_por_separado() {
    let (_temporal, app) = almacenamiento();

    let mut biblioteca = app.leer::<Biblioteca>().expect("lee biblioteca").datos;
    biblioteca.raices = vec![Raiz {
        ruta: PathBuf::from("/tmp/proyectos"),
    }];
    app.escribir(&biblioteca).expect("escribe biblioteca");

    let mut ajustes = app.leer::<Ajustes>().expect("lee ajustes").datos;
    ajustes.tema = TemaPreferencia::Oscuro;
    app.escribir(&ajustes).expect("escribe ajustes");

    let mut temas = app.leer::<Temas>().expect("lee temas").datos;
    temas
        .personalizados
        .insert("noche".into(), Default::default());
    app.escribir(&temas).expect("escribe temas");

    assert_eq!(
        app.leer::<Biblioteca>()
            .expect("lee biblioteca")
            .datos
            .raices,
        biblioteca.raices
    );
    assert_eq!(
        app.leer::<Ajustes>().expect("lee ajustes").datos.tema,
        TemaPreferencia::Oscuro
    );
    assert_eq!(
        app.leer::<Temas>()
            .expect("lee temas")
            .datos
            .personalizados
            .len(),
        1
    );
}

#[test]
fn recupera_datos_validos_en_json_pero_invalidos_segun_reglas() {
    let (temporal, app) = almacenamiento();
    let ruta = "/tmp/proyectos";
    fs::write(
        temporal.path().join("biblioteca.json"),
        format!(
            r#"{{"version": 1, "datos": {{"raices": [{{"ruta": "{ruta}"}}, {{"ruta": "{ruta}"}}]}}}}"#
        ),
    )
    .expect("escribe raíces duplicadas");

    let lectura = app
        .leer::<Biblioteca>()
        .expect("recupera ante datos inválidos");

    assert!(lectura.recuperado);
    assert!(lectura.datos.raices.is_empty());
}
