mod atomico;

use crate::errores::Resultado;
use crate::puertos::{Bloque, Lectura, RepositorioBloques};
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;

const LIMITE_BYTES: u64 = 1_000_000;

#[derive(Debug, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
struct Envelope<T> {
    version: u32,
    datos: T,
}

#[derive(Debug, Clone)]
pub struct Almacenamiento {
    raiz: PathBuf,
}

impl Almacenamiento {
    pub fn nuevo(raiz: PathBuf) -> Resultado<Self> {
        fs::create_dir_all(&raiz)?;
        Ok(Self { raiz })
    }

    pub fn leer<T: Bloque>(&self) -> Resultado<Lectura<T>> {
        let ruta = self.ruta::<T>();
        if !ruta.exists() {
            let datos = T::default();
            self.escribir(&datos)?;
            return Ok(Lectura {
                datos,
                recuperado: false,
            });
        }

        if fs::metadata(&ruta)?.len() > LIMITE_BYTES {
            let respaldo = self.ruta_respaldo(T::NOMBRE);
            fs::copy(&ruta, respaldo)?;
            return self.reparar();
        }

        let contenido = fs::read(&ruta)?;
        let envelope = serde_json::from_slice::<Envelope<T>>(&contenido);
        let valido = envelope
            .ok()
            .filter(|envelope| envelope.version == T::VERSION)
            .and_then(|envelope| envelope.datos.validar().ok().map(|()| envelope.datos));

        match valido {
            Some(datos) => Ok(Lectura {
                datos,
                recuperado: false,
            }),
            None => {
                fs::write(self.ruta_respaldo(T::NOMBRE), contenido)?;
                self.reparar()
            }
        }
    }

    pub fn escribir<T: Bloque>(&self, datos: &T) -> Resultado<()> {
        let contenido = serde_json::to_vec_pretty(&Envelope {
            version: T::VERSION,
            datos,
        })?;
        atomico::escribir_atomico(&self.ruta::<T>(), &contenido)
    }

    pub fn ruta<T: Bloque>(&self) -> PathBuf {
        self.raiz.join(format!("{}.json", T::NOMBRE))
    }

    fn reparar<T: Bloque>(&self) -> Resultado<Lectura<T>> {
        let datos = T::default();
        self.escribir(&datos)?;
        Ok(Lectura {
            datos,
            recuperado: true,
        })
    }

    fn ruta_respaldo(&self, nombre: &str) -> PathBuf {
        let directo = self.raiz.join(format!("{nombre}.json.danado"));
        if !directo.exists() {
            return directo;
        }
        let mut numero: u32 = 1;
        loop {
            let candidato = self.raiz.join(format!("{nombre}.json.danado.{numero}"));
            if !candidato.exists() {
                return candidato;
            }
            numero = numero.saturating_add(1);
        }
    }
}

impl RepositorioBloques for Almacenamiento {
    fn leer<T: Bloque>(&self) -> Resultado<Lectura<T>> {
        Almacenamiento::leer(self)
    }

    fn escribir<T: Bloque>(&self, datos: &T) -> Resultado<()> {
        Almacenamiento::escribir(self, datos)
    }
}
