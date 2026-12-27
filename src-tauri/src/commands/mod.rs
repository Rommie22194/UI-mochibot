use tauri::ipc::Invoke;
use tauri::Wry;

pub fn handler() -> impl Fn(Invoke<Wry>) -> bool + Send + Sync + 'static {
    tauri::generate_handler![ping]
}

#[tauri::command]
fn ping() -> &'static str {
    "pong"
}
