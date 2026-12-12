use crate::dominios::ajustes::Ajustes;
use crate::dominios::biblioteca::rutas::ruta_proyecto;
use crate::dominios::biblioteca::Biblioteca;
use crate::errores::{ErrorApp, Resultado};
use crate::puertos::{RepositorioBloques, Sistema, Validar};

const MAX_RECIENTES: usize = 12;

pub struct Apertura {
    pub ruta: String,
    pub comando: String,
    pub argumentos: Vec<String>,
}

pub struct ServicioProyectos<'a, R: RepositorioBloques, S: Sistema> {
    repositorio: &'a R,
    sistema: &'a S,
}

impl<'a, R: RepositorioBloques, S: Sistema> ServicioProyectos<'a, R, S> {
    pub fn new(repositorio: &'a R, sistema: &'a S) -> Self {
        Self {
            repositorio,
            sistema,
        }
    }

    pub fn preparar(&self, ruta: &str) -> Resultado<Apertura> {
        let (destino, biblioteca) = ruta_proyecto(self.repositorio, self.sistema, ruta)?;
        let ajustes = self.repositorio.leer::<Ajustes>()?.datos;
        let editor_id = biblioteca
            .proyectos
            .get(&destino)
            .and_then(|metadatos| metadatos.editor.as_deref())
            .unwrap_or(&ajustes.editor);
        let editor = biblioteca
            .editores
            .iter()
            .find(|editor| editor.id == editor_id)
            .or_else(|| {
                biblioteca
                    .editores
                    .iter()
                    .find(|editor| editor.id == ajustes.editor)
            })
            .or_else(|| biblioteca.editores.first())
            .ok_or_else(|| ErrorApp::nuevo("editor", "No hay editores configurados"))?;
        editor.validar()?;

        Ok(Apertura {
            ruta: destino.clone(),
            comando: editor.comando.clone(),
            argumentos: sustituir(&editor.plantilla, &destino),
        })
    }

    pub fn preparar_con_editor(&self, ruta: &str, id_editor: &str) -> Resultado<Apertura> {
        let (destino, biblioteca) = ruta_proyecto(self.repositorio, self.sistema, ruta)?;
        let editor = biblioteca
            .editores
            .iter()
            .find(|editor| editor.id == id_editor)
            .ok_or_else(|| ErrorApp::nuevo("editor", "Ese editor no está configurado"))?;
        editor.validar()?;
        Ok(Apertura {
            ruta: destino.clone(),
            comando: editor.comando.clone(),
            argumentos: sustituir(&editor.plantilla, &destino),
        })
    }

    pub fn preparar_terminal(&self, ruta: &str) -> Resultado<Apertura> {
        let (destino, biblioteca) = ruta_proyecto(self.repositorio, self.sistema, ruta)?;
        let ajustes = self.repositorio.leer::<Ajustes>()?.datos;
        let terminal = biblioteca
            .terminales
            .iter()
            .find(|terminal| terminal.id == ajustes.terminal)
            .or_else(|| biblioteca.terminales.first())
            .ok_or_else(|| ErrorApp::nuevo("terminal", "No hay terminales configurados"))?;
        terminal.validar()?;

        Ok(Apertura {
            ruta: destino.clone(),
            comando: terminal.comando.clone(),
            argumentos: sustituir(&terminal.plantilla, &destino),
        })
    }

    pub fn preparar_explorador(&self, ruta: &str) -> Resultado<Apertura> {
        let (destino, _) = ruta_proyecto(self.repositorio, self.sistema, ruta)?;
        Ok(Apertura {
            ruta: destino.clone(),
            comando: "xdg-open".to_owned(),
            argumentos: vec![destino],
        })
    }

    pub fn abrir(&self, apertura: &Apertura) -> Resultado<()> {
        self.sistema.abrir(&apertura.comando, &apertura.argumentos)
    }

    pub fn registrar_reciente(&self, ruta: &str) -> Resultado<()> {
        let mut biblioteca = self.repositorio.leer::<Biblioteca>()?.datos;
        biblioteca.recientes.retain(|reciente| reciente != ruta);
        biblioteca.recientes.insert(0, ruta.to_owned());
        biblioteca.recientes.truncate(MAX_RECIENTES);
        self.repositorio.escribir(&biblioteca)
    }
}

fn sustituir(plantilla: &[String], destino: &str) -> Vec<String> {
    plantilla
        .iter()
        .map(|argumento| {
            if argumento == "{path}" {
                destino.to_owned()
            } else {
                argumento.clone()
            }
        })
        .collect()
}
