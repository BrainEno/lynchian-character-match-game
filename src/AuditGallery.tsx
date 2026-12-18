import { CHARACTERS } from './data/characters';
import { Scene } from './art/scenes';
import { oldArt } from './art/auditOld';
import { Portrait } from './art/Sprite';

/** 严重不符清单：重设计前后的对照画廊（审阅通过前不对局替换） */
const REDESIGNS: { id: string; verdict: string; fixes: string[] }[] = [
  {
    id: 'mike',
    verdict: '严重不符 · 已重绘',
    fixes: [
      '去掉凭空发明的鸭舌帽——原作的 Mike 从不戴帽',
      '发色改为向后梳的灰白发（Hawk 口中的「white-haired bearded one-armed man」）',
      '断臂刺青由抽象红线改为「MOM」字样（原作刺青原文）',
      '空袖管金纽扣、灰山羊胡、老年面容——原样保留',
    ],
  },
  {
    id: 'woodsman',
    verdict: '严重不符 · 已重绘',
    fixes: [
      '去掉凭空发明的宽檐帽——原作伐木工不戴帽，乱发沾满煤灰',
      '脸由灰色条纹改为近乎全黑的煤灰脸（原作「soot-stained, pitch-black」）',
      '保留收音机与「This is the water」绿色噪声——正确且点睛',
      '补纠结乱胡、脏污衬衫领',
    ],
  },
  {
    id: 'experiment',
    verdict: '严重不符 · 已重绘',
    fixes: [
      '「会说话的枯树」整体替换为原作真实形象：核爆虚空中的苍白人形',
      '头侧两只小角 + 占半张脸的裂口巨口（原作 no facial features except a gaping mouth）',
      '吐出的卵中一颗裹着鲍勃的脸（原作「eggs… one containing BOB」）',
      '角色文案同步修正（枯树 → 苍白人形）',
    ],
  },
];

const PENDING = [
  '莎拉·帕尔默：去掉发明的墨镜、发色改红棕卷发（剥脸符号保留）',
  '奥黛丽·霍恩：补标志性的蓝色发带、上衣改灰蓝/深色',
  '菲得·劳萨：发色改亮橙、胸甲改裸露上身 + 翼形护裆',
  '本·霍恩：粉腮红改为全脸白妆 + 眼线（Stockwell 自己的设计）',
  '戴安：白金发改金棕（Laura Dern 的 honey blonde）',
  '巨人：补原剧标志性的红色领结',
];

function OldPortrait({ id }: { id: string }) {
  const c = CHARACTERS.find((x) => x.id === id);
  const draw = oldArt[id];
  if (!c || !draw) return null;
  return (
    <svg viewBox="0 0 100 120" style={{ width: '100%', height: '100%', display: 'block' }} aria-hidden="true">
      <Scene k={c.scene} />
      {draw()}
      <rect width="100" height="120" fill="url(#g-floor)" />
      <rect width="100" height="120" fill="url(#g-vig)" />
    </svg>
  );
}

export function AuditGallery({ onBack }: { onBack: () => void }) {
  return (
    <div className="screen audit-screen" style={{ color: '#e8e2d2', fontFamily: "'Noto Serif SC', 'Songti SC', serif" }}>
      <div className="scroll" style={{ padding: 'clamp(16px, 3vw, 36px)' }}>
      <header style={{ maxWidth: 980, margin: '0 auto 8px' }}>
        <button
          onClick={onBack}
          style={{
            background: 'none',
            border: '1px solid #6b5a3a',
            color: '#e8e2d2',
            padding: '6px 14px',
            cursor: 'pointer',
            fontFamily: 'inherit',
            marginBottom: 14,
          }}
        >
          ← 返回标题
        </button>
        <h1 style={{ fontSize: 'clamp(22px, 3.4vw, 34px)', letterSpacing: '0.06em', margin: '0 0 6px' }}>
          角色形象考据 · 重设计审阅
        </h1>
        <p style={{ color: '#b6a888', lineHeight: 1.8, margin: '0 0 4px' }}>
          全部 70 位角色已逐一对照原作核验。以下 3 个判定为
          <b style={{ color: '#e0b050' }}> 严重不符</b>，已按原作重绘——
          <b style={{ color: '#e0b050' }}> 未经您确认前不会替换进正式对局</b>。
          完整报告已存入 Google Drive：《红房间连连看》大卫·林奇角色形象考据审核报告。
        </p>
      </header>

      {REDESIGNS.map(({ id, verdict, fixes }) => {
        const c = CHARACTERS.find((x) => x.id === id)!;
        return (
          <section
            key={id}
            style={{
              maxWidth: 980,
              margin: '22px auto',
              border: '1px solid #4a3f2a',
              background: 'rgba(12, 9, 16, 0.72)',
              padding: 'clamp(12px, 2vw, 22px)',
            }}
          >
            <h2 style={{ fontSize: 20, margin: '0 0 4px', letterSpacing: '0.04em' }}>
              {c.zh} <span style={{ color: '#8d8267', fontSize: 14 }}>{c.en}</span>
            </h2>
            <div style={{ color: '#e0b050', fontSize: 14, marginBottom: 14 }}>{verdict} · {c.work}</div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
              <figure style={{ margin: 0 }}>
                <div style={{ aspectRatio: '100 / 120', border: '1px solid #5a4a33', background: '#000', maxWidth: 260 }}>
                  <OldPortrait id={id} />
                </div>
                <figcaption style={{ color: '#9a8d70', fontSize: 13, marginTop: 6, textAlign: 'center' }}>✗ 修改前</figcaption>
              </figure>
              <figure style={{ margin: 0 }}>
                <div style={{ aspectRatio: '100 / 120', border: '1px solid #b9974f', background: '#000', maxWidth: 260 }}>
                  <Portrait id={id} />
                </div>
                <figcaption style={{ color: '#e0b050', fontSize: 13, marginTop: 6, textAlign: 'center' }}>✓ 修改后（待审）</figcaption>
              </figure>
              <ul style={{ margin: 0, paddingLeft: 18, color: '#cfc4a8', fontSize: 14, lineHeight: 2 }}>
                {fixes.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}

      <section style={{ maxWidth: 980, margin: '26px auto', border: '1px dashed #4a3f2a', padding: '16px 20px' }}>
        <h2 style={{ fontSize: 17, margin: '0 0 8px', color: '#c9bb96' }}>第二批候选（明显不符，尚未重绘，待您拍板）</h2>
        <ul style={{ margin: 0, paddingLeft: 18, color: '#a99d80', fontSize: 14, lineHeight: 1.9 }}>
          {PENDING.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      </section>

      <p style={{ maxWidth: 980, margin: '18px auto 40px', color: '#8d8267', fontSize: 13, lineHeight: 1.9 }}>
        其余 61 个形象验证通过（含 7 个「初看可疑、考据后证明游戏正确」的防误伤项：杜鲁门的牛仔帽、韦利的帽子、罗丝的红顶鸟屋、黄衣人、邪恶女巫、来自异地的人的红西装、本·霍恩的白妆文案）。
        看完后告诉我：① 这 3 个是否替换；② 第二批 6 个是否也重绘；③ 实验体文案修正是否随替换生效。
      </p>
      </div>
    </div>
  );
}
