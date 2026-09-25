# Graph Report - pc-monitor  (2026-09-25)

## Corpus Check
- 43 files · ~13,677 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 268 nodes · 565 edges · 19 communities (17 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `873fed2f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- fontSize
- monitor.ts
- package.json
- app/page.tsx
- layout.tsx
- compilerOptions
- history.ts
- PC Monitor — UI/UX Redesign Plan v2 ("Snow Bengal Dark")
- Workspace Instructions for PC Monitor
- README.md
- eslint.config.mjs
- postcss.config.mjs
- fontWeight
- update/route.ts
- AppShell.tsx
- colors
- react
- ServiceList.tsx
- tokens.ts

## God Nodes (most connected - your core abstractions)
1. `run()` - 25 edges
2. `colors` - 22 edges
3. `fontSize` - 21 edges
4. `spacing` - 20 edges
5. `fontWeight` - 20 edges
6. `react` - 19 edges
7. `collectStatus()` - 16 edges
8. `compilerOptions` - 16 edges
9. `borderRadius` - 14 edges
10. `lucide-react` - 13 edges

## Surprising Connections (you probably didn't know these)
- `GET()` --calls--> `run()`  [EXTRACTED]
  app/api/logs/route.ts → lib/server/monitor.ts
- `POST()` --calls--> `run()`  [EXTRACTED]
  app/api/power/cancel/route.ts → lib/server/monitor.ts
- `POST()` --calls--> `run()`  [EXTRACTED]
  app/api/power/route.ts → lib/server/monitor.ts
- `GET()` --calls--> `collectStatus()`  [EXTRACTED]
  app/api/status/route.ts → lib/server/monitor.ts
- `GET()` --calls--> `run()`  [EXTRACTED]
  app/api/update/route.ts → lib/server/monitor.ts

## Import Cycles
- None detected.

## Communities (19 total, 2 thin omitted)

### Community 0 - "fontSize"
Cohesion: 0.22
Nodes (9): AlertRule, defaultRules, levelOf(), LogsPage(), Badge(), BadgeProps, BadgeVariant, variantStyles (+1 more)

### Community 1 - "monitor.ts"
Cohesion: 0.10
Nodes (35): dynamic, GET(), dynamic, POST(), Action, ACTIONS, dynamic, POST() (+27 more)

### Community 2 - "package.json"
Cohesion: 0.06
Nodes (32): dependencies, lucide-react, next, react, react-dom, recharts, devDependencies, eslint (+24 more)

### Community 3 - "app/page.tsx"
Cohesion: 0.09
Nodes (24): fmtUptime(), Home(), StatusData, tone(), formatBytes(), HistoryChart(), LogsPanel(), PortsCard() (+16 more)

### Community 4 - "layout.tsx"
Cohesion: 0.18
Nodes (8): firaCode, firaSans, metadata, AppShell(), deriveOverall(), fmtTime(), nextConfig, next

### Community 5 - "compilerOptions"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "history.ts"
Cohesion: 0.20
Nodes (12): dynamic, GET(), dynamic, GET(), ensureHistoryRecorder(), g, HISTORY_FILE, HistoryGlobal (+4 more)

### Community 7 - "PC Monitor — UI/UX Redesign Plan v2 ("Snow Bengal Dark")"
Cohesion: 0.15
Nodes (12): 1. Design Tokens (rewrite `lib/tokens.ts`), 2. Layout Shell (baru), 3. Per-Halaman, 4. Komponen Baru / Rewrite (`components/ui/`), 5. Urutan Pengerjaan, Alerts & Settings, Dashboard (`app/page.tsx`), Keputusan Desain (+4 more)

### Community 8 - "Workspace Instructions for PC Monitor"
Cohesion: 0.25
Nodes (7): Coding Workflow, File Management, Git Policy, Project Context, Redesign Context, Task Completion, Workspace Instructions for PC Monitor

### Community 9 - "README.md"
Cohesion: 0.50
Nodes (3): Deploy on Vercel, Getting Started, Learn More

### Community 12 - "fontWeight"
Cohesion: 0.31
Nodes (7): Toast, useToast(), Phase, UpdatePanel(), UpdateResult, UpdateStep, fontWeight

### Community 13 - "update/route.ts"
Cohesion: 0.20
Nodes (12): dynamic, GET(), parseHermesCheck(), POST(), UpdateCheck, RESTART_COMMANDS, runUpdate(), UPDATE_COMMANDS (+4 more)

### Community 14 - "AppShell.tsx"
Cohesion: 0.19
Nodes (12): Overall, overallMeta, StatusPayload, loadSeen(), NotificationBell(), TargetInfo, UpdatePayload, navItems (+4 more)

### Community 15 - "colors"
Cohesion: 0.40
Nodes (5): ServiceResource, Panel(), PanelProps, colors, spacing

### Community 16 - "react"
Cohesion: 0.25
Nodes (8): lineHeight, Button(), ButtonProps, ButtonSize, ButtonVariant, sizeStyles, variantStyles, react

### Community 17 - "ServiceList.tsx"
Cohesion: 0.25
Nodes (6): KebabMenu(), makeCopyHandler(), ServiceList(), ServiceRow, SSH_TARGETS, statusColor

### Community 18 - "tokens.ts"
Cohesion: 0.36
Nodes (5): navItems, borderRadius, lineHeight, routes, transition

## Knowledge Gaps
- **128 isolated node(s):** `AlertRule`, `defaultRules`, `dynamic`, `dynamic`, `dynamic` (+123 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 140 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `fontSize`, `package.json`, `app/page.tsx`, `fontWeight`, `AppShell.tsx`, `colors`, `ServiceList.tsx`?**
  _High betweenness centrality (0.124) - this node is a cross-community bridge._
- **Why does `lucide-react` connect `AppShell.tsx` to `fontSize`, `package.json`, `app/page.tsx`, `fontWeight`, `colors`, `react`, `ServiceList.tsx`, `tokens.ts`?**
  _High betweenness centrality (0.076) - this node is a cross-community bridge._
- **Why does `ServiceStatus` connect `app/page.tsx` to `monitor.ts`, `colors`?**
  _High betweenness centrality (0.058) - this node is a cross-community bridge._
- **What connects `AlertRule`, `defaultRules`, `dynamic` to the rest of the system?**
  _128 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `monitor.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.1 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `app/page.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.09359605911330049 - nodes in this community are weakly interconnected._