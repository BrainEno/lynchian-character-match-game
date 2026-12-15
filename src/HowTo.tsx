import { useState } from 'react';
import { LEVELS } from './levels';
import { CHARACTERS } from './data/characters';

/**
 * 玩法说明 · HOW TO PLAY
 *
 * 一页把四种玩法讲清楚：目标、操作、计分、每日。首次进入自动弹一次，
 * 之后从主菜单的「玩法」再打开。内容尽量短——手机上没人愿意读长文。
 */

interface Page {
  id: 'link' | 'quiz' | 'memory' | 'dossier' | 'daily';
  mark: string;
  zh: string;
  en: string;
  color: string;
  goal: string;
  steps: string[];
  tip: string;
}

const PAGES: Page[] = [
  {
    id: 'link',
    mark: 'LINK',
    zh: '红房间连连看',
    en: 'LINK MATCH',
    color: '#ff5a5a',
    goal: '把两张同一位角色的卡片连起来，清空棋盘。',
    steps: [
      '连线最多拐两个弯，路线不能被别的牌挡住。',
      '点「提示」会指出一对可以连的牌；「洗牌」重排剩余卡片；「咖啡」回补时间。',
      '连对越快，连击越高，时间回补越多；连错会扣时间。',
      '通关按剩余时间给 1–3 颗星，剩余道具结转到下一关。',
    ],
    tip: `共 ${LEVELS.length} 关，后期会出现重力、红幕、停电与换位。`,
  },
  {
    id: 'quiz',
    mark: 'QUIZ',
    zh: '档案指认',
    en: 'CASE FILE',
    color: '#c08aff',
    goal: '看脸、看台词、看出处，从四个选项里认出梦中人。',
    steps: [
      '题型有四种：这是谁 / 这句台词属于谁 / 出自哪部作品 / 哪句是 TA 的台词。',
      '连对加成，失误扣命；不同模式的时间与命数不同。',
      '「静默俱乐部」全程看不见脸，只凭台词与出处指认。',
    ],
    tip: `答完之后会给答案与作品出处，顺手就把 ${CHARACTERS.length} 位角色记下来了。`,
  },
  {
    id: 'memory',
    mark: 'MEMORY',
    zh: '红房间翻牌',
    en: 'MEMORY',
    color: '#40d8e0',
    goal: '翻开红幕，找出同一张面孔的两张牌。',
    steps: [
      '开局会先亮一遍所有牌，点任意处跳过。',
      '步数越少、用时越短，星级越高。',
      '牌桌从 4×3 一直到 6×6（最多 18 对）。',
    ],
    tip: '先记边角与同作品的面孔，通常更容易凑成对。',
  },
  {
    id: 'dossier',
    mark: 'DOSSIER',
    zh: '一桩命案',
    en: 'DOSSIER',
    color: '#ffd870',
    goal: '每轮三张同作品的档案卡 + 一句线索，把对的卡推给库珀。',
    steps: [
      '线索分三种：档案摘录、出处、现场。',
      '点错扣时间并断连击；「直觉」可以看提示，但会扣分。',
      '「一桩命案」8 轮共用 60 秒；「长夜马拉松」每轮 12 秒、3 次失误收工。',
    ],
    tip: '先按作品线排除，再看谁的档案里出现过那句话。',
  },
  {
    id: 'daily',
    mark: 'DAILY',
    zh: '每日梦境',
    en: 'DAILY',
    color: '#ff9a1a',
    goal: '每天的棋盘、题目与牌桌都由日期决定：同一天，所有人一样。',
    steps: [
      '四种玩法各有一份每日挑战，完成会记进日历（每日指认答对 3 题以上才算完成）。',
      '同一天四种全清 =「四重梦境」，日历上会亮金框。',
      '日历与最近战绩都在「梦境日志」里，可以生成分享卡。',
    ],
    tip: '每天来一次，连续天数会一直累加。',
  },
];

export function HowTo({ onClose, initial }: { onClose: () => void; initial?: Page['id'] }) {
  const [i, setI] = useState(() => Math.max(0, PAGES.findIndex((p) => p.id === (initial ?? 'link'))));
  const page = PAGES[i];
  return (
    <div className="overlay" onClick={onClose}>
      <div className="panel howto-panel" onClick={(e) => e.stopPropagation()} style={{ ['--accent' as string]: page.color, ['--glow' as string]: page.color }}>
        <button className="close" onClick={onClose} aria-label="关闭">
          ✕
        </button>
        <div className="eyebrow">HOW TO PLAY · 玩法说明</div>
        <div className="howto-tabs">
          {PAGES.map((p, idx) => (
            <button
              key={p.id}
              className={'howto-tab' + (idx === i ? ' on' : '')}
              onClick={() => setI(idx)}
              style={idx === i ? { borderColor: p.color, color: '#fff', boxShadow: `0 0 18px -6px ${p.color}` } : undefined}
            >
              {p.mark}
            </button>
          ))}
        </div>
        <div className="howto-head">
          <div className="howto-mark" style={{ color: page.color }}>
            {page.mark}
          </div>
          <h2>{page.zh}</h2>
          <div className="sub">{page.en}</div>
        </div>
        <p className="howto-goal">{page.goal}</p>
        <ol className="howto-steps">
          {page.steps.map((s, k) => (
            <li key={k}>{s}</li>
          ))}
        </ol>
        <div className="howto-tip">
          <b>提示</b>
          {page.tip}
        </div>
        <div className="howto-foot">
          <span>
            {i + 1} / {PAGES.length}
          </span>
          <div className="row" style={{ margin: 0 }}>
            <button className="btn sm" onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0}>
              ‹ 上一页
            </button>
            {i < PAGES.length - 1 ? (
              <button className="btn sm primary" onClick={() => setI((v) => Math.min(PAGES.length - 1, v + 1))}>
                下一页 ›
              </button>
            ) : (
              <button className="btn sm primary" onClick={onClose}>
                开始做梦
              </button>
            )}
          </div>
        </div>
        <p className="howto-count">
          {CHARACTERS.length} 张面孔来自 {new Set(CHARACTERS.map((c) => c.u)).size} 条作品线 · 全部离线可玩
        </p>
      </div>
    </div>
  );
}
