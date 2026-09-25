# Graph Report - pc-monitor  (2026-09-25)

## Corpus Check
- 42 files · ~13,111 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 264 nodes · 550 edges · 20 communities (17 shown, 3 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `873fed2f`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- logs/page.tsx
- monitor.ts
- package.json
- TrendChart.tsx
- layout.tsx
- compilerOptions
- history.ts
- PC Monitor — UI/UX Redesign Plan v2 ("Snow Bengal Dark")
- Workspace Instructions for PC Monitor
- README.md
- eslint.config.mjs
- postcss.config.mjs
- react
- update/route.ts
- AppShell.tsx
- app/page.tsx
- Button.tsx
- ServiceList.tsx
- tokens.ts
- Home

## God Nodes (most connected - your core abstractions)
1. `run()` - 25 edges
2. `colors` - 21 edges
3. `fontSize` - 20 edges
4. `spacing` - 19 edges
5. `fontWeight` - 19 edges
6. `react` - 18 edges
7. `collectStatus()` - 16 edges
8. `compilerOptions` - 16 edges
9. `borderRadius` - 13 edges
10. `lucide-react` - 12 edges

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

## Communities (20 total, 3 thin omitted)

### Community 0 - "logs/page.tsx"
Cohesion: 0.29
Nodes (6): levelOf(), LogsPage(), Badge(), BadgeProps, BadgeVariant, variantStyles

### Community 1 - "monitor.ts"
Cohesion: 0.09
Nodes (39): dynamic, GET(), dynamic, POST(), Action, ACTIONS, dynamic, POST() (+31 more)

### Community 2 - "package.json"
Cohesion: 0.06
Nodes (32): dependencies, lucide-react, next, react, react-dom, recharts, devDependencies, eslint (+24 more)

### Community 3 - "TrendChart.tsx"
Cohesion: 0.20
Nodes (9): StatStrip(), StatStripItem, toneColor, fmtTime(), TooltipEntry, TrendChart(), TrendSample, TrendTooltip() (+1 more)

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

### Community 13 - "update/route.ts"
Cohesion: 0.20
Nodes (12): dynamic, GET(), parseHermesCheck(), POST(), UpdateCheck, RESTART_COMMANDS, runUpdate(), UPDATE_COMMANDS (+4 more)

### Community 14 - "AppShell.tsx"
Cohesion: 0.19
Nodes (13): Overall, overallMeta, StatusPayload, loadSeen(), NotificationBell(), TargetInfo, UpdatePayload, navItems (+5 more)

### Community 15 - "app/page.tsx"
Cohesion: 0.27
Nodes (12): StatusData, formatBytes(), HistoryChart(), ServiceResource, PortsCard(), PowerPanel(), Panel(), PanelProps (+4 more)

### Community 16 - "Button.tsx"
Cohesion: 0.25
Nodes (7): lineHeight, Button(), ButtonProps, ButtonSize, ButtonVariant, sizeStyles, variantStyles

### Community 17 - "ServiceList.tsx"
Cohesion: 0.17
Nodes (11): ServicesPage(), LogsPanel(), HERMES_SERVICES, KebabMenu(), makeCopyHandler(), ServiceList(), ServiceRow, SSH_TARGETS (+3 more)

### Community 18 - "tokens.ts"
Cohesion: 0.24
Nodes (7): AlertRule, defaultRules, navItems, borderRadius, lineHeight, routes, transition

### Community 19 - "Home"
Cohesion: 0.67
Nodes (3): fmtUptime(), Home(), tone()

## Knowledge Gaps
- **126 isolated node(s):** `AlertRule`, `defaultRules`, `dynamic`, `dynamic`, `dynamic` (+121 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 137 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `react` to `logs/page.tsx`, `package.json`, `TrendChart.tsx`, `AppShell.tsx`, `app/page.tsx`, `Button.tsx`, `ServiceList.tsx`, `tokens.ts`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Why does `lucide-react` connect `app/page.tsx` to `logs/page.tsx`, `package.json`, `AppShell.tsx`, `Button.tsx`, `ServiceList.tsx`, `tokens.ts`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Why does `ServiceStatus` connect `monitor.ts` to `ServiceList.tsx`, `app/page.tsx`?**
  _High betweenness centrality (0.057) - this node is a cross-community bridge._
- **What connects `AlertRule`, `defaultRules`, `dynamic` to the rest of the system?**
  _126 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `monitor.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.08888888888888889 - nodes in this community are weakly interconnected._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._