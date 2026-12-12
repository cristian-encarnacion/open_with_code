use open_with_code_lib::almacenamiento::Almacenamiento;
use open_with_code_lib::dominios::biblioteca::{Biblioteca, Metadatos, ServicioBiblioteca};
use open_with_code_lib::dominios::lanzadores::ServicioEditores;
use open_with_code_lib::dominios::proyectos::ServicioProyectos;
use open_with_code_lib::errores::Resultado;
use open_with_code_lib::puertos::Sistema;
use std::collections::{HashMap, HashSet};
use std::path::{Path, PathBuf};

struct SistemaFalso {
    directorios: HashSet<PathBuf>,
    hijas: HashMap<PathBuf, Vec<PathBuf>>,
}

impl Sistema for SistemaFalso {
    fn existe_directorio(&self, ruta: &Path) -> bool {
        self.directorios.contains(ruta)
    }

    fn es_directorio(&self, ruta: &Path) -> bool {
        self.directorios.contains(ruta)
    }

    fn hijas(&self, ruta: &Path) -> Resultado<Vec<PathBuf>> {
        Ok(self.hijas.get(ruta).cloned().unwrap_or_default())
    }

    fn normalizar(&self, ruta: &Path) -> Resultado<PathBuf> {
        Ok(ruta.to_path_buf())
    }

    fn abrir(&self, _comando: &str, _argumentos: &[String]) -> Resultado<()> {
        Ok(())
    }
}

fn escenario() -> (tempfile::TempDir, Almacenamiento, SistemaFalso) {
    let temporal = tempfile::tempdir().expect("temporal de prueba");
    let almacenamiento =
        Almacenamiento::nuevo(temporal.path().to_path_buf()).expect("almacenamiento");
    let falso = SistemaFalso {
        directorios: HashSet::new(),
        hijas: HashMap::new(),
    };
    (temporal, almacenamiento, falso)
}

fn con_proyecto(
    falso: &mut SistemaFalso,
    almacenamiento: &Almacenamiento,
    nombre: &str,
) -> PathBuf {
    let raiz = PathBuf::from("/tmp/proyectos");
    let ruta = raiz.join(nombre);
    falso.directorios.insert(raiz.clone());
    falso.directorios.insert(ruta.clone());
    falso.hijas.insert(raiz.clone(), vec![ruta.clone()]);
    ServicioBiblioteca::new(almacenamiento, falso)
        .agregar_raiz(&raiz)
        .expect("añade raíz");
    ruta
}

#[test]
fn anade_valida_y_elige_un_editor() {
    let (_temporal, almacenamiento, _falso) = escenario();
    let servicio = ServicioEditores::new(&almacenamiento);

    let resultado = servicio
        .anadir("zed", "Zed", "zed", vec!["{path}".to_owned()])
        .expect("añade editor");
    assert_eq!(resultado.editores.len(), 2);
    assert_eq!(resultado.preferido, "code");
    assert_eq!(servicio.elegir("zed").expect("elige").preferido, "zed");

    assert!(servicio
        .anadir("zed", "Zed", "zed", vec!["{path}".to_owned()])
        .is_err());
    assert!(servicio
        .anadir("otro", "Otro", "otro", vec!["--flag".to_owned()])
        .is_err());
    assert!(servicio
        .anadir("ID con espacio", "Otro", "otro", vec!["{path}".to_owned()])
        .is_err());
    assert!(servicio
        .anadir(
            "vacio",
            "Otro",
            "otro",
            vec!["{path}".to_owned(), " ".to_owned()]
        )
        .is_err());
}

#[test]
fn actualiza_un_editor_sin_cambiar_su_id() {
    let (_temporal, almacenamiento, _falso) = escenario();
    let servicio = ServicioEditores::new(&almacenamiento);
    servicio
        .anadir("zed", "Zed", "zed", vec!["{path}".to_owned()])
        .expect("añade editor");

    let resultado = servicio
        .actualizar(
            "zed",
            "Zed Editor",
            "zed-new",
            vec!["--wait".to_owned(), "{path}".to_owned()],
        )
        .expect("actualiza editor");
    let zed = resultado
        .editores
        .iter()
        .find(|editor| editor.id == "zed")
        .unwrap();
    assert_eq!(zed.nombre, "Zed Editor");
    assert_eq!(zed.comando, "zed-new");
    assert_eq!(zed.plantilla, ["--wait", "{path}"]);
    assert_eq!(resultado.editores.len(), 2);

    assert!(servicio
        .actualizar("otro", "Otro", "otro", vec!["{path}".to_owned()])
        .is_err());
    assert!(servicio
        .actualizar("zed", "Zed", "zed", vec!["--flag".to_owned()])
        .is_err());
    assert!(servicio
        .actualizar("inexistente", "Zed", "zed", vec!["{path}".to_owned()])
        .is_err());
}

#[test]
fn quita_solo_editores_no_elegidos() {
    let (_temporal, almacenamiento, _falso) = escenario();
    let servicio = ServicioEditores::new(&almacenamiento);
    servicio
        .anadir("zed", "Zed", "zed", vec!["{path}".to_owned()])
        .expect("añade editor");

    assert_eq!(servicio.quitar("zed").expect("quita").editores.len(), 1);
    assert!(servicio.quitar("code").is_err());
}

#[test]
fn usa_el_editor_del_proyecto_antes_del_preferido() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let ruta = con_proyecto(&mut falso, &almacenamiento, "Café");
    ServicioEditores::new(&almacenamiento)
        .anadir("zed", "Zed", "zed", vec!["{path}".to_owned()])
        .expect("añade editor");

    let mut biblioteca = almacenamiento
        .leer::<Biblioteca>()
        .expect("lee biblioteca")
        .datos;
    biblioteca.proyectos.insert(
        ruta.to_string_lossy().into_owned(),
        Metadatos {
            editor: Some("zed".to_owned()),
            ..Default::default()
        },
    );
    almacenamiento
        .escribir(&biblioteca)
        .expect("guarda metadatos");

    let apertura = ServicioProyectos::new(&almacenamiento, &falso)
        .preparar(ruta.to_str().expect("ruta"))
        .expect("prepara apertura");

    assert_eq!(apertura.comando, "zed");
    assert_eq!(apertura.argumentos, [ruta.to_string_lossy().into_owned()]);
}

#[test]
fn una_ruta_con_comillas_no_se_interpreta_como_shell() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let ruta = con_proyecto(&mut falso, &almacenamiento, "O'Reilly \"Proyecto\"");

    let apertura = ServicioProyectos::new(&almacenamiento, &falso)
        .preparar(ruta.to_str().expect("ruta"))
        .expect("prepara apertura");

    assert_eq!(apertura.comando, "code");
    assert_eq!(apertura.argumentos[0], "--new-window");
    assert_eq!(apertura.argumentos[1], ruta.to_string_lossy());
}

#[test]
fn preparar_con_editor_usa_el_editor_indicado() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let ruta = con_proyecto(&mut falso, &almacenamiento, "Café");
    ServicioEditores::new(&almacenamiento)
        .anadir("zed", "Zed", "zed", vec!["{path}".to_owned()])
        .expect("añade editor");

    let mut biblioteca = almacenamiento
        .leer::<Biblioteca>()
        .expect("lee biblioteca")
        .datos;
    biblioteca.proyectos.insert(
        ruta.to_string_lossy().into_owned(),
        Metadatos {
            editor: Some("code".to_owned()),
            ..Default::default()
        },
    );
    almacenamiento
        .escribir(&biblioteca)
        .expect("guarda metadatos");

    let apertura = ServicioProyectos::new(&almacenamiento, &falso)
        .preparar_con_editor(ruta.to_str().expect("ruta"), "zed")
        .expect("prepara apertura");

    assert_eq!(apertura.comando, "zed");
    assert_eq!(apertura.argumentos, [ruta.to_string_lossy().into_owned()]);
}

#[test]
fn preparar_con_editor_rechaza_un_editor_no_configurado() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let ruta = con_proyecto(&mut falso, &almacenamiento, "Café");

    assert!(ServicioProyectos::new(&almacenamiento, &falso)
        .preparar_con_editor(ruta.to_str().expect("ruta"), "inexistente")
        .is_err());
}
