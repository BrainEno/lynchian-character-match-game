// 发布版本在 Windows 上不弹出额外的控制台窗口
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

/// 桌面端入口：前端资源已经打包进应用（dist/），游戏完全离线运行，
/// 存档保存在 WebView 的本地存储中，因此这里不需要任何网络或文件系统插件。
fn main() {
    tauri::Builder::default()
        .run(tauri::generate_context!())
        .expect("红房间连连看启动失败");
}
