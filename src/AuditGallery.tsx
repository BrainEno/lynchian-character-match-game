import { CHARACTERS } from './data/characters';
import { Scene } from './art/scenes';
import { oldArt } from './art/auditOld';
import { Portrait } from './art/Sprite';

interface Item {
  no: string;
  id: string;
  verdict: string;
  fixes: string[];
}

interface Group {
  key: string;
  title: string;
  hint: string;
  items: Item[];
}

/** 全部需要改进的图标：按组编号，重绘前 vs 重绘后对照（审阅通过前不对局替换） */
const GROUPS: Group[] = [
  {
    key: 'A',
    title: 'A 组 · 严重不符',
    hint: '画的实体或服装与原作根本不同，林奇影迷一眼会认错人',
    items: [
      {
        no: 'A1',
        id: 'experiment',
        verdict: '已重绘',
        fixes: [
          '「会说话的枯树」→ 核爆虚空中的苍白人形（原作 no facial features except a gaping mouth）',
          '头侧两只小角 + 占半张脸的裂口巨口',
          '吐出的卵中一颗裹着鲍勃的脸（原作「eggs… one containing BOB」）',
          '角色文案同步修正（枯树 → 苍白人形）',
        ],
      },
      {
        no: 'A2',
        id: 'woodsman',
        verdict: '已重绘',
        fixes: [
          '去掉凭空发明的宽檐帽——原作伐木工不戴帽，乱发沾满煤灰',
          '灰色条纹脸 → 近乎全黑的煤灰脸（原作 soot-stained, pitch-black）',
          '保留收音机与绿色噪声——正确且点睛',
        ],
      },
      {
        no: 'A3',
        id: 'mike',
        verdict: '已重绘',
        fixes: [
          '去掉凭空发明的鸭舌帽——原作的 Mike 从不戴帽',
          '发色改为向后梳的灰白发（Hawk 口中的 white-haired bearded one-armed man）',
          '刺青由抽象红线改为「MOM」字样（原作刺青原文，路径描边实现）',
          '空袖管金纽扣、灰山羊胡、老年面容——原样保留',
        ],
      },
    ],
  },
  {
    key: 'B',
    title: 'B 组 · 中度不符',
    hint: '关键标志物缺失或明显错误（发色、标志性配饰、妆容）',
    items: [
      {
        no: 'B1',
        id: 'sarah',
        verdict: '已重绘',
        fixes: [
          '去掉凭空添加的墨镜——「剥脸」名场面中她未戴眼镜，遮掉了极具表现力的双眼',
          '近黑发色 → 红棕卷发（Grace Zabriskie 的真实发色）',
          '剥脸符号、香烟——原样保留',
        ],
      },
      {
        no: 'B2',
        id: 'audrey',
        verdict: '已重绘',
        fixes: [
          '补上标志性的蓝色发带（影迷周边中最常见的她的符号）',
          '粉色上衣 → 深蓝灰（她的配色不是粉色）',
          '樱桃梗、唱片光环、珍珠项链——原样保留',
        ],
      },
      {
        no: 'B3',
        id: 'feyd',
        verdict: '已重绘',
        fixes: [
          '浅黄尖发 → 亮橙色尖发（Sting 的 shock of bright orange hair）',
          '金属胸甲 → 裸露涂油的上身（原作角斗场造型）',
          '补上翼形黑色护裆（winged leather codpiece）',
        ],
      },
      {
        no: 'B4',
        id: 'ben',
        verdict: '已重绘',
        fixes: [
          '粉腮红 → 全脸扑白粉 + 眼线（Stockwell 自己设计的 white make-up, eyeliner）',
          '紫色西装 → 金色印花西装（gold-printed jacket）',
          '工作灯话筒、白褶衬衫、深红卷发——原样保留',
        ],
      },
      {
        no: 'B5',
        id: 'diane',
        verdict: '已重绘',
        fixes: [
          '近白金发 → 金棕 honey blonde（Laura Dern 的真实发色）',
          '墨镜、红唇、香烟、磁带录音机——原样保留',
        ],
      },
    ],
  },
  {
    key: 'C',
    title: 'C 组 · 轻度不符',
    hint: '细节与原作有出入，不改也能认出来，改了更还原',
    items: [
      {
        no: 'C1',
        id: 'giant',
        verdict: '已重绘',
        fixes: [
          '黑领结 → 红领结（原剧版巨人的标志细节，剧照确认）',
          '去掉顶部发缕——原剧版巨人是光头',
          '金色光球、垂下的长脸——原样保留',
        ],
      },
      {
        no: 'C2',
        id: 'nikki',
        verdict: '已重绘',
        fixes: [
          '锤子 → 螺丝刀：贯穿《内陆帝国》两个世界的标志性凶器（Susan 被螺丝刀刺伤、她也曾持螺丝刀；Laura Dern 本人问过 Lynch 为什么角色拿着螺丝刀）',
          '双重曝光的两张脸、片场灯环——原样保留',
        ],
      },
      {
        no: 'C3',
        id: 'merrick',
        verdict: '已重绘',
        fixes: [
          '独眼黑洞 → 温和的双眼（右眼略大略低，符合象人的真实面容）',
          '帽兜轮廓补出右上隆起的大颅（原作的真实畸形）',
          '纸质教堂、披风——原样保留',
        ],
      },
    ],
  },
  {
    key: 'D',
    title: 'D 组 · 能继续改进',
    hint: '方向正确，但象征物的内容可以更还原',
    items: [
      {
        no: 'D1',
        id: 'witch',
        verdict: '已重绘',
        fixes: [
          '水晶球本身是原作名场面（多次出现，不能删）——但球中显影的应是 Sailor 的脸，原来是无内容的粉色色块',
          '扫帚、绿脸、尖帽、晚霞公路——原样保留（扫帚与球均为原作考据通过项）',
        ],
      },
    ],
  },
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
            角色形象考据 · 全部重设计审阅（{GROUPS.reduce((n, g) => n + g.items.length, 0)} 项）
          </h1>
          <p style={{ color: '#b6a888', lineHeight: 1.8, margin: '0 0 4px' }}>
            全部 70 位角色逐一对照原作核验后，以下 {GROUPS.reduce((n, g) => n + g.items.length, 0)} 项按严重程度分四组编号——
            <b style={{ color: '#e0b050' }}> 未经您确认前不会替换进正式对局</b>。
            完整报告与前后对比图已存入 Google Drive：《红房间连连看》大卫·林奇角色形象考据审核报告。
          </p>
        </header>

        {GROUPS.map((g) => (
          <section key={g.key} style={{ maxWidth: 980, margin: '26px auto 0' }}>
            <h2 style={{ fontSize: 19, margin: '0 0 2px', letterSpacing: '0.05em', color: '#e0b050' }}>{g.title}</h2>
            <p style={{ color: '#8d8267', fontSize: 13, margin: '0 0 12px' }}>{g.hint}</p>

            {g.items.map((it) => {
              const c = CHARACTERS.find((x) => x.id === it.id)!;
              return (
                <div
                  key={it.no}
                  style={{
                    border: '1px solid #4a3f2a',
                    background: 'rgba(12, 9, 16, 0.72)',
                    padding: 'clamp(12px, 2vw, 20px)',
                    marginBottom: 14,
                  }}
                >
                  <h3 style={{ fontSize: 17, margin: '0 0 4px', letterSpacing: '0.04em' }}>
                    <span
                      style={{
                        display: 'inline-block',
                        background: '#e0b050',
                        color: '#17120a',
                        fontWeight: 700,
                        padding: '1px 8px',
                        marginRight: 10,
                        fontSize: 14,
                      }}
                    >
                      {it.no}
                    </span>
                    {c.zh} <span style={{ color: '#8d8267', fontSize: 13 }}>{c.en}</span>
                    <span style={{ color: '#9a8d70', fontSize: 13, marginLeft: 10 }}>{c.work}</span>
                    <span style={{ color: '#7fc97f', fontSize: 13, marginLeft: 10 }}>{it.verdict}</span>
                  </h3>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14 }}>
                    <figure style={{ margin: 0 }}>
                      <div style={{ aspectRatio: '100 / 120', border: '1px solid #5a4a33', background: '#000', maxWidth: 240 }}>
                        <OldPortrait id={it.id} />
                      </div>
                      <figcaption style={{ color: '#9a8d70', fontSize: 13, marginTop: 6, textAlign: 'center' }}>✗ 修改前</figcaption>
                    </figure>
                    <figure style={{ margin: 0 }}>
                      <div style={{ aspectRatio: '100 / 120', border: '1px solid #b9974f', background: '#000', maxWidth: 240 }}>
                        <Portrait id={it.id} />
                      </div>
                      <figcaption style={{ color: '#e0b050', fontSize: 13, marginTop: 6, textAlign: 'center' }}>✓ 修改后（待审）</figcaption>
                    </figure>
                    <ul style={{ margin: 0, paddingLeft: 18, color: '#cfc4a8', fontSize: 13.5, lineHeight: 1.9 }}>
                      {it.fixes.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              );
            })}
          </section>
        ))}

        <p style={{ maxWidth: 980, margin: '18px auto 40px', color: '#8d8267', fontSize: 13, lineHeight: 1.9 }}>
          其余 58 个形象验证通过（含 7 个「初看可疑、考据后证明游戏正确」的防误伤项：杜鲁门的牛仔帽、韦利的帽子、罗丝的红顶鸟屋、黄衣人、邪恶女巫的扫帚与水晶球、来自异地的人的红西装、本·霍恩的白妆文案）。
          看完后按编号回复我：哪些替换（如「A 组全换，B 组换 B1 B4」），我会按你的决定执行。
        </p>
      </div>
    </div>
  );
}
