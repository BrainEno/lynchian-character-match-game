/** Offline daily challenge result token. It is a share/verification hint, not an anti-cheat proof. */
import { isDateKey } from './daily';

export type DailyMode = 'link' | 'quiz' | 'memory' | 'dossier';
export interface DailyChallengeResult {
  date: string;
  mode: DailyMode;
  score: number;
}
const MODES: DailyMode[] = ['link', 'quiz', 'memory', 'dossier'];

export function encodeDailyResult(result: DailyChallengeResult): string {
  if (!isDateKey(result.date) || !MODES.includes(result.mode) || !Number.isSafeInteger(result.score) || result.score < 0) {
    throw new Error('Invalid daily result');
  }
  const raw = `RR1|${result.date}|${result.mode}|${result.score}`;
  let checksum = 2166136261;
  for (let i = 0; i < raw.length; i++) checksum = Math.imul(checksum ^ raw.charCodeAt(i), 16777619) >>> 0;
  return `${raw}|${checksum.toString(36)}`;
}

export function decodeDailyResult(token: string): DailyChallengeResult | null {
  const parts = token.split('|');
  if (parts.length !== 5 || parts[0] !== 'RR1') return null;
  const [, date, mode, scoreText] = parts;
  const checksum = parts[4];
  if (!/^[0-9a-z]+$/.test(checksum)) return null;
  const score = Number(scoreText);
  if (!isDateKey(date) || !MODES.includes(mode as DailyMode) || !/^\d+$/.test(scoreText) || !Number.isSafeInteger(score) || score < 0) return null;
  try {
    if (encodeDailyResult({ date, mode: mode as DailyMode, score }) !== token) return null;
  } catch { return null; }
  return { date, mode: mode as DailyMode, score };
}

export function dailyResultShareText(result: DailyChallengeResult): string {
  const token = encodeDailyResult(result);
  return `红房间每日挑战 ${result.date} · ${result.mode} · ${result.score} 分\n离线挑战码：${token}\n相同日期与模式会生成相同题目。挑战码可校验分享内容格式，但不能证明成绩未被修改。`;
}
