// Member 3: animation settings in one place so every animation feels consistent.
export const motionTokens = {
  duration: {
    instant: 0.08,
    fast: 0.18,
    normal: 0.35,
    slow: 0.6,
    crawl: 1,
  },
  easing: {
    smooth: [0.22, 1, 0.36, 1] as [number, number, number, number],
    linear: [0, 0, 1, 1] as [number, number, number, number],
  },
  distance: {
    xs: 4,
    sm: 8,
  },
  scale: {
    press: 0.95,
  },
};

export const springs = {
  snappy: { type: 'spring' as const, stiffness: 300, damping: 30 },
};
// Full-schedule replay: each bar's delay and duration are proportional to its time,
// so bars draw left to right at one steady speed.
// reducedMotion -> duration 0 (respects the OS 'reduce motion' setting).

export function timelineTransition(start: number, end: number, total: number, reducedMotion: boolean) {
  const duration = reducedMotion || total <= 0 ? 0 : motionTokens.duration.crawl / total;
  return {
    delay: start * duration,
    duration: (end - start) * duration,
    ease: motionTokens.easing.linear,
  };
}
// Used when switching to Full schedule mid-demo: bars before `from` are already drawn; the rest animate in.

export function timelineReveal(left: number, right: number, from: number, finish: number) {
  if (right <= from) return null;
  const start = Math.max(left, from);
  const { delay, duration } = timelineTransition(start - from, right - from, finish - from, false);
  return { scale: (start - left) / (right - left), delay, duration };
}

export function ganttStepTransition(reducedMotion: boolean) {
  return {
    duration: reducedMotion ? 0 : motionTokens.duration.fast,
    ease: motionTokens.easing.smooth,
  };
}
