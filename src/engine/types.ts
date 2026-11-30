// Member 1 (Jose): core data types shared by the whole engine.
// The engine is plain TypeScript with no React, so it can be tested on its own.
export type AlgorithmId = "fcfs" | "priority-np" | "priority-p" | "rr";
// One process as the engine sees it (already validated numbers).
export interface Process {
  pid: string;
  arrival: number;
  burst: number;
  priority?: number;
}
// Why a segment ended. The Gantt chart and step narration read this.
export type Reason =
  "completed" | "preempted" | "quantum-expired" | "idle" | "arrival-preempt";
// Segment = one block on the Gantt chart: who used the CPU, from start to end.
export interface Segment {
  pid: string | "IDLE";
  start: number;
  end: number;
  reason: Reason;
}
// Snapshot = the system at one moment (running, ready queue, remaining burst). Feeds the log.
export interface Snapshot {
  time: number;
  running: string | "IDLE" | null;
  readyQueue: string[];
  remaining: Record<string, number>;
  event: string;
}
// Per-process answers: TAT = completion - arrival, WT = TAT - burst, RT = first start - arrival.
export interface ProcessResult {
  pid: string;
  arrival: number;
  burst: number;
  priority?: number;
  completion: number;
  turnaround: number;
  waiting: number;
  response: number;
}
// Everything simulate() returns. The UI only reads this object.
export interface SimulationResult {
  segments: Segment[];
  snapshots: Snapshot[];
  results: ProcessResult[];
  avgTAT: number;
  avgWT: number;
  avgRT: number;
  cpuUtilization: number;
  throughput: number;
  contextSwitches: number;
  log: string[];
}
// User settings: Round Robin quantum and priority direction.
export interface Options {
  quantum?: number;
  lowerIsHigherPriority?: boolean;
  contextSwitchTime?: number;
}
/** Process plus its original entry index (used as the final tie-break). */
export interface Entry extends Process {
  idx: number;
}
/** Raw string row as typed in the UI table / parsed from files. */
export interface Raw {
  pid: string;
  arrival: string;
  burst: string;
  priority: string;
}
