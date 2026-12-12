use tauri::Manager;

pub mod almacenamiento;
pub mod aplicacion;
mod comandos;
pub mod dominios;
pub mod errores;
mod estado;
mod eventos;
pub mod puertos;
pub mod sistema;
mod ventanas;

pub fn run() {
    let mut builder = tauri::Builder::default();

    #[cfg(desktop)]
    {
        builder = builder.plugin(tauri_plugin_single_instance::init(|app, _args, _cwd| {
            if let Err(error) = ventanas::enfocar_principal(app) {
                eprintln!("No se pudo enfocar la ventana principal: {}", error);
            }
        }));
    }

    let builder = builder
        .plugin(tauri_plugin_dialog::init())
        .setup(|app| {
            app.manage(estado::Estado::nuevo(app.handle())?);
            ventanas::preparar_principal(app.handle())?;
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            comandos::ajustes::actualizar_ajustes,
            comandos::ajustes::leer_ajustes,
            comandos::biblioteca::actualizar_metadatos,
            comandos::biblioteca::anadir_raiz,
            comandos::biblioteca::listar_raices,
            comandos::biblioteca::listar_todos_proyectos,
            comandos::biblioteca::quitar_raiz,
            comandos::busqueda::buscar_proyectos,
            comandos::editores::actualizar_editor,
            comandos::editores::anadir_editor,
            comandos::editores::elegir_editor,
            comandos::editores::listar_editores,
            comandos::editores::quitar_editor,
            comandos::proyectos::abrir_explorador,
            comandos::proyectos::abrir_proyecto,
            comandos::proyectos::abrir_proyecto_con_editor,
            comandos::respaldo::exportar_datos,
            comandos::respaldo::importar_datos,
            comandos::respaldo::restablecer_datos,
            comandos::temas::importar_tema,
            comandos::temas::listar_temas,
            comandos::temas::quitar_tema,
            comandos::terminales::abrir_terminal,
            comandos::terminales::actualizar_terminal,
            comandos::terminales::anadir_terminal,
            comandos::terminales::elegir_terminal,
            comandos::terminales::listar_terminales,
            comandos::terminales::quitar_terminal
        ]);

    if let Err(error) = builder.run(tauri::generate_context!()) {
        eprintln!("No se pudo iniciar la aplicación: {}", error);
        std::process::exit(1);
    }
}
