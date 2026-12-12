use crate::dominios::biblioteca::{Biblioteca, Proyecto, ServicioBiblioteca};
use crate::errores::Resultado;
use crate::puertos::{RepositorioBloques, Sistema};
use std::path::Path;
use unicode_normalization::{char::is_combining_mark, UnicodeNormalization};

pub struct ServicioBusqueda<'a, R: RepositorioBloques, S: Sistema> {
    repositorio: &'a R,
    sistema: &'a S,
}

impl<'a, R: RepositorioBloques, S: Sistema> ServicioBusqueda<'a, R, S> {
    pub fn new(repositorio: &'a R, sistema: &'a S) -> Self {
        Self {
            repositorio,
            sistema,
        }
    }

    pub fn buscar(&self, consulta: &str) -> Resultado<Vec<Proyecto>> {
        self.buscar_en(consulta, None)
    }

    pub fn buscar_en(&self, consulta: &str, raiz: Option<&str>) -> Resultado<Vec<Proyecto>> {
        let biblioteca = self.repositorio.leer::<Biblioteca>()?.datos;
        let proyectos = ServicioBiblioteca::new(self.repositorio, self.sistema)
            .listar_con_biblioteca(&biblioteca, false)?;
        let proyectos = match raiz {
            Some(raiz) if !raiz.trim().is_empty() => {
                let raiz = Path::new(raiz.trim());
                proyectos
                    .into_iter()
                    .filter(|proyecto| proyecto.raiz.as_path() == raiz)
                    .collect()
            }
            _ => proyectos,
        };
        Ok(ordenar(proyectos, &biblioteca, consulta))
    }
}

fn normalizar(texto: &str) -> String {
    texto
        .to_lowercase()
        .nfd()
        .filter(|caracter| !is_combining_mark(*caracter))
        .collect()
}

fn ordenar(proyectos: Vec<Proyecto>, biblioteca: &Biblioteca, consulta: &str) -> Vec<Proyecto> {
    let aguja = normalizar(consulta);
    let sin_filtro = aguja.is_empty();
    let mut candidatos: Vec<(Proyecto, bool, usize, String)> = proyectos
        .into_iter()
        .filter_map(|proyecto| {
            let nombre = normalizar(&proyecto.nombre);
            if !sin_filtro && !nombre.contains(&aguja) {
                return None;
            }
            let favorito = proyecto.metadatos.favorito;
            let clave = proyecto.ruta.to_string_lossy();
            let reciente = biblioteca
                .recientes
                .iter()
                .position(|ruta| ruta == clave.as_ref())
                .unwrap_or(usize::MAX);
            Some((proyecto, favorito, reciente, nombre))
        })
        .collect();

    candidatos.sort_by(|a, b| b.1.cmp(&a.1).then(a.2.cmp(&b.2)).then(a.3.cmp(&b.3)));

    candidatos
        .into_iter()
        .map(|(proyecto, _, _, _)| proyecto)
        .collect()
}
