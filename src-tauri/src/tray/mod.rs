use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Manager};

fn show(app: &AppHandle, label: &str) {
    if let Some(window) = app.get_webview_window(label) {
        let _ = window.show();
        let _ = window.unminimize();
        let _ = window.set_focus();
    }
}

pub fn init(app: &mut tauri::App) -> tauri::Result<()> {
    let item = |id: &str, text: &str| MenuItem::with_id(app, id, text, true, None::<&str>);
    let menu = Menu::with_items(
        app,
        &[
            &item("character", "แสดง Mochi")?,
            &item("hide", "ซ่อน Mochi")?,
            &PredefinedMenuItem::separator(app)?,
            &item("chat", "คุยกับ Mochi")?,
            &item("reminders", "ตั้งแจ้งเตือน & จับเวลา")?,
            &item("games", "มินิเกม")?,
            &item("settings", "ตั้งค่า")?,
            &PredefinedMenuItem::separator(app)?,
            &item("quit", "ออกจากโปรแกรม")?,
        ],
    )?;

    let mut tray = TrayIconBuilder::with_id("mochibot")
        .tooltip("MochiBot")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "quit" => app.exit(0),
            "hide" => {
                if let Some(window) = app.get_webview_window("character") {
                    let _ = window.hide();
                }
            }
            label => show(app, label),
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                show(tray.app_handle(), "character");
            }
        });
    if let Some(icon) = app.default_window_icon() {
        tray = tray.icon(icon.clone());
    }
    tray.build(app)?;
    Ok(())
}