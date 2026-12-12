use super::modelo::{Biblioteca, Metadatos, Proyecto, Raiz};
use super::rutas::ruta_proyecto;
use crate::errores::{ErrorApp, Resultado};
use crate::puertos::{RepositorioBloques, Sistema, Validar};
use std::collections::BTreeSet;
use std::path::Path;

pub struct ServicioBiblioteca<'a, R: RepositorioBloques, S: Sistema> {
    repositorio: &'a R,
    sistema: &'a S,
}

impl<'a, R: RepositorioBloques, S: Sistema> ServicioBiblioteca<'a, R, S> {
    pub fn new(repositorio: &'a R, sistema: &'a S) -> Self {
        Self {
            repositorio,
            sistema,
        }
    }

    pub fn listar_raices(&self) -> Resultado<Vec<Raiz>> {
        Ok(self.leer()?.raices)
    }

    pub fn agregar_raiz(&self, ruta: &Path) -> Resultado<Biblioteca> {
        if !self.sistema.existe_directorio(ruta) {
            return Err(ErrorApp::nuevo("ruta", "La carpeta no existe"));
        }
        let normalizada = self.sistema.normalizar(ruta)?;
        let mut biblioteca = self.leer()?;
        if biblioteca
            .raices
            .iter()
            .any(|raiz| raiz.ruta == normalizada)
        {
            return Err(ErrorApp::nuevo("ruta", "Esa carpeta ya está añadida"));
        }
        biblioteca.raices.push(Raiz { ruta: normalizada });
        biblioteca.raices.sort_by(|a, b| a.ruta.cmp(&b.ruta));
        self.repositorio.escribir(&biblioteca)?;
        Ok(biblioteca)
    }

    pub fn quitar_raiz(&self, ruta: &Path) -> Resultado<Biblioteca> {
        let mut biblioteca = self.leer()?;
        biblioteca.raices.retain(|raiz| raiz.ruta != ruta);
        self.repositorio.escribir(&biblioteca)?;
        Ok(biblioteca)
    }

    pub fn actualizar_metadatos(&self, ruta: &str, metadatos: Metadatos) -> Resultado<Proyecto> {
        let metadatos = limpiar_metadatos(metadatos);
        metadatos.validar()?;

        let (clave, mut biblioteca) = ruta_proyecto(self.repositorio, self.sistema, ruta)?;
        if let Some(editor) = &metadatos.editor {
            if !biblioteca
                .editores
                .iter()
                .any(|actual| &actual.id == editor)
            {
                return Err(ErrorApp::nuevo("validacion", "No existe ese editor"));
            }
        }

        biblioteca
            .proyectos
            .insert(clave.clone(), metadatos.clone());
        self.repositorio.escribir(&biblioteca)?;

        let ruta_proyecto = std::path::PathBuf::from(&clave);
        Ok(Proyecto {
            nombre: metadatos.nombre.clone().unwrap_or_else(|| {
                ruta_proyecto
                    .file_name()
                    .and_then(|nombre| nombre.to_str())
                    .unwrap_or_default()
                    .to_owned()
            }),
            raiz: ruta_proyecto
                .parent()
                .unwrap_or_else(|| Path::new(""))
                .to_path_buf(),
            ruta: ruta_proyecto,
            metadatos,
        })
    }

    pub fn listar_proyectos(&self) -> Resultado<Vec<Proyecto>> {
        let biblioteca = self.leer()?;
        self.listar_con_biblioteca(&biblioteca, false)
    }

    pub fn listar_todos_proyectos(&self) -> Resultado<Vec<Proyecto>> {
        let biblioteca = self.leer()?;
        self.listar_con_biblioteca(&biblioteca, true)
    }

    pub fn listar_con_biblioteca(
        &self,
        biblioteca: &Biblioteca,
        incluir_ocultos: bool,
    ) -> Resultado<Vec<Proyecto>> {
        let mut proyectos = Vec::with_capacity(biblioteca.raices.len() * 8);

        for raiz in &biblioteca.raices {
            for hija in self.sistema.hijas(&raiz.ruta)? {
                let nombre = hija
                    .file_name()
                    .and_then(|nombre| nombre.to_str())
                    .unwrap_or_default()
                    .to_owned();
                if nombre.starts_with('.') || !self.sistema.es_directorio(&hija) {
                    continue;
                }
                let clave = hija.to_string_lossy().into_owned();
                let metadatos = biblioteca.proyectos.get(&clave);
                if !incluir_ocultos && metadatos.is_some_and(|meta| meta.oculto) {
                    continue;
                }
                proyectos.push(Proyecto {
                    ruta: hija,
                    nombre,
                    raiz: raiz.ruta.clone(),
                    metadatos: metadatos.cloned().unwrap_or_default(),
                });
            }
        }

        proyectos.sort_by(|a, b| a.nombre.to_lowercase().cmp(&b.nombre.to_lowercase()));
        proyectos.dedup_by(|a, b| a.ruta == b.ruta);
        Ok(proyectos)
    }

    fn leer(&self) -> Resultado<Biblioteca> {
        Ok(self.repositorio.leer::<Biblioteca>()?.datos)
    }
}

fn limpiar_metadatos(metadatos: Metadatos) -> Metadatos {
    let texto = |valor: Option<String>| {
        valor
            .map(|texto| texto.trim().to_owned())
            .filter(|texto| !texto.is_empty())
    };
    let etiquetas: BTreeSet<String> = metadatos
        .etiquetas
        .into_iter()
        .map(|etiqueta| etiqueta.trim().to_owned())
        .filter(|etiqueta| !etiqueta.is_empty())
        .collect();

    Metadatos {
        nombre: texto(metadatos.nombre),
        etiquetas: etiquetas.into_iter().collect(),
        categoria: texto(metadatos.categoria),
        favorito: metadatos.favorito,
        editor: texto(metadatos.editor),
        oculto: metadatos.oculto,
    }
}
