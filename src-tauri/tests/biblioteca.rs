use open_with_code_lib::almacenamiento::Almacenamiento;
use open_with_code_lib::dominios::biblioteca::{Biblioteca, Metadatos, ServicioBiblioteca};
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

#[test]
fn agrega_una_raiz_y_la_recupera_al_reabrir() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    falso.directorios.insert(raiz.clone());

    ServicioBiblioteca::new(&almacenamiento, &falso)
        .agregar_raiz(&raiz)
        .expect("agrega raíz");

    let servicio = ServicioBiblioteca::new(&almacenamiento, &falso);
    assert_eq!(servicio.listar_raices().expect("lee raíces").len(), 1);
}

#[test]
fn rechaza_raices_inexistentes_y_repetidas() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    falso.directorios.insert(raiz.clone());
    let servicio = ServicioBiblioteca::new(&almacenamiento, &falso);

    assert!(servicio.agregar_raiz(Path::new("/tmp/no-existe")).is_err());
    servicio.agregar_raiz(&raiz).expect("primera raíz");
    assert!(servicio.agregar_raiz(&raiz).is_err());
}

#[test]
fn lista_solo_directorios_visibles_y_no_ocultos() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    falso.directorios.insert(raiz.clone());
    visible(&mut falso, &raiz, "Café", true);
    visible(&mut falso, &raiz, ".oculto", true);
    visible(&mut falso, &raiz, "archivo.txt", false);
    visible(&mut falso, &raiz, "tapado", true);

    let servicio = ServicioBiblioteca::new(&almacenamiento, &falso);
    servicio.agregar_raiz(&raiz).expect("agrega raíz");
    let mut biblioteca = almacenamiento
        .leer::<Biblioteca>()
        .expect("lee biblioteca")
        .datos;
    biblioteca.proyectos.insert(
        raiz.join("tapado").to_string_lossy().into_owned(),
        Metadatos {
            oculto: true,
            ..Default::default()
        },
    );
    almacenamiento
        .escribir(&biblioteca)
        .expect("guarda metadatos");

    let proyectos = servicio.listar_proyectos().expect("lista proyectos");
    assert_eq!(proyectos.len(), 1);
    assert_eq!(proyectos[0].nombre, "Café");
}

#[test]
fn quita_una_raiz_y_sus_proyectos_desaparecen() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    falso.directorios.insert(raiz.clone());
    visible(&mut falso, &raiz, "proyecto", true);
    let servicio = ServicioBiblioteca::new(&almacenamiento, &falso);
    servicio.agregar_raiz(&raiz).expect("agrega raíz");

    servicio.quitar_raiz(&raiz).expect("quita raíz");

    assert!(servicio.listar_raices().expect("lee raíces").is_empty());
    assert!(servicio
        .listar_proyectos()
        .expect("lista proyectos")
        .is_empty());
}

#[test]
fn guarda_y_normaliza_los_metadatos_del_proyecto() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    falso.directorios.insert(raiz.clone());
    visible(&mut falso, &raiz, "Café", true);
    let servicio = ServicioBiblioteca::new(&almacenamiento, &falso);
    servicio.agregar_raiz(&raiz).expect("agrega raíz");
    let ruta = raiz.join("Café");

    let proyecto = servicio
        .actualizar_metadatos(
            ruta.to_str().expect("ruta"),
            Metadatos {
                nombre: Some("  Café Web  ".to_owned()),
                etiquetas: vec![" rust ".to_owned(), "rust".to_owned(), " ".to_owned()],
                categoria: Some(" trabajo ".to_owned()),
                favorito: true,
                oculto: false,
                ..Default::default()
            },
        )
        .expect("guarda metadatos");

    assert_eq!(proyecto.nombre, "Café Web");
    assert_eq!(proyecto.metadatos.etiquetas, ["rust"]);
    assert_eq!(proyecto.metadatos.categoria.as_deref(), Some("trabajo"));
    assert!(proyecto.metadatos.favorito);

    let guardados = almacenamiento
        .leer::<Biblioteca>()
        .expect("lee biblioteca")
        .datos;
    assert_eq!(
        guardados
            .proyectos
            .get(&ruta.to_string_lossy().into_owned())
            .and_then(|metadatos| metadatos.nombre.as_deref()),
        Some("Café Web")
    );
}

#[test]
fn el_gestor_ve_los_ocultos_y_el_lanzador_no() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    falso.directorios.insert(raiz.clone());
    visible(&mut falso, &raiz, "Café", true);
    let servicio = ServicioBiblioteca::new(&almacenamiento, &falso);
    servicio.agregar_raiz(&raiz).expect("agrega raíz");
    let ruta = raiz.join("Café");

    servicio
        .actualizar_metadatos(
            ruta.to_str().expect("ruta"),
            Metadatos {
                oculto: true,
                ..Default::default()
            },
        )
        .expect("oculta proyecto");
    assert!(servicio.listar_proyectos().expect("lanzador").is_empty());
    assert_eq!(servicio.listar_todos_proyectos().expect("gestor").len(), 1);

    servicio
        .actualizar_metadatos(ruta.to_str().expect("ruta"), Metadatos::default())
        .expect("muestra proyecto");
    assert_eq!(servicio.listar_proyectos().expect("lanzador").len(), 1);
}

#[test]
fn rechaza_metadatos_invalidos_y_fuera_de_las_raices() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    falso.directorios.insert(raiz.clone());
    visible(&mut falso, &raiz, "Café", true);
    let servicio = ServicioBiblioteca::new(&almacenamiento, &falso);
    servicio.agregar_raiz(&raiz).expect("agrega raíz");
    let ruta = raiz.join("Café");

    assert!(servicio
        .actualizar_metadatos(
            ruta.to_str().expect("ruta"),
            Metadatos {
                editor: Some("inexistente".to_owned()),
                ..Default::default()
            },
        )
        .is_err());
    assert!(servicio
        .actualizar_metadatos(
            ruta.to_str().expect("ruta"),
            Metadatos {
                nombre: Some("x".repeat(121)),
                ..Default::default()
            },
        )
        .is_err());
    assert!(servicio
        .actualizar_metadatos("/tmp/otro/proyecto", Metadatos::default())
        .is_err());
}

fn visible(falso: &mut SistemaFalso, raiz: &Path, nombre: &str, es_directorio: bool) {
    let ruta = raiz.join(nombre);
    falso
        .hijas
        .entry(raiz.to_path_buf())
        .or_default()
        .push(ruta.clone());
    if es_directorio {
        falso.directorios.insert(ruta);
    }
}
