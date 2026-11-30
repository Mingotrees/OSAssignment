// Member 3: step-by-step logic. Plain functions, no React.
// Key point: stepping never re-runs the scheduler; it only reads the precomputed segments.
import type { SimulationResult } from '../engine';

// Move time by one interval (forward = +1, back = -1), clamped between 0 and the schedule end.
export function stepTime(time: number, direction: number, interval: number, end: number) {
  return Math.max(0, Math.min(end, time + direction * interval));
}

// What does the system look like at time t?
export function demoState(result: SimulationResult, time: number) {
  // The segment covering time t is the one on the CPU right now.
  const active = result.segments.find(s => s.start <= time && time < s.end);
  const processes = result.results.map(p => {
    // How long this process has run so far = its segment time up to t.
    const executed = result.segments.filter(s => s.pid === p.pid)
      .reduce((sum, s) => sum + Math.max(0, Math.min(time, s.end) - s.start), 0);
    const remaining = Math.max(0, p.burst - executed);
    // Status: not arrived yet -> Not arrived; nothing left -> Completed; on CPU -> Running; else Ready.
    const status = p.arrival > time ? 'Not arrived' : remaining === 0 ? 'Completed' : active?.pid === p.pid ? 'Running' : 'Ready';
    return { ...p, remaining, status };
  });
  // A segment ending exactly at t tells us what just happened (completed / quantum expired / preempted).
  const boundary = result.segments.find(s => s.end === time);
  const event = boundary?.reason === 'completed' ? `${boundary.pid} completed. `
    : boundary?.reason === 'quantum-expired' ? `${boundary.pid}'s quantum expired. `
    // Narration shown above the Gantt chart.
    : boundary?.reason === 'arrival-preempt' || boundary?.reason === 'preempted' ? `${boundary.pid} was preempted. ` : '';
  const description = processes.every(p => p.remaining === 0) ? 'All processes have completed.'
    : `${event}${active && active.reason !== 'idle' ? `${active.pid} is running.` : 'CPU is idle; waiting for the next arrival.'}`;
  return { processes, description };
}
