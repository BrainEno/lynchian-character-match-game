import { useRef, useState } from 'react';
import { exportSaveText, importSaveText, type Save } from './storage';

/**
 * 存档工具：导出成文件 / 从文件导入。
 *
 * 用途：换手机、清浏览器缓存前留个底、把进度带到另一台设备。
 * 全部在本地完成，不上传任何东西。
 */
export function SaveTools({ profile, onImport }: { profile: Save; onImport: (s: Save) => void }) {
  const [msg, setMsg] = useState<{ kind: 'ok' | 'bad'; text: string } | null>(null);
  const [confirming, setConfirming] = useState<Save | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const doExport = () => {
    try {
      const text = exportSaveText(profile);
      const blob = new Blob([text], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      a.href = url;
      a.download = `red-room-save-${stamp}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setMsg({ kind: 'ok', text: '已导出。把这份 JSON 存好，换设备时导入即可。' });
    } catch {
      setMsg({ kind: 'bad', text: '导出失败：浏览器不允许下载文件。' });
    }
  };

  const onFile = async (f: File | null) => {
    if (!f) return;
    if (f.size > 4 * 1024 * 1024) {
      setMsg({ kind: 'bad', text: '文件太大了，看起来不像存档。' });
      return;
    }
    const text = await f.text();
    const r = importSaveText(text);
    if (!r.ok) {
      setMsg({ kind: 'bad', text: `导入失败：${r.reason}` });
      return;
    }
    setConfirming(r.save);
    setMsg({
      kind: 'ok',
      text: `读到了：${r.summary.levels} 关记录 · ${r.summary.seen} 位角色 · ${r.summary.daily} 天每日 · ${r.summary.recent} 条战绩`,
    });
  };

  return (
    <div className="savetools">
      <div className="row" style={{ marginTop: 0 }}>
        <button className="btn sm" onClick={doExport}>
          导出存档
        </button>
        <button className="btn sm" onClick={() => fileRef.current?.click()}>
          导入存档
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          style={{ display: 'none' }}
          onChange={(e) => {
            void onFile(e.target.files?.[0] ?? null);
            e.target.value = '';
          }}
        />
      </div>
      {msg && <p className={'savetools-msg ' + msg.kind}>{msg.text}</p>}
      {confirming && (
        <div className="savetools-confirm">
          <p>导入会覆盖当前进度（设置也会一起替换）。确定吗？</p>
          <div className="row" style={{ marginTop: 6 }}>
            <button className="btn sm" onClick={() => setConfirming(null)}>
              取消
            </button>
            <button
              className="btn sm primary"
              onClick={() => {
                onImport(confirming);
                setConfirming(null);
                setMsg({ kind: 'ok', text: '已导入。进度、收藏与设置都换成这份文件里的了。' });
              }}
            >
              确认覆盖
            </button>
          </div>
        </div>
      )}
      <p className="savetools-note">存档只保存在这台设备的浏览器里；导出的 JSON 不含任何账号信息。</p>
    </div>
  );
}
