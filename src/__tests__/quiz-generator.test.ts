import { describe, expect, it } from 'vitest';
import { CHARACTERS } from '../data/characters';
import { makeQuestions, QUIZ_MODES, type Kind, type ModeId, type Question } from '../Quiz';
import { seededRand } from '../rng';

const MODES: ModeId[] = ['classic', 'abyss', 'flash', 'silent', 'marathon'];
const KINDS: Kind[] = ['who', 'quote', 'work', 'pick-line'];

function assertQuestionIsWellFormed(question: Question, index: number, mode: ModeId) {
  expect(CHARACTERS.some((c) => c.id === question.character.id), `${mode} #${index}: character exists`).toBe(true);
  expect(KINDS).toContain(question.kind);
  expect(question.options, `${mode} #${index}: exactly four choices`).toHaveLength(4);
  expect(new Set(question.options).size, `${mode} #${index}: choices are distinct`).toBe(4);
  expect(question.options, `${mode} #${index}: answer included`).toContain(question.answer);
  expect(question.prompt.length, `${mode} #${index}: non-empty prompt`).toBeGreaterThan(0);
  if (question.kind === 'work') expect(question.answer).toBe(question.character.work);
  if (question.kind === 'pick-line') expect(question.answer).toBe(question.character.line);
  if (question.kind === 'who' || question.kind === 'quote') expect(question.answer).toBe(question.character.zh);
  if (mode === 'silent') expect(['quote', 'work', 'pick-line']).toContain(question.kind);
}

describe('Quiz 每日指认题目生成器', () => {
  it('每日种子相同会得到完全相同的五题顺序、题型与选项', () => {
    const seed = 0x51f15e;
    const a = makeQuestions(5, seededRand(seed), 'classic');
    const b = makeQuestions(5, seededRand(seed), 'classic');
    expect(a).toEqual(b);
    expect(a).toHaveLength(5);
    a.forEach((question, index) => assertQuestionIsWellFormed(question, index, 'classic'));
  });

  it('每日种子变化会改变题组（同时保持各自确定性）', () => {
    const snapshots = Array.from({ length: 40 }, (_, i) =>
      JSON.stringify(makeQuestions(5, seededRand(1000 + i), 'classic').map((q) => [q.character.id, q.kind, q.options])),
    );
    expect(new Set(snapshots).size).toBeGreaterThan(35);
    for (let i = 0; i < 40; i++) {
      expect(JSON.stringify(makeQuestions(5, seededRand(1000 + i), 'classic').map((q) => [q.character.id, q.kind, q.options]))).toBe(snapshots[i]);
    }
  });

  it('所有正式模式的每道题选项完整且互不重复（12 个种子覆盖）', () => {
    for (const mode of MODES) {
      const configured = QUIZ_MODES.find((candidate) => candidate.id === mode);
      expect(configured).toBeDefined();
      const count = mode === 'flash' ? 120 : configured!.total;
      for (let seed = 1; seed <= 12; seed++) {
        const questions = makeQuestions(count, seededRand(seed * 9173 + mode.length), mode);
        expect(questions).toHaveLength(count);
        questions.forEach((question, index) => assertQuestionIsWellFormed(question, index, mode));
      }
    }
  });

  it('silent 模式不会泄漏 who 题型，其他题型只使用有答案的角色字段', () => {
    for (let seed = 1; seed <= 80; seed++) {
      const questions = makeQuestions(12, seededRand(seed), 'silent');
      expect(questions.some((question) => question.kind === 'who')).toBe(false);
      for (const question of questions) {
        expect(question.kind).not.toBe('who');
        expect(question.options.filter((option) => option === question.answer)).toHaveLength(1);
      }
    }
  });

  it('角色牌堆循环时会重新洗牌，不会卡在同一个角色排序', () => {
    for (const mode of MODES) {
      const questions = makeQuestions(CHARACTERS.length * 3, seededRand(0xabc123), mode);
      expect(questions).toHaveLength(CHARACTERS.length * 3);
      const firstCycle = questions.slice(0, CHARACTERS.length).map((q) => q.character.id);
      const secondCycle = questions.slice(CHARACTERS.length, CHARACTERS.length * 2).map((q) => q.character.id);
      expect(new Set(firstCycle).size).toBe(CHARACTERS.length);
      expect(new Set(secondCycle).size).toBe(CHARACTERS.length);
      expect(secondCycle).not.toEqual(firstCycle);
    }
  });

  it('数量边界：0 题返回空列表，单题及超过角色数的题组不崩溃', () => {
    expect(makeQuestions(0, seededRand(1), 'classic')).toEqual([]);
    expect(makeQuestions(1, seededRand(1), 'classic')).toHaveLength(1);
    expect(makeQuestions(CHARACTERS.length + 1, seededRand(1), 'classic')).toHaveLength(CHARACTERS.length + 1);
  });
});
