import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

// 网页端离线支持：仅在生产构建且为 http(s) 页面时注册 Service Worker
// （Tauri 桌面端使用自定义协议，本身已经是完全离线的，无需注册）
if (import.meta.env.PROD && "serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch((err) => console.warn("离线缓存注册失败", err));
  });
}
