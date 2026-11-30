// Member 3: tests for the timeline animation timing in motion.ts.
import { describe, expect, it } from 'vitest';
import { ganttStepTransition, motionTokens, timelineReveal, timelineTransition } from './motion';

describe('timelineTransition', () => {
  it('reveals consecutive segments at the same rate as the progress line', () => {
    const first = timelineTransition(0, 5, 22, false);
    const next = timelineTransition(5, 8, 22, false);
    const last = timelineTransition(21, 22, 22, false);

    expect(first.delay).toBe(0);
    expect(first.delay + first.duration).toBeCloseTo(next.delay);
    expect(first.duration / 5).toBeCloseTo(next.duration / 3);
    expect(last.delay + last.duration).toBeCloseTo(motionTokens.duration.crawl);
    expect(last.ease).toEqual(motionTokens.easing.linear);
  });

  it('shows every segment immediately with reduced motion', () => {
    expect(timelineTransition(21, 22, 22, true)).toMatchObject({ delay: 0, duration: 0 });
  });

  it('does not produce invalid timing for an empty schedule', () => {
    expect(timelineTransition(0, 0, 0, false)).toMatchObject({ delay: 0, duration: 0 });
  });
});

describe('timelineReveal', () => {
  it('keeps elapsed bars visible and resumes the active bar at its current width', () => {
    expect(timelineReveal(0, 4, 6, 10)).toBeNull();
    const active = timelineReveal(4, 8, 6, 10);
    const next = timelineReveal(8, 10, 6, 10);

    expect(active).toMatchObject({ scale: 0.5, delay: 0, duration: 0.5 });
    expect(next).toMatchObject({ scale: 0, delay: 0.5, duration: 0.5 });
  });

  it('uses only the visible part of a segment on a later page', () => {
    expect(timelineReveal(100, 120, 105, 120)).toMatchObject({ scale: 0.25, delay: 0, duration: 1 });
  });
});

describe('ganttStepTransition', () => {
  it('uses smooth fast timing when motion is allowed and instant timing for reduced motion', () => {
    expect(ganttStepTransition(false)).toEqual({
      duration: motionTokens.duration.fast,
      ease: motionTokens.easing.smooth,
    });
    expect(ganttStepTransition(true)).toEqual({
      duration: 0,
      ease: motionTokens.easing.smooth,
    });
  });
});
