# Progress Report No. 1
Foundation & Design — CPU Scheduling Simulator

## 1. Group Information
- Group Number: [To be supplied]
- Members: [Full names to be supplied; confirm whether pair or trio]

## 2. Project Specifications
- Chosen Algorithms: First-Come, First-Served (FCFS); Non-Preemptive Priority; Preemptive Priority; Round Robin.
- Preemption coverage: FCFS and Non-Preemptive Priority run a selected process to completion. Preemptive Priority interrupts a process when a higher-priority process arrives. Round Robin uses a configurable time quantum.
- Technology Stack: Web application using React 18, TypeScript, HTML, and Tailwind CSS; Vite for development and production builds; Vitest for automated testing. Scheduling logic is separated from the React interface in a pure TypeScript engine.
- Scope: Up to 50 processes, with Process ID, Arrival Time, Burst Time, and Priority when applicable. Display a Gantt chart, per-process waiting time (WT) and turnaround time (TAT), and averages. Include time-quantum input for Round Robin and input validation.
- Scope confirmation: Four algorithms are present in the repository. Confirm the group size and full project mechanics before submission; the supplied milestone instructions do not specify the exact required preemption mix.

## 3. Task Delegation
Proposed allocation — replace role labels with members' names and confirm assignments.
- UI / visualization owner: Interface wireframe, process input table, algorithm controls, Gantt chart, and responsive layout.
- Scheduling engine owner: FCFS, both Priority variants, Round Robin, queue management, and preemption handling.
- Validation / metrics owner: Input validation, WT/TAT and averages, test cases, documentation, and integration checks.
For a pair: Member 1 handles UI/visualization and documentation; Member 2 handles scheduling logic and metrics. Both share validation, testing, integration, and defense preparation. For a trio: assign one owner to each role above.

## 4. Accomplishments & Wireframe
- Current Progress: A local Git repository and Vite/React/TypeScript project are present. Source files implement the four scheduling algorithms, parsing, validation, metric calculations, and a React interface with process inputs, algorithm controls, Gantt chart, process metrics, and algorithm comparison.
- Verification: All 15 existing automated tests pass. TypeScript checking and the production build pass. These checks do not establish that every interface interaction has been browser-tested.
- UI Wireframe: See page 2 of the PDF and the accompanying PNG. The wireframe follows the existing interface structure. Sample values illustrate FCFS scheduling.
- Next Steps: Confirm group information and task ownership; verify the scope against the complete project mechanics; review the UI and edge cases together; prepare remaining milestones and defense materials.
