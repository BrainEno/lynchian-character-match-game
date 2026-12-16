// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Journal } from '../Journal';
import { dateKey, isReplayableDailyKey } from '../daily';
import { defaultSave } from '../storage';

afterEach(cleanup);

describe('梦境日志的每日挑战回放', () => {
  it('只允许合法的今天或过去日期，拒绝未来日期与不合法日期', () => {
    const today = '2026-12-09';
    expect(isReplayableDailyKey(today, today)).toBe(true);
    expect(isReplayableDailyKey('2026-12-08', today)).toBe(true);
    expect(isReplayableDailyKey('2026-12-10', today)).toBe(false);
    expect(isReplayableDailyKey('2026-02-29', today)).toBe(false);
    expect(isReplayableDailyKey('2026-99-99', today)).toBe(false);
    expect(isReplayableDailyKey(null, today)).toBe(false);
    expect(isReplayableDailyKey('2026-12-08', 'today')).toBe(false);
  });

  it('选中某个日历日后展示四种回放入口，携带选中的日期而不是系统当前日期', () => {
    const profile = defaultSave();
    const onReplayDaily = vi.fn();
    const today = dateKey();
    const { container } = render(<Journal profile={profile} onBack={() => undefined} onReplayDaily={onReplayDaily} />);
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`${today}，完成`) }));

    const controls = container.querySelector('.journal-replay');
    expect(controls).not.toBeNull();
    fireEvent.click(within(controls as HTMLElement).getByRole('button', { name: '每日指认' }));
    expect(onReplayDaily).toHaveBeenCalledWith('quiz', today);
    expect(within(controls as HTMLElement).getAllByRole('button')).toHaveLength(4);
    expect(within(controls as HTMLElement).getByRole('button', { name: '连连看' })).toBeTruthy();
    expect(within(controls as HTMLElement).getByRole('button', { name: '红房间翻牌' })).toBeTruthy();
    expect(within(controls as HTMLElement).getByRole('button', { name: '每日案卷' })).toBeTruthy();
  });

  it('未来日期即使被点选也不暴露回放入口', () => {
    const profile = defaultSave();
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const key = dateKey(tomorrow);
    const { container } = render(<Journal profile={profile} onBack={() => undefined} onReplayDaily={() => undefined} />);
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`${key}，完成`) }));
    expect(container.querySelector('.journal-replay')).toBeNull();
  });
});
