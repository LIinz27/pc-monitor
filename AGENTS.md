# Workspace Instructions for PC Monitor

Adapted from ~/projects/AGENTS.md with project-specific context.

## Project Context
- Path: `/home/liinz/pc-monitor`
- Stack: Next.js 15, React 19, TypeScript, Tailwind 4, Lucide React, Recharts
- Purpose: System service monitor dashboard (CPU/RAM/Disk/Swap/Memory monitoring)

## Git Policy
- Use Git for source control in every project.
- Commit/push at each checkpoint is pre-authorised — user granted full permission.
- Each commit should be atomic and descriptive.
- Never modify unrelated files outside the current task scope.

## Coding Workflow
1. **Read first**: Always read relevant files before modifying them.
2. **Small batches**: Make changes in small, incremental steps rather than large monolithic edits.
3. **Verify**: Run `npx tsc --noEmit` after any substantial change. NEVER run `npm run build` while
   the dev server (`pc-monitor.service`, port 9203) is running — it overwrites `.next/` and corrupts
   the dev server (errors `Cannot find module './331.js'`, UI breaks). If a full build is truly needed,
   ask first, then `rm -rf .next && systemctl --user restart pc-monitor.service` right after.
4. **Document**: Update README or inline comments when adding new patterns or behaviors.

## File Management
- Never delete important configuration files without checking if they're referenced elsewhere.
- When refactoring, preserve backward compatibility where possible.
- Keep file paths consistent with existing structure.

## Task Completion
When completing a task, always summarise:
1. What changed (files modified, purpose)
2. What was verified (build passes, tests pass)
3. Any remaining issues or known limitations

## Redesign Context
Current status: UI/UX redesign underway ("Snow Bengal Dark" theme).
Plan stored in: `REDESIGN_PLAN.md`.
