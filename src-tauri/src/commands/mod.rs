use tauri::ipc::Invoke;
use tauri::Wry;

pub fn handler() -> impl Fn(Invoke<Wry>) -> bool + Send + Sync + 'static {
    tauri::generate_handler![ping, quit_app]
}

#[tauri::command]
fn ping() -> &'static str {
    "pong"
}

#[tauri::command]
fn quit_app(app: tauri::AppHandle) {
    app.exit(0);
}
