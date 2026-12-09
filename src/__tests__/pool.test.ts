import { describe, expect, it } from 'vitest';
import { LEVELS } from '../levels';
import { buildGrid, guestCount, guestUniverses } from '../game';
import { CHAR_MAP } from '../data/characters';
import { auditAll, auditLevel, auditProblems, poolTable } from '../poolAudit';

const reports = auditAll();
const byId = (id: number) => reports.find((r) => r.id === id)!;

describe('角色池审计', () => {
  it('全部 27 关的客串标注与实际角色一致', () => {
    expect(auditProblems(reports, LEVELS)).toEqual([]);
  });

  it('审计结果与游戏的客串数量函数一致', () => {
    for (const l of LEVELS) expect(byId(l.id).guests.length, `第 ${l.id} 关`).toBe(guestCount(l));
  });

  it('角色池为全部宇宙的关卡没有客串，也不做标注', () => {
    for (const l of LEVELS.filter((x) => x.pool === 'all')) {
      expect(byId(l.id).guests).toEqual([]);
      expect(byId(l.id).annotated).toBe(false);
    }
  });

  it('标注为客串的关卡：客串宇宙都不在角色池内', () => {
    for (const l of LEVELS.filter((x) => x.pool !== 'all')) {
      const r = byId(l.id);
      if (!r.annotated) continue;
      expect(r.guestUniverses.length, `第 ${l.id} 关`).toBeGreaterThan(0);
      for (const u of r.guestUniverses) expect((l.pool as string[]).includes(u), `第 ${l.id} 关 ${u}`).toBe(false);
    }
  });

  it('已知的客串关卡（第 5、10、11 关）确实需要客串', () => {
    for (const id of [5, 10, 11]) expect(byId(id).annotated, `第 ${id} 关`).toBe(true);
  });

  it('第 25–27 关：角色池足够，不需要客串，标注为“池内”', () => {
    for (const id of [25, 26, 27]) {
      expect(byId(id).annotated, `第 ${id} 关`).toBe(false);
      expect(byId(id).themeInPool, `第 ${id} 关`).toBe(true);
    }
    expect(byId(25).types).toBeLessThanOrEqual(byId(25).poolSize);
  });

  it('实际生成的棋盘与标注一致：标注为客串的关卡棋盘上确有客串角色', () => {
    for (const l of LEVELS) {
      const found = guestUniverses(l, buildGrid(l));
      if (byId(l.id).annotated) expect(found.length, `第 ${l.id} 关`).toBeGreaterThan(0);
      else expect(found, `第 ${l.id} 关`).toEqual([]);
    }
  });

  it('客串角色的宇宙与角色数据一致', () => {
    for (const r of reports) for (const id of r.guests) expect(r.guestUniverses).toContain(CHAR_MAP[id].u);
  });

  it('审计函数能发现被篡改的报告', () => {
    const tampered = { ...byId(5), guests: [] };
    const problems = auditProblems([tampered], LEVELS);
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.join('\n')).toContain('第 5 关');
  });

  it('同一关的审计结果可复现', () => {
    expect(auditLevel(LEVELS[4])).toEqual(auditLevel(LEVELS[4]));
  });

  it('汇总表每关一行', () => {
    expect(poolTable(reports)).toHaveLength(LEVELS.length);
  });
});
