use open_with_code_lib::almacenamiento::Almacenamiento;
use open_with_code_lib::dominios::biblioteca::ServicioBiblioteca;
use open_with_code_lib::dominios::lanzadores::ServicioTerminales;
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
fn anade_valida_y_elige_un_terminal() {
    let (_temporal, almacenamiento, _falso) = escenario();
    let servicio = ServicioTerminales::new(&almacenamiento);

    let resultado = servicio
        .anadir(
            "kitty",
            "Kitty",
            "kitty",
            vec!["--directory".to_owned(), "{path}".to_owned()],
        )
        .expect("añade terminal");
    assert_eq!(resultado.terminales.len(), 2);
    assert_eq!(resultado.preferido, "gnome-terminal");
    assert_eq!(servicio.elegir("kitty").expect("elige").preferido, "kitty");

    assert!(servicio
        .anadir("kitty", "Kitty", "kitty", vec!["{path}".to_owned()])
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
            vec!["{path}".to_owned(), " ".to_owned()],
        )
        .is_err());
}

#[test]
fn actualiza_un_terminal_sin_cambiar_su_id() {
    let (_temporal, almacenamiento, _falso) = escenario();
    let servicio = ServicioTerminales::new(&almacenamiento);
    servicio
        .anadir("kitty", "Kitty", "kitty", vec!["{path}".to_owned()])
        .expect("añade terminal");

    let resultado = servicio
        .actualizar(
            "kitty",
            "Kitty Terminal",
            "kitty-new",
            vec!["--directory".to_owned(), "{path}".to_owned()],
        )
        .expect("actualiza terminal");
    let kitty = resultado
        .terminales
        .iter()
        .find(|terminal| terminal.id == "kitty")
        .unwrap();
    assert_eq!(kitty.nombre, "Kitty Terminal");
    assert_eq!(kitty.comando, "kitty-new");
    assert_eq!(kitty.plantilla, ["--directory", "{path}"]);
    assert_eq!(resultado.terminales.len(), 2);

    assert!(servicio
        .actualizar("inexistente", "Kitty", "kitty", vec!["{path}".to_owned()])
        .is_err());
}

#[test]
fn quita_solo_terminales_no_elegidos() {
    let (_temporal, almacenamiento, _falso) = escenario();
    let servicio = ServicioTerminales::new(&almacenamiento);
    servicio
        .anadir("kitty", "Kitty", "kitty", vec!["{path}".to_owned()])
        .expect("añade terminal");

    assert_eq!(servicio.quitar("kitty").expect("quita").terminales.len(), 1);
    assert!(servicio.quitar("gnome-terminal").is_err());
}

#[test]
fn el_terminal_abre_en_la_carpeta_del_proyecto() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let ruta = con_proyecto(&mut falso, &almacenamiento, "Mi Proyecto");
    let servicio = ServicioProyectos::new(&almacenamiento, &falso);

    let apertura = servicio
        .preparar_terminal(ruta.to_str().expect("ruta"))
        .expect("prepara terminal");
    servicio.abrir(&apertura).expect("abre terminal");

    assert_eq!(apertura.ruta, ruta.to_string_lossy());
    assert_eq!(apertura.comando, "gnome-terminal");
    assert_eq!(
        apertura.argumentos,
        [
            "--working-directory".to_owned(),
            ruta.to_string_lossy().into_owned()
        ]
    );
    let abiertos = falso.abiertos.borrow();
    assert_eq!(abiertos.len(), 1);
    assert_eq!(abiertos[0].0, "gnome-terminal");
    assert_eq!(abiertos[0].1, apertura.argumentos);
}

#[test]
fn cambia_el_comando_al_elegir_otro_terminal() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    let ruta = con_proyecto(&mut falso, &almacenamiento, "Café");
    ServicioTerminales::new(&almacenamiento)
        .anadir(
            "kitty",
            "Kitty",
            "kitty",
            vec!["--directory".to_owned(), "{path}".to_owned()],
        )
        .expect("añade terminal");

    let antes = ServicioProyectos::new(&almacenamiento, &falso)
        .preparar_terminal(ruta.to_str().expect("ruta"))
        .expect("prepara terminal");
    ServicioTerminales::new(&almacenamiento)
        .elegir("kitty")
        .expect("elige terminal");
    let despues = ServicioProyectos::new(&almacenamiento, &falso)
        .preparar_terminal(ruta.to_str().expect("ruta"))
        .expect("prepara terminal");

    assert_eq!(antes.comando, "gnome-terminal");
    assert_eq!(despues.comando, "kitty");
    assert_eq!(despues.argumentos[1], ruta.to_string_lossy());
}

#[test]
fn el_terminal_rechaza_rutas_fuera_de_las_raices() {
    let (_temporal, almacenamiento, mut falso) = escenario();
    con_proyecto(&mut falso, &almacenamiento, "Dentro");
    let fuera = PathBuf::from("/tmp/otro/proyecto");
    falso.directorios.insert(fuera.clone());
    let servicio = ServicioProyectos::new(&almacenamiento, &falso);

    assert!(servicio.preparar_terminal("").is_err());
    assert!(servicio.preparar_terminal("/tmp/no-existe").is_err());
    assert!(servicio
        .preparar_terminal(fuera.to_str().expect("ruta"))
        .is_err());
}
