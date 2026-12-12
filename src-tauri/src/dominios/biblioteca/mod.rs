mod modelo;
pub(crate) mod rutas;
mod servicio;

pub use modelo::{Biblioteca, Metadatos, Proyecto, Raiz};
pub use servicio::ServicioBiblioteca;
