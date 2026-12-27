use tauri::{Manager, PhysicalPosition};

/// วาง Mochi ที่มุมขวาล่างของจอหลัก เหนือ taskbar
pub fn init(app: &mut tauri::App) -> tauri::Result<()> {
    let Some(window) = app.get_webview_window("character") else {
        return Ok(());
    };
    if let Some(monitor) = window.primary_monitor()? {
        let area = monitor.work_area();
        let size = window.outer_size()?;
        window.set_position(PhysicalPosition::new(
            area.position.x + area.size.width as i32 - size.width as i32,
            area.position.y + area.size.height as i32 - size.height as i32,
        ))?;
    }
    Ok(())
}