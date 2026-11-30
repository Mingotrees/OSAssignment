# Progress Report No. 2
## Backend Implementation — CPU Scheduling Simulator

### 1. Group Information
- **Group Number:** [Insert group number]
- **Members:** [Insert full names]

### 2. Data Structures & Setup

The simulator represents each process with a `Process` object containing a process ID (`pid`), arrival time (`arrival`), burst time (`burst`), and optional priority (`priority`). The engine adds the original input index to each process so ties can be resolved consistently.

For FCFS and non-preemptive Priority, arrived processes are held in a ready-pool array and sorted by the applicable scheduling rule when the CPU becomes free. Round Robin uses a FIFO array queue. Preemptive Priority also maintains an array of ready processes and selects the highest-priority ready process after arrivals. The engine records execution segments, queue snapshots, remaining burst times, and a human-readable event log.

### 3. Backend Algorithms Completed

The scheduling logic for all four algorithms is implemented:

- **First-Come, First-Served (FCFS):** non-preemptive; earliest arrival runs first.
- **Non-Preemptive Priority:** selects the highest-priority ready process whenever the CPU becomes free.
- **Preemptive Priority:** a newly arrived process interrupts the running process only when its priority is strictly higher.
- **Round Robin:** uses a configurable time quantum and FIFO ready queue.

The backend also calculates completion time, turnaround time, waiting time, response time, averages, CPU utilization, throughput, and context switches. The project test suite currently passes all 15 tests.

### 4. Proof of Progress

The following hard-coded FCFS example is included in the engine tests (`src/engine/engine.test.ts`). The completion times and metrics below match the tested simulation:

**Input processes**

| Process | Arrival Time | Burst Time |
|---|---:|---:|
| P1 | 0 | 5 |
| P2 | 1 | 3 |
| P3 | 2 | 8 |
| P4 | 3 | 6 |

**Backend output**

```text
Algorithm: FCFS
Gantt chart: P1 [0-5] -> P2 [5-8] -> P3 [8-16] -> P4 [16-22]

Process  Completion Time  Turnaround Time  Waiting Time
P1      5                 5                0
P2      8                 7                4
P3      16                14               6
P4      22                19               13

Average turnaround time: 11.25
Average waiting time: 5.75
Context switches: 3
```

**Verification:** `npm test` — 15 tests passed.

---
*Before submission, replace the group number and member placeholders with the correct information.*
