mod modelo;
mod servicio;

pub use modelo::{Editor, PreferenciasEditor, PreferenciasTerminal, Terminal};
pub use servicio::{Lanzador, ServicioEditores, ServicioLanzadores, ServicioTerminales};
