// 发布版本在 Windows 上不弹出额外的控制台窗口
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

/// 桌面端入口：实际的启动逻辑在 lib.rs 中，与移动端共用。
fn main() {
    red_room_link_lib::run();
}
