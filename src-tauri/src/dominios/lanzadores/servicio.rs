use super::modelo::{Editor, PreferenciasEditor, PreferenciasTerminal, Terminal};
use crate::dominios::ajustes::Ajustes;
use crate::dominios::biblioteca::Biblioteca;
use crate::errores::{ErrorApp, Resultado};
use crate::puertos::{RepositorioBloques, Validar};

const MAX_TEXTO: usize = 120;
const MAX_ARGUMENTOS: usize = 16;
const MAX_ARGUMENTO: usize = 200;

/// Abstracción SOLID (Open/Closed + DRY) para Editores y Terminales.
pub trait Lanzador: Validar + Clone {
    const TIPO: &'static str;
    type Preferencias;

    fn id(&self) -> &str;
    fn crear(id: String, nombre: String, comando: String, plantilla: Vec<String>) -> Self;
    fn lista(biblioteca: &Biblioteca) -> &[Self];
    fn lista_mut(biblioteca: &mut Biblioteca) -> &mut Vec<Self>;
    fn preferido(ajustes: &Ajustes) -> &str;
    fn asignar_preferido(ajustes: &mut Ajustes, id: String);
    fn empaquetar(lista: Vec<Self>, preferido: String) -> Self::Preferencias;
}

impl Lanzador for Editor {
    const TIPO: &'static str = "editor";
    type Preferencias = PreferenciasEditor;

    fn id(&self) -> &str {
        &self.id
    }
    fn crear(id: String, nombre: String, comando: String, plantilla: Vec<String>) -> Self {
        Self {
            id,
            nombre,
            comando,
            plantilla,
        }
    }
    fn lista(biblioteca: &Biblioteca) -> &[Self] {
        &biblioteca.editores
    }
    fn lista_mut(biblioteca: &mut Biblioteca) -> &mut Vec<Self> {
        &mut biblioteca.editores
    }
    fn preferido(ajustes: &Ajustes) -> &str {
        &ajustes.editor
    }
    fn asignar_preferido(ajustes: &mut Ajustes, id: String) {
        ajustes.editor = id;
    }
    fn empaquetar(editores: Vec<Self>, preferido: String) -> Self::Preferencias {
        PreferenciasEditor {
            editores,
            preferido,
        }
    }
}

impl Lanzador for Terminal {
    const TIPO: &'static str = "terminal";
    type Preferencias = PreferenciasTerminal;

    fn id(&self) -> &str {
        &self.id
    }
    fn crear(id: String, nombre: String, comando: String, plantilla: Vec<String>) -> Self {
        Self {
            id,
            nombre,
            comando,
            plantilla,
        }
    }
    fn lista(biblioteca: &Biblioteca) -> &[Self] {
        &biblioteca.terminales
    }
    fn lista_mut(biblioteca: &mut Biblioteca) -> &mut Vec<Self> {
        &mut biblioteca.terminales
    }
    fn preferido(ajustes: &Ajustes) -> &str {
        &ajustes.terminal
    }
    fn asignar_preferido(ajustes: &mut Ajustes, id: String) {
        ajustes.terminal = id;
    }
    fn empaquetar(terminales: Vec<Self>, preferido: String) -> Self::Preferencias {
        PreferenciasTerminal {
            terminales,
            preferido,
        }
    }
}

pub struct ServicioLanzadores<'a, R: RepositorioBloques, L: Lanzador> {
    repositorio: &'a R,
    _marcador: std::marker::PhantomData<L>,
}

impl<'a, R: RepositorioBloques, L: Lanzador> ServicioLanzadores<'a, R, L> {
    pub fn new(repositorio: &'a R) -> Self {
        Self {
            repositorio,
            _marcador: std::marker::PhantomData,
        }
    }

    pub fn listar(&self) -> Resultado<L::Preferencias> {
        let biblioteca = self.repositorio.leer::<Biblioteca>()?.datos;
        let ajustes = self.repositorio.leer::<Ajustes>()?.datos;
        let lista = L::lista(&biblioteca).to_vec();
        let preferido = L::preferido(&ajustes).to_owned();
        Ok(L::empaquetar(lista, preferido))
    }

    pub fn anadir(
        &self,
        id: &str,
        nombre: &str,
        comando: &str,
        plantilla: Vec<String>,
    ) -> Resultado<L::Preferencias> {
        let item = construir::<L>(id, nombre, comando, plantilla)?;
        let mut biblioteca = self.repositorio.leer::<Biblioteca>()?.datos;
        if L::lista(&biblioteca)
            .iter()
            .any(|actual| actual.id() == item.id())
        {
            return Err(ErrorApp::nuevo(
                "validacion",
                format!("Ya existe un {} con ese id", L::TIPO),
            ));
        }
        L::lista_mut(&mut biblioteca).push(item);
        self.repositorio.escribir(&biblioteca)?;
        self.listar()
    }

    pub fn actualizar(
        &self,
        id: &str,
        nombre: &str,
        comando: &str,
        plantilla: Vec<String>,
    ) -> Resultado<L::Preferencias> {
        let mut biblioteca = self.repositorio.leer::<Biblioteca>()?.datos;
        let limpio = id.trim();
        let posicion = L::lista(&biblioteca)
            .iter()
            .position(|actual| actual.id() == limpio)
            .ok_or_else(|| ErrorApp::nuevo("validacion", format!("No existe ese {}", L::TIPO)))?;
        let item = construir::<L>(id, nombre, comando, plantilla)?;
        L::lista_mut(&mut biblioteca)[posicion] = item;
        self.repositorio.escribir(&biblioteca)?;
        self.listar()
    }

    pub fn quitar(&self, id: &str) -> Resultado<L::Preferencias> {
        let id = id.trim();
        let mut biblioteca = self.repositorio.leer::<Biblioteca>()?.datos;
        let ajustes = self.repositorio.leer::<Ajustes>()?.datos;

        if L::preferido(&ajustes) == id {
            return Err(ErrorApp::nuevo(
                "validacion",
                format!("Elige otro {} antes de quitar este", L::TIPO),
            ));
        }
        if L::lista(&biblioteca).len() == 1 {
            return Err(ErrorApp::nuevo(
                "validacion",
                format!("No se puede quitar el único {}", L::TIPO),
            ));
        }
        if !L::lista(&biblioteca).iter().any(|actual| actual.id() == id) {
            return Err(ErrorApp::nuevo(
                "validacion",
                format!("No existe ese {}", L::TIPO),
            ));
        }
        L::lista_mut(&mut biblioteca).retain(|actual| actual.id() != id);
        self.repositorio.escribir(&biblioteca)?;
        self.listar()
    }

    pub fn elegir(&self, id: &str) -> Resultado<L::Preferencias> {
        let id = id.trim();
        let biblioteca = self.repositorio.leer::<Biblioteca>()?.datos;
        if !L::lista(&biblioteca).iter().any(|actual| actual.id() == id) {
            return Err(ErrorApp::nuevo(
                "validacion",
                format!("No existe ese {}", L::TIPO),
            ));
        }
        let mut ajustes = self.repositorio.leer::<Ajustes>()?.datos;
        L::asignar_preferido(&mut ajustes, id.to_owned());
        ajustes.validar()?;
        self.repositorio.escribir(&ajustes)?;
        self.listar()
    }
}

pub type ServicioEditores<'a, R> = ServicioLanzadores<'a, R, Editor>;
pub type ServicioTerminales<'a, R> = ServicioLanzadores<'a, R, Terminal>;

fn construir<L: Lanzador>(
    id: &str,
    nombre: &str,
    comando: &str,
    plantilla: Vec<String>,
) -> Resultado<L> {
    if nombre.trim().chars().count() > MAX_TEXTO || comando.trim().chars().count() > MAX_TEXTO {
        return Err(ErrorApp::nuevo(
            "validacion",
            "El nombre y el comando son demasiado largos",
        ));
    }
    if plantilla.is_empty()
        || plantilla.len() > MAX_ARGUMENTOS
        || plantilla
            .iter()
            .any(|arg| arg.chars().count() > MAX_ARGUMENTO)
    {
        return Err(ErrorApp::nuevo(
            "validacion",
            "La plantilla tiene demasiados argumentos",
        ));
    }
    let item = L::crear(
        id.trim().to_owned(),
        nombre.trim().to_owned(),
        comando.trim().to_owned(),
        plantilla
            .into_iter()
            .map(|arg| arg.trim().to_owned())
            .collect(),
    );
    item.validar()?;
    Ok(item)
}
