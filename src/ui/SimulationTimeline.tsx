// Member 3: interactive Gantt chart.
// Turns engine segments into colored bars. Two modes: Step-by-step (playhead + arrow keys) and Full schedule.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import type { SimulationResult } from '../engine';
import { demoState, stepTime } from './simulationDemo';
import { ganttStepTransition, timelineReveal } from './motion';

// From App: the simulation result, a PID -> color function, and the selected process.
interface Props {
  result: SimulationResult;
  color: (pid: string) => string;
  selected: string | null;
  onSelect: (pid: string) => void;
}

export default function SimulationTimeline({ result, color, selected, onSelect }: Props) {
  // UI state only. The schedule itself comes from props and never changes here.
  const [mode, setMode] = useState<'step' | 'full'>('step');
  const [time, setTime] = useState(0);
  const [interval, setInterval] = useState(1);
  const [page, setPage] = useState(0);
  const [replay, setReplay] = useState(0);
  const [revealFrom, setRevealFrom] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  // end = when the last segment finishes (total schedule length).
  const end = result.segments[result.segments.length - 1]?.end ?? 0;
  const isStep = mode === 'step';
  // Live status of every process at the current time (see simulationDemo.ts).
  const state = demoState(result, time);
  // Bound the rendered grid for imported schedules with very large times.
  const pageSpan = interval * 100;
  // Which page to show: in step mode, the page holding the playhead; in full mode, the page the user picked.
  // Example: interval 1 -> 100 units per page, so t=250 is on the page showing 200-300.
  const start = (isStep ? Math.floor(Math.max(0, time === end ? time - interval : time) / pageSpan) : page) * pageSpan;
  const finish = Math.min(end, start + pageSpan);
  // columns = number of grid cells on this page.
  const columns = Math.max(1, Math.ceil((finish - start) / interval));
  const duration = columns * interval;
  // Step mode only draws up to the current time; full mode draws everything.
  const shownTime = isStep ? time : end;
  // One row per process, plus an IDLE row only if the CPU was ever idle.
  const chartRows = [...state.processes.map(p => ({ pid: p.pid, status: isStep ? p.status : `${p.burst} units`, remaining: p.remaining })),
    ...(result.segments.some(s => s.reason === 'idle') ? [{ pid: 'IDLE', status: isStep && result.segments.some(s => s.reason === 'idle' && s.start <= time && time < s.end) ? 'Idle' : 'CPU idle', remaining: 0 }] : [])];

  // Left/Right arrow keys step through time (ignored while typing in an input).
  useEffect(() => {
    if (!isStep) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        !(event.target instanceof HTMLElement) || event.target.closest('input, select, textarea, [contenteditable]:not([contenteditable="false"]), [role="slider"], [role="tablist"]')) return;
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      setTime(current => stepTime(current, event.key === 'ArrowRight' ? 1 : -1, interval, end));
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isStep, interval, end]);

  // Auto-scroll so the playhead stays in view.
  useEffect(() => {
    if (isStep && scrollRef.current) {
      scrollRef.current.scrollLeft = Math.max(0, 126 + (time - start) / interval * 44 - scrollRef.current.clientWidth * 0.65);
    }
  }, [time, start, interval, isStep]);

  return <section className="panel timeline-panel" aria-labelledby="timeline-title">
    {/* Replay / Restart demo resets the time and page. */}
    <div className="panel-heading"><div><h2 id="timeline-title">Execution timeline</h2><p>Processes on rows. Time across columns.</p></div><button className="replay-button" onClick={() => { setTime(0); setPage(0); setRevealFrom(0); setReplay(r => r + 1); if (scrollRef.current) scrollRef.current.scrollLeft = 0; }}>{isStep ? 'Restart demo' : 'Replay'}</button></div>
    {/* Mode switch (Step-by-step / Full schedule) and time interval (0.5 or 1 unit). */}
    <div className="demo-toolbar">
      <div className="simulation-modes" role="group" aria-label="Simulation mode">
        <button aria-pressed={isStep} onClick={() => setMode('step')}>Step-by-step</button>
        <button aria-pressed={!isStep} onClick={() => { if (!isStep) return; setPage(start / pageSpan); setRevealFrom(time); setMode('full'); }}>Full schedule</button>
      </div>
      <label className="interval-control">Time interval <select aria-label="Time interval" value={interval} onChange={event => { setInterval(Number(event.target.value)); setPage(0); setRevealFrom(null); }}><option value="0.5">0.5 units</option><option value="1">1 unit</option></select></label>
    </div>
    {/* Previous / Next buttons and the clock (step mode only). */}
    {isStep && <div className="demo-controls">
      <div className="step-buttons"><button aria-label="Previous step" aria-keyshortcuts="ArrowLeft" disabled={time === 0} onClick={() => setTime(t => stepTime(t, -1, interval, end))}><Arrow backwards/> Previous</button><button aria-label="Next step" aria-keyshortcuts="ArrowRight" disabled={time === end} onClick={() => setTime(t => stepTime(t, 1, interval, end))}>Next <Arrow/></button></div>
      <span className="demo-clock">t = <strong>{time}</strong> / {end}</span>
      <p className="demo-key-hint">Use Left / Right arrow keys to step</p>
    </div>}
    <div className="demo-summary" role="status" aria-live="polite"><strong>{isStep ? `Time ${time}` : 'Complete schedule'}</strong><span>{isStep ? state.description : `${result.results.length} processes across ${end} time units. Select a bar to inspect a process.`}</span></div>
    {/* Pagination: only shown when the schedule is longer than one page (100 columns). */}
    {end > pageSpan && <div className="chart-pages"><span>Showing {start} to {finish} units</span>{!isStep && <><button disabled={page === 0} onClick={() => { setPage(p => p - 1); setRevealFrom(null); }}>Earlier times</button><button disabled={finish >= end} onClick={() => { setPage(p => p + 1); setRevealFrom(null); }}>Later times</button></>}</div>}
    <div ref={scrollRef} className="gantt-scroll" tabIndex={0} role="region" aria-label="Process Gantt chart, horizontally scrollable">
      <div className="gantt-chart" style={{ '--gantt-width': `${columns * 44}px`, '--gantt-cell': `${100 / columns}%` } as CSSProperties}>
        <div className="gantt-header"><span className="gantt-label">Process / time</span><div className="gantt-axis">{Array.from({ length: columns + 1 }, (_, i) => <span key={i} style={{ left: `${i / columns * 100}%` }}>{start + i * interval}</span>)}</div></div>
        {/* Gantt rows: one per process, plus IDLE. */}
        <div className="gantt-body" key={`${replay}-${start}`}>
          {chartRows.map(row => <div className={`gantt-row${row.status === 'Running' ? ' is-running' : ''}`} key={row.pid}>
            <div className="gantt-label"><strong title={row.pid}>{row.pid}</strong><small>{row.status}{isStep && row.pid !== 'IDLE' && row.status !== 'Not arrived' ? ` / ${row.remaining} left` : ''}</small></div>
            <div className="gantt-lane">
              {/* Bars for this row: only segments on this page (and, in step mode, already started). */}
              <AnimatePresence initial={false}>
                {result.segments.filter(s => s.pid === row.pid && s.start < finish && s.end > start && s.start < shownTime).map(s => {
                  // Clip the bar to the page and, in step mode, to the current time (so bars grow as you step).
                  const left = Math.max(start, s.start);
                  const right = Math.min(finish, s.end, shownTime);
                  const reason = right < s.end ? (s.reason === 'idle' ? 'idle' : 'running') : s.reason;
                  const reveal = isStep || revealFrom === null ? null : timelineReveal(left, right, revealFrom, finish);
                  // Position as a percentage of the page: left = (start - pageStart) / span, width = length / span.
                  // Example: P3 runs 7 -> 11 on a 0 -> 20 chart -> left 35%, width 20%.
                  const width = `${(right - left) / duration * 100}%`;
                  const animateStep = isStep && !reducedMotion;
                  return <m.button key={s.start} className={`gantt-bar${reveal ? ' gantt-bar-reveal' : ''}${s.reason === 'idle' ? ' idle-segment' : ''}${selected === s.pid ? ' selected-segment' : ''}`}
                    initial={animateStep ? { width: '0%' } : false}
                    animate={{ width }}
                    exit={animateStep ? { width: '0%' } : undefined}
                    transition={ganttStepTransition(!animateStep)}
                    style={{ left: `${(left - start) / duration * 100}%`, backgroundColor: s.reason === 'idle' ? undefined : color(s.pid),
                      ...(reveal && { '--gantt-reveal-scale': reveal.scale, '--gantt-reveal-delay': `${reveal.delay}s`, '--gantt-reveal-duration': `${reveal.duration}s` }) } as CSSProperties}
                    aria-label={`${s.pid}: ${left} to ${right}; ${reason}`} title={`${s.pid}: ${left} to ${right} (${reason})`} aria-pressed={selected === s.pid} onClick={() => onSelect(s.pid)}><span>{right - left >= interval ? s.pid : ''}</span></m.button>;
                })}
              </AnimatePresence>
              {/* Playhead: vertical line at the current time (44px per column). */}
              {isStep && time >= start && time <= finish && <m.span className="gantt-playhead" aria-hidden="true" initial={false} animate={{ x: (time - start) / interval * 44 }} transition={ganttStepTransition(Boolean(reducedMotion))}/>}
            </div>
          </div>)}
        </div>
      </div>
    </div>
    <div className="timeline-legend"><span><i style={{ backgroundColor: 'var(--accent)' }}/>CPU execution</span><span className="legend-hint">{isStep ? 'Only elapsed execution is shown. Summary metrics describe the full schedule.' : 'Select a process to inspect'}</span></div>
    {/* Summary numbers come straight from the engine (metrics.ts). */}
    <div className="secondary-metrics"><span>CPU utilization <strong>{result.cpuUtilization}%</strong></span><span>Throughput <strong>{result.throughput}<small> / unit</small></strong></span><span>Context switches <strong>{result.contextSwitches}</strong></span></div>
  </section>;
}

function Arrow({ backwards = false }: { backwards?: boolean }) {
  return <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" style={{ transform: backwards ? 'rotate(180deg)' : undefined }}><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}
