use open_with_code_lib::almacenamiento::Almacenamiento;
use open_with_code_lib::dominios::ajustes::{CambiosAjustes, Idioma, ServicioAjustes, TemaPreferencia};

fn escenario() -> (tempfile::TempDir, Almacenamiento) {
    let temporal = tempfile::tempdir().expect("temporal de prueba");
    let almacenamiento =
        Almacenamiento::nuevo(temporal.path().to_path_buf()).expect("almacenamiento");
    (temporal, almacenamiento)
}

#[test]
fn lee_los_valores_por_defecto() {
    let (_temporal, almacenamiento) = escenario();
    let ajustes = ServicioAjustes::new(&almacenamiento)
        .leer()
        .expect("lee ajustes");

    assert_eq!(ajustes.tema, TemaPreferencia::Sistema);
    assert!(!ajustes.ocultar_al_perder_foco);
    assert!(ajustes.animaciones);
    assert!(!ajustes.configuracion_inicial);
    assert_eq!(ajustes.idioma, Idioma::Español);
    assert_eq!(ajustes.editor, "code");
    assert_eq!(ajustes.terminal, "gnome-terminal");
}

#[test]
fn actualiza_solo_los_campos_enviados() {
    let (_temporal, almacenamiento) = escenario();
    let servicio = ServicioAjustes::new(&almacenamiento);

    let ajustes = servicio
        .actualizar(CambiosAjustes {
            tema: Some(TemaPreferencia::Oscuro),
            ..Default::default()
        })
        .expect("cambia el tema");

    assert_eq!(ajustes.tema, TemaPreferencia::Oscuro);
    assert!(!ajustes.ocultar_al_perder_foco);
    assert!(ajustes.animaciones);
    assert_eq!(ajustes.editor, "code");
}

#[test]
fn persiste_todos_los_ajustes_al_reabrir() {
    let (temporal, almacenamiento) = escenario();
    ServicioAjustes::new(&almacenamiento)
        .actualizar(CambiosAjustes {
            tema: Some(TemaPreferencia::Claro),
            ocultar_al_perder_foco: Some(true),
            animaciones: Some(false),
            configuracion_inicial: Some(true),
            ..Default::default()
        })
        .expect("guarda ajustes");

    let reabierto = Almacenamiento::nuevo(temporal.path().to_path_buf()).expect("reabre");
    let ajustes = ServicioAjustes::new(&reabierto)
        .leer()
        .expect("lee ajustes");

    assert_eq!(ajustes.tema, TemaPreferencia::Claro);
    assert!(ajustes.ocultar_al_perder_foco);
    assert!(!ajustes.animaciones);
    assert!(ajustes.configuracion_inicial);
}

#[test]
fn cambia_el_idioma_y_persiste() {
    let (temporal, almacenamiento) = escenario();
    ServicioAjustes::new(&almacenamiento)
        .actualizar(CambiosAjustes {
            idioma: Some(Idioma::Inglés),
            ..Default::default()
        })
        .expect("cambia el idioma");

    let reabierto = Almacenamiento::nuevo(temporal.path().to_path_buf()).expect("reabre");
    let ajustes = ServicioAjustes::new(&reabierto)
        .leer()
        .expect("lee ajustes");

    assert_eq!(ajustes.idioma, Idioma::Inglés);
    assert_eq!(ajustes.tema, TemaPreferencia::Sistema);
}

#[test]
fn un_cambio_vacio_no_altera_los_ajustes() {
    let (_temporal, almacenamiento) = escenario();
    let servicio = ServicioAjustes::new(&almacenamiento);
    servicio
        .actualizar(CambiosAjustes {
            ocultar_al_perder_foco: Some(true),
            ..Default::default()
        })
        .expect("activa el ajuste");

    let ajustes = servicio
        .actualizar(CambiosAjustes::default())
        .expect("cambio vacío");

    assert!(ajustes.ocultar_al_perder_foco);
}
