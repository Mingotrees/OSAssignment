// Member 1 (Jose): entry point of the engine. The UI imports everything from here.
import type { AlgorithmId, Options, Process, SimulationResult } from './types';
import { fcfs } from './fcfs';
import { priorityNP } from './priorityNP';
import { priorityP } from './priorityP';
import { roundRobin } from './roundRobin';
export * from './types';
export { validate, toProcesses } from './validate';
export type { FieldError } from './validate';
export { parseCSV, parseJSON } from './parse';

// Display names for each algorithm (used by the UI).
export const ALGOS: Record<AlgorithmId, string> = { fcfs: 'FCFS', 'priority-np': 'Priority (NP)', 'priority-p': 'Priority (P)', rr: 'Round Robin' };

/** Pure and deterministic: same input -> same output. */
// Single dispatcher: pick the algorithm by id and run it.
export function simulate(algo: AlgorithmId, ps: Process[], o: Options = {}): SimulationResult {
  switch (algo) {
    case 'fcfs': return fcfs(ps, o);
    case 'priority-np': return priorityNP(ps, o);
    case 'priority-p': return priorityP(ps, o);
    case 'rr': return roundRobin(ps, o);
  }
}
