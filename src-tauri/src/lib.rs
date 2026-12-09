//! 红房间连连看的 Tauri 运行入口，桌面端（Windows / macOS / Linux）与移动端（iOS / Android）共用。
//!
//! 前端资源（dist/）已经打包进应用，游戏完全离线运行；存档保存在 WebView 的 localStorage 中，
//! 因此这里不需要任何网络或文件系统插件。

/// `mobile_entry_point` 让同一个 `run` 在 iOS / Android 上作为原生入口被调用。
#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("红房间连连看启动失败");
}
