#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
#[tauri::command]
fn ambiente() -> String {
 format!("Pesquisa local • {} • v{}",std::env::consts::OS,env!("CARGO_PKG_VERSION"))
}
use tauri_plugin_opener::OpenerExt;
#[tauri::command]
fn abrir_google(app: tauri::AppHandle, url: String) -> Result<(), String> {
    match url.as_str() {
        "https://console.cloud.google.com/" |
        "https://console.cloud.google.com/projectcreate" |
        "https://console.cloud.google.com/apis/library/youtube.googleapis.com" |
        "https://console.cloud.google.com/apis/credentials" => {
            app.opener().open_url(url, None::<&str>).map_err(|e| e.to_string())
        }
        _ => Err("Endereço não autorizado".to_string())
    }
}
fn main(){
 tauri::Builder::default().plugin(tauri_plugin_opener::init()).invoke_handler(tauri::generate_handler![ambiente, abrir_google])
 .run(tauri::generate_context!()).expect("Falha ao iniciar o aplicativo");
}
