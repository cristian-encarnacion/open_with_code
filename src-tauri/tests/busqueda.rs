use open_with_code_lib::almacenamiento::Almacenamiento;
use open_with_code_lib::dominios::biblioteca::{Biblioteca, Metadatos, ServicioBiblioteca};
use open_with_code_lib::dominios::busqueda::ServicioBusqueda;
use open_with_code_lib::dominios::proyectos::ServicioProyectos;
use open_with_code_lib::errores::Resultado;
use open_with_code_lib::puertos::Sistema;
use std::cell::RefCell;
use std::collections::{HashMap, HashSet};
use std::path::{Path, PathBuf};

struct SistemaFalso {
    directorios: HashSet<PathBuf>,
    hijas: HashMap<PathBuf, Vec<PathBuf>>,
    abiertos: RefCell<Vec<(String, Vec<String>)>>,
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

    fn abrir(&self, comando: &str, argumentos: &[String]) -> Resultado<()> {
        self.abiertos
            .borrow_mut()
            .push((comando.to_owned(), argumentos.to_vec()));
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
        abiertos: RefCell::new(Vec::new()),
    };
    (temporal, almacenamiento, falso)
}

fn con_raiz(falso: &mut SistemaFalso, almacenamiento: &Almacenamiento, raiz: &Path) {
    falso.directorios.insert(raiz.to_path_buf());
    ServicioBiblioteca::new(almacenamiento, falso)
        .agregar_raiz(raiz)
        .expect("añade raíz");
}

fn proyecto(falso: &mut SistemaFalso, raiz: &Path, nombre: &str) -> PathBuf {
    let ruta = raiz.join(nombre);
    falso.directorios.insert(ruta.clone());
    falso
        .hijas
        .entry(raiz.to_path_buf())
        .or_default()
        .push(ruta.clone());
    ruta
}

#[test]
fn cafe_encuentra_cafe_con_acento_y_mayusculas() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    let esperado = proyecto(&mut falso, &raiz, "Café");
    con_raiz(&mut falso, &almacenamiento, &raiz);

    let resultados = ServicioBusqueda::new(&almacenamiento, &falso)
        .buscar("CAFE")
        .expect("busca");

    assert_eq!(resultados.len(), 1);
    assert_eq!(resultados[0].ruta, esperado);
}

#[test]
fn filtra_los_resultados_por_carpeta_raiz() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let primera = PathBuf::from("/tmp/uno");
    let segunda = PathBuf::from("/tmp/dos");
    let de_primera = proyecto(&mut falso, &primera, "Alfa");
    let de_segunda = proyecto(&mut falso, &segunda, "Beta");
    con_raiz(&mut falso, &almacenamiento, &primera);
    con_raiz(&mut falso, &almacenamiento, &segunda);
    let servicio = ServicioBusqueda::new(&almacenamiento, &falso);

    let en_primera = servicio
        .buscar_en("", Some(primera.to_str().expect("raíz")))
        .expect("busca en la primera raíz");
    assert_eq!(en_primera.len(), 1);
    assert_eq!(en_primera[0].ruta, de_primera);

    let en_segunda = servicio
        .buscar_en("alf", Some(segunda.to_str().expect("raíz")))
        .expect("busca en la segunda raíz");
    assert!(en_segunda.is_empty());

    let todas = servicio.buscar("").expect("busca todas");
    assert_eq!(todas.len(), 2);
    assert!(todas.iter().any(|p| p.ruta == de_segunda));

    let raiz_inexistente = servicio
        .buscar_en("", Some("/tmp/no-añadida"))
        .expect("busca en raíz inexistente");
    assert!(raiz_inexistente.is_empty());
}

#[test]
fn prioriza_favoritos_y_luego_recientes() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    proyecto(&mut falso, &raiz, "Zeta");
    let reciente = proyecto(&mut falso, &raiz, "Menta");
    let favorito = proyecto(&mut falso, &raiz, "Alfa");
    con_raiz(&mut falso, &almacenamiento, &raiz);

    let mut biblioteca = almacenamiento
        .leer::<Biblioteca>()
        .expect("lee biblioteca")
        .datos;
    biblioteca.proyectos.insert(
        favorito.to_string_lossy().into_owned(),
        Metadatos {
            favorito: true,
            ..Default::default()
        },
    );
    biblioteca.recientes = vec![reciente.to_string_lossy().into_owned()];
    almacenamiento
        .escribir(&biblioteca)
        .expect("guarda metadatos");

    let nombres: Vec<String> = ServicioBusqueda::new(&almacenamiento, &falso)
        .buscar("")
        .expect("busca")
        .into_iter()
        .map(|proyecto| proyecto.nombre)
        .collect();

    assert_eq!(nombres, ["Alfa", "Menta", "Zeta"]);
}

#[test]
fn rechaza_proyectos_fuera_de_las_raices() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    con_raiz(&mut falso, &almacenamiento, &raiz);
    let fuera = PathBuf::from("/tmp/otro/proyecto");
    falso.directorios.insert(fuera.clone());
    let servicio = ServicioProyectos::new(&almacenamiento, &falso);

    assert!(servicio.preparar("").is_err());
    assert!(servicio.preparar(fuera.to_str().expect("ruta")).is_err());
    assert!(servicio.preparar("/tmp/no-existe").is_err());
}

#[test]
fn abre_el_explorador_con_la_ruta_validada() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    let destino = proyecto(&mut falso, &raiz, "Mi Proyecto");
    con_raiz(&mut falso, &almacenamiento, &raiz);
    let servicio = ServicioProyectos::new(&almacenamiento, &falso);

    let apertura = servicio
        .preparar_explorador(destino.to_str().expect("ruta"))
        .expect("prepara explorador");
    assert_eq!(apertura.comando, "xdg-open");
    assert_eq!(
        apertura.argumentos,
        [destino.to_string_lossy().into_owned()]
    );

    assert!(servicio.preparar_explorador("/tmp/fuera").is_err());
    assert!(servicio.preparar_explorador("").is_err());
}

#[test]
fn lanza_el_editor_y_registra_el_reciente() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let raiz = PathBuf::from("/tmp/proyectos");
    let destino = proyecto(&mut falso, &raiz, "Mi Proyecto");
    con_raiz(&mut falso, &almacenamiento, &raiz);
    let servicio = ServicioProyectos::new(&almacenamiento, &falso);

    let apertura = servicio
        .preparar(destino.to_str().expect("ruta"))
        .expect("prepara apertura");
    servicio.abrir(&apertura).expect("abre editor");
    servicio
        .registrar_reciente(&apertura.ruta)
        .expect("guarda reciente");

    assert_eq!(apertura.comando, "code");
    assert_eq!(
        apertura.argumentos,
        [
            "--new-window".to_owned(),
            destino.to_string_lossy().into_owned()
        ]
    );
    let abiertos = falso.abiertos.borrow();
    assert_eq!(abiertos.len(), 1);
    assert_eq!(abiertos[0].0, "code");
    let biblioteca = almacenamiento
        .leer::<Biblioteca>()
        .expect("lee biblioteca")
        .datos;
    assert_eq!(
        biblioteca.recientes,
        [destino.to_string_lossy().into_owned()]
    );
}
