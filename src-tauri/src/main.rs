#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
#[tauri::command]
fn ambiente() -> String {
 format!("Pesquisa local • {} • v{}",std::env::consts::OS,env!("CARGO_PKG_VERSION"))
}
fn main(){
 tauri::Builder::default().invoke_handler(tauri::generate_handler![ambiente])
 .run(tauri::generate_context!()).expect("Falha ao iniciar o aplicativo");
}
