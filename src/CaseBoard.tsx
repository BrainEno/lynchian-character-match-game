import { useMemo } from 'react';
import { CHARACTERS, UNI } from './data/characters';
import { CHAPTERS, CHAPTER_MASTERY_STARS, LEVELS } from './levels';
import { collectionByUniverse, currentStreak, dailyDoneOn, dailyQuizDoneOn, dailyMemoryDoneOn, dailyDossierDoneOn, emptyDossier, longestPerfectRun, quizBest } from './progress';
import { dateKey } from './daily';
import type { Save } from './storage';

interface Props {
  profile: Save;
  onBack: () => void;
}

/** 翻牌牌桌的固定顺序：用于统计与排序（与 Memory.tsx 的 SIZES 保持一致） */
const MEMORY_SIZE_IDS = ['4x3', '4x4', '4x5', '4x6', '6x4', '6x5', '6x6'];

interface Ach {
  id: string;
  name: string;
  desc: string;
  ok: boolean;
}

export function CaseBoard({ profile, onBack }: Props) {
  const today = dateKey();
  const seenN = CHARACTERS.filter((c) => (profile.seen[c.id] ?? 0) > 0).length;
  const totalStars = Object.values(profile.stars).reduce((a, b) => a + b, 0);
  const clearedLevels = LEVELS.filter((l) => (profile.stars[l.id] || 0) > 0).length;
  const streak = currentStreak(profile.progress.daily, today);
  const byUni = useMemo(() => collectionByUniverse(profile.seen), [profile.seen]);
  const quiz = profile.progress.quiz;
  const mem = profile.progress.memory;
  const memWins = mem?.wins ?? 0;
  const memSizes = Object.keys(mem?.best ?? {}).length;
  const dossier = profile.progress.dossier ?? emptyDossier();

  const achievements: Ach[] = [
    { id: 'l1', name: '第一杯咖啡', desc: '通关第 1 关', ok: (profile.stars[1] || 0) > 0 },
    { id: 'l10', name: '红房间常客', desc: '通关 10 个关卡', ok: clearedLevels >= 10 },
    { id: 'l30', name: '梦境尽头', desc: `通关全部 ${LEVELS.length} 关`, ok: clearedLevels >= LEVELS.length },
    ...CHAPTERS.map((chapter) => {
      const chapterStars = LEVELS
        .filter((level) => level.id >= chapter.firstLevel && level.id <= chapter.lastLevel)
        .reduce((sum, level) => sum + (profile.stars[level.id] ?? 0), 0);
      return {
        id: `chapter-${chapter.id}`,
        name: `${chapter.id} 幕精通`,
        desc: `${chapter.title}累计 ${CHAPTER_MASTERY_STARS} 星`,
        ok: chapterStars >= CHAPTER_MASTERY_STARS,
      };
    }),
    { id: 's45', name: '三星收藏家', desc: '累计获得 60 颗星', ok: totalStars >= 60 },
    { id: 's90', name: '完美梦境', desc: '全部关卡三星', ok: clearedLevels > 0 && totalStars >= LEVELS.length * 3 },
    { id: 'c20', name: '面孔初识', desc: '收录 20 位角色', ok: seenN >= 20 },
    { id: 'c70', name: '全员档案', desc: `收录全部 ${CHARACTERS.length} 位角色`, ok: seenN >= CHARACTERS.length },
    { id: 'd1', name: '今夜入梦', desc: '完成一次每日挑战', ok: profile.progress.daily.cleared.length >= 1 },
    { id: 'd3', name: '连续入梦', desc: '每日挑战连续 3 天', ok: profile.progress.daily.longest >= 3 },
    { id: 'd7', name: '一周不醒', desc: '每日挑战连续 7 天', ok: profile.progress.daily.longest >= 7 },
    { id: 'dall', name: '四重梦境', desc: '同一天完成四种每日挑战', ok: (profile.progress.daily.cleared ?? []).some((d) => (profile.progress.daily.quizCleared ?? []).includes(d) && (profile.progress.daily.memoryCleared ?? []).includes(d) && (profile.progress.daily.dossierCleared ?? []).includes(d)) },
    { id: 'q10', name: '初级探员', desc: '档案指认累计答对 10 题', ok: quiz.correct >= 10 },
    { id: 'qscore', name: '神探', desc: '档案指认单局 1500 分', ok: quiz.bestScore >= 1500 },
    { id: 'm1', name: '幕布初开', desc: '完成一局红房间翻牌', ok: memWins >= 1 },
    { id: 'm3', name: '记忆如网', desc: '翻牌通关 4 种难度', ok: memSizes >= 4 },
    { id: 'm4', name: '红幕尽头', desc: '翻牌通关全部难度（含 6 列牌桌）', ok: memSizes >= MEMORY_SIZE_IDS.length },
    { id: 'ds1', name: '第一位探员', desc: '在一桩命案里结案', ok: dossier.wins >= 1 },
    { id: 'ds10', name: '档案室常客', desc: '累计结案 10 桩', ok: dossier.wins >= 10 },
    { id: 'dsCombo', name: '直觉的代价', desc: '一桩命案里连对 6 次', ok: dossier.bestStreak >= 6 },
    { id: 'ds1000', name: '深夜探长', desc: '一桩命案单局 1000 分', ok: dossier.bestScore >= 1000 },
    { id: 'qsilent', name: '静默俱乐部', desc: '在看不见脸的模式下拿到 800 分', ok: quizBest(quiz, 'silent') >= 800 },
    { id: 'qflash', name: '闪电手', desc: '闪电模式单局 1200 分', ok: quizBest(quiz, 'flash') >= 1200 },
    { id: 'qmarathon', name: '长夜漫漫', desc: '马拉松模式单局 3000 分', ok: quizBest(quiz, 'marathon') >= 3000 },
    { id: 'd30', name: '晨昏不分', desc: '每日挑战连续 30 天', ok: profile.progress.daily.longest >= 30 },
    { id: 'p7', name: '四重梦境 ×7', desc: '连续 7 天完成四种每日挑战', ok: longestPerfectRun(profile.progress.daily) >= 7 },
  ];

  const got = achievements.filter((a) => a.ok).length;

  return (
    <div className="screen case-screen" style={{ ['--accent' as string]: '#c8283a', ['--glow' as string]: '#ff5a5a' }}>
      <div className="topbar">
        <button className="btn sm" onClick={onBack}>← 返回</button>
        <h2>案件总览</h2>
        <div style={{ flex: 1 }} />
        <div className="stat" style={{ letterSpacing: '.15em' }}>成就 <b style={{ color: '#ffd9a8' }}>{got}</b> / {achievements.length}</div>
      </div>

      <div className="case-body">
        <div className="case-grid">
          <section className="case-card">
            <div className="eyebrow">LINK MATCH · 连连看</div>
            <div className="case-big">{clearedLevels} <span className="case-big-sub">/ {LEVELS.length} 关</span></div>
            <div className="case-line"><span>累计星星</span><b>{totalStars} / {LEVELS.length * 3}</b></div>
            <div className="case-bar"><i style={{ width: `${(clearedLevels / LEVELS.length) * 100}%` }} /></div>
          </section>

          <section className="case-card">
            <div className="eyebrow">DAILY · 每日挑战</div>
            <div className="case-big">{streak} <span className="case-big-sub">天连连看连续</span></div>
            <div className="case-line"><span>历史最长</span><b>{profile.progress.daily.longest} 天</b></div>
            <div className="case-line"><span>今日连连看</span><b>{dailyDoneOn(profile.progress.daily, today) ? '已完成' : '未完成'}</b></div>
            <div className="case-line"><span>今日指认</span><b>{dailyQuizDoneOn(profile.progress.daily, today) ? '已完成' : '未完成'}</b></div>
            <div className="case-line"><span>今日翻牌</span><b>{dailyMemoryDoneOn(profile.progress.daily, today) ? '已完成' : '未完成'}</b></div>
            <div className="case-line"><span>今日案卷</span><b>{dailyDossierDoneOn(profile.progress.daily, today) ? '已完成' : '未完成'}</b></div>
          </section>

          <section className="case-card">
            <div className="eyebrow">CASE FILE · 档案指认</div>
            <div className="case-big">{quiz.bestScore} <span className="case-big-sub">最高分</span></div>
            <div className="case-line"><span>最长连对</span><b>{quiz.bestStreak}</b></div>
            <div className="case-line"><span>累计答对</span><b>{quiz.correct} / {quiz.rounds}</b></div>
            <div className="case-line"><span>正确率</span><b>{quiz.rounds > 0 ? Math.round((quiz.correct / quiz.rounds) * 100) : 0}%</b></div>
          </section>

          <section className="case-card">
            <div className="eyebrow">MEMORY · 红房间翻牌</div>
            <div className="case-big">{memWins} <span className="case-big-sub">次通关</span></div>
            <div className="case-line"><span>累计局数</span><b>{mem?.games ?? 0}</b></div>
            <div className="case-line"><span>通关难度</span><b>{memSizes} / {MEMORY_SIZE_IDS.length}</b></div>
            {Object.entries(mem?.best ?? {}).length > 0 && (
              <div className="case-mem-best">
                {Object.entries(mem?.best ?? {})
                  .sort((a, b) => MEMORY_SIZE_IDS.indexOf(a[0]) - MEMORY_SIZE_IDS.indexOf(b[0]))
                  .map(([k, v]) => (
                  <span key={k} className="tag">{k} · {v.moves}步 · {'★'.repeat(v.stars)}{'☆'.repeat(3 - v.stars)}</span>
                ))}
              </div>
            )}
          </section>

          <section className="case-card">
            <div className="eyebrow">DOSSIER · 一桩命案</div>
            <div className="case-big">{dossier.bestScore} <span className="case-big-sub">最高分</span></div>
            <div className="case-line"><span>已结案</span><b>{dossier.wins} 桩</b></div>
            <div className="case-line"><span>最长连击</span><b>×{dossier.bestStreak}</b></div>
            <div className="case-line"><span>指认正确率</span><b>{dossier.rounds > 0 ? Math.round((dossier.correct / dossier.rounds) * 100) : 0}%</b></div>
          </section>
        </div>

        <section className="case-card case-collection">
          <div className="case-card-head">
            <div>
              <div className="eyebrow">COLLECTION · 角色收录</div>
              <div className="case-big">{seenN} <span className="case-big-sub">/ {CHARACTERS.length} 位</span></div>
            </div>
            <div className="case-pct">{Math.round((seenN / CHARACTERS.length) * 100)}%</div>
          </div>
          <div className="case-bar"><i style={{ width: `${(seenN / CHARACTERS.length) * 100}%` }} /></div>
          <div className="case-uni-list">
            {byUni.map((u) => (
              <div key={u.id} className="case-uni-row">
                <span className="case-uni-name" style={{ color: UNI[u.id].color }}>{u.zh}</span>
                <div className="case-uni-bar"><i style={{ width: `${(u.have / u.total) * 100}%`, background: UNI[u.id].color }} /></div>
                <span className="case-uni-count">{u.have}/{u.total}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="case-card">
          <div className="eyebrow">ACHIEVEMENTS · 成就</div>
          <div className="case-ach-grid">
            {achievements.map((a) => (
              <div key={a.id} className={'case-ach' + (a.ok ? ' ok' : '')}>
                <div className="case-ach-mark">{a.ok ? '◆' : '◇'}</div>
                <div>
                  <div className="case-ach-name">{a.name}</div>
                  <div className="case-ach-desc">{a.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
