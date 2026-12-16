import { describe, expect, it } from 'vitest';
import { decodeDailyResult, encodeDailyResult, dailyResultShareText } from '../dailyShare';

describe('offline daily result share token', () => {
  it('round-trips a valid score and identifies date plus mode', () => {
    const result = { date: '2026-12-09', mode: 'quiz' as const, score: 780 };
    expect(decodeDailyResult(encodeDailyResult(result))).toEqual(result);
    expect(dailyResultShareText(result)).toContain('2026-12-09');
  });
  it('rejects tampering, invalid dates, modes, and malformed scores', () => {
    const token = encodeDailyResult({ date: '2026-12-09', mode: 'link', score: 90 });
    expect(decodeDailyResult(token.replace('|90|', '|900|'))).toBeNull();
    expect(decodeDailyResult('RR1|2026-99-99|quiz|1|0')).toBeNull();
    expect(() => encodeDailyResult({ date: '2026-12-09', mode: 'memory', score: -1 })).toThrow();
  });
});
