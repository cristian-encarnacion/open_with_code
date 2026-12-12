use open_with_code_lib::almacenamiento::Almacenamiento;
use open_with_code_lib::aplicacion::Aplicacion;
use open_with_code_lib::dominios::ajustes::{CambiosAjustes, TemaPreferencia};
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

#[test]
fn la_capa_de_aplicacion_emite_eventos_y_orquesta_dominios() {
    let temporal = tempfile::tempdir().expect("temporal");
    let almacenamiento =
        Almacenamiento::nuevo(temporal.path().to_path_buf()).expect("almacenamiento");
    let mut sistema = SistemaFalso {
        directorios: HashSet::new(),
        hijas: HashMap::new(),
    };
    let raiz = PathBuf::from("/tmp/dev");
    let proyecto = raiz.join("open_with_code");
    sistema.directorios.insert(raiz.clone());
    sistema.directorios.insert(proyecto.clone());
    sistema.hijas.insert(raiz.clone(), vec![proyecto.clone()]);

    let app = Aplicacion::nueva(&almacenamiento, &sistema);
    let salida_raiz = app.agregar_raiz(&raiz).expect("agrega raíz");
    assert_eq!(salida_raiz.eventos, ["biblioteca_cambiada"]);

    let proyectos = app.buscar_proyectos("open", None).expect("busca");
    assert_eq!(proyectos.len(), 1);

    let salida_ajustes = app
        .actualizar_ajustes(CambiosAjustes {
            tema: Some(TemaPreferencia::Oscuro),
            ..Default::default()
        })
        .expect("actualiza ajustes");
    assert_eq!(salida_ajustes.dato.tema, TemaPreferencia::Oscuro);
    assert_eq!(salida_ajustes.eventos, ["ajustes_cambiados"]);
}
