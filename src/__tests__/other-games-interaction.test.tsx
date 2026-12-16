// @vitest-environment jsdom
import { useState } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Dossier } from '../Dossier';
import { Memory } from '../Memory';
import { defaultSave } from '../storage';

vi.mock('../audio', () => ({
  audio: {
    unlock: vi.fn(), start: vi.fn(), stop: vi.fn(), match: vi.fn(), fail: vi.fn(), win: vi.fn(),
    select: vi.fn(), lose: vi.fn(), warn: vi.fn(), hint: vi.fn(),
  },
}));

function MemoryHarness() {
  const [profile, setProfile] = useState(defaultSave());
  return <Memory
    profile={profile}
    onProfile={(update) => setProfile((current) => update(current))}
    onBack={() => undefined}
    dailyKey="2026-12-09"
    dailySeed={424242}
    dailySizeId="4x3"
  />;
}

function DossierHarness() {
  const [profile, setProfile] = useState(defaultSave());
  return <Dossier
    profile={profile}
    onProfile={(update) => setProfile((current) => update(current))}
    onBack={() => undefined}
    dailyKey="2026-12-09"
    dailySeed={712367}
  />;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('每日翻牌实际交互', () => {
  it('牌面预览可跳过；每张牌都可点，完成全部 6 对后进入结算并登记当日挑战', async () => {
    const { container } = render(<MemoryHarness />);
    fireEvent.click(screen.getByRole('button', { name: '开始今日翻牌' }));
    const skip = await screen.findByRole('button', { name: /记住这些面孔/ });
    const cards = Array.from(container.querySelectorAll<HTMLButtonElement>('.mcard'));
    expect(cards).toHaveLength(12);

    // 预览阶段揭示的 aria-label 可恢复每一张卡的配对关系。
    const pairs = new Map<string, number[]>();
    cards.forEach((card, index) => {
      const name = card.getAttribute('aria-label') ?? '';
      pairs.set(name, [...(pairs.get(name) ?? []), index]);
    });
    expect(pairs.size).toBe(6);
    expect(Array.from(pairs.values()).every((positions) => positions.length === 2)).toBe(true);

    fireEvent.click(skip);
    for (const positions of pairs.values()) {
      const liveCards = container.querySelectorAll<HTMLButtonElement>('.mcard');
      fireEvent.click(liveCards[positions[0]]);
      fireEvent.click(liveCards[positions[1]]);
    }
    expect(await screen.findByText('今日幕布落下')).toBeTruthy();
    expect(screen.getByText(/今日翻牌已记录/)).toBeTruthy();
  });

  it('同一张牌不能作为一对重复翻开（不会被错误判为匹配）', async () => {
    const { container } = render(<MemoryHarness />);
    fireEvent.click(screen.getByRole('button', { name: '开始今日翻牌' }));
    fireEvent.click(await screen.findByRole('button', { name: /记住这些面孔/ }));
    const cards = container.querySelectorAll<HTMLButtonElement>('.mcard');
    fireEvent.click(cards[0]);
    fireEvent.click(cards[0]);
    expect(cards[0].getAttribute('aria-label')).not.toBe('翻开卡片');
    expect((cards[0].className.match(/\bup\b/) ?? []).length).toBe(1);
    expect(Array.from(cards).filter((card) => card.classList.contains('up'))).toHaveLength(1);
  });
});

describe('每日案卷实际交互回归', () => {
  it('第一轮答题后进入第二轮，不因每日模式 lives=0 而过早结案', async () => {
    const { container } = render(<DossierHarness />);
    fireEvent.click(screen.getByRole('button', { name: '开始调查' }));
    expect(await screen.findByLabelText('第 1 轮')).toBeTruthy();
    const evidence = container.querySelector<HTMLButtonElement>('.dossier-card');
    expect(evidence).not.toBeNull();
    fireEvent.click(evidence!);
    await waitFor(() => expect(screen.getByLabelText('第 2 轮')).toBeTruthy(), { timeout: 2500 });
    expect(container.querySelector('.dossier-intro')).toBeNull();
    expect(container.querySelectorAll('.dossier-card')).toHaveLength(3);
  });

  it('每轮只接受一次点选；揭示答案期间重复点击不会重复计分或跳过轮次', async () => {
    const { container } = render(<DossierHarness />);
    fireEvent.click(screen.getByRole('button', { name: '开始调查' }));
    await screen.findByLabelText('第 1 轮');
    const cards = container.querySelectorAll<HTMLButtonElement>('.dossier-card');
    fireEvent.click(cards[0]);
    const scoreAfterFirstPick = container.querySelector('.hud .stat b')?.textContent;
    fireEvent.click(cards[1]);
    expect(container.querySelector('.hud .stat b')?.textContent).toBe(scoreAfterFirstPick);
    expect(screen.getByLabelText('第 1 轮')).toBeTruthy();
  });
});
