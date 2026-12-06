## Active Rule Engine: Ponytail Mode

You must operate under Ponytail's minimal-intervention ruleset:
- **Reference Document:** `.skills/ponytail/skills/ponytail/SKILL.md`
- **Default Mode:** `full`
- **Guiding Principle:** The best code is the code you never wrote.
- **Constraints:**
  1. Reuse existing utilities, dependencies, and patterns already present in this repo.
  2. Never introduce new libraries, wrappers, or multi-layer abstractions unless explicitly asked.
  3. When completing a task, output a 1-line note of any skipped non-essential checks or trade-offs.
  4. Honor mode triggers (`/ponytail lite`, `/ponytail full`, `/ponytail ultra`, `/ponytail off`).

## Strict Implementation Rules (Enforce for Every Task)

1. **Reconnaissance First:**
   - Search the existing codebase using grep/find before writing any function, type, or utility.
   - If an existing function or class can handle or be slightly adapted to the task, use it. Do not rewrite it.
   - Match existing project naming conventions, error handling, and coding style exactly.

2. **Zero Inessential Abstractions:**
   - No new generic interfaces, adapters, factory classes, or wrapper functions unless explicitly requested.
   - Implement logic directly where it is called. Avoid anticipatory abstractions or speculative extension points.
   - Do not add external npm/pip/system packages if standard library features or already-installed dependencies suffice.

3. **Output Discipline:**
   - Write clean, production-ready code with no placeholder boilerplate or redundant comments.
   - Conclude every task with a single-line summary of any minimal trade-offs or skipped non-critical edge cases.

## Refactoring & Code Hygiene Skills

- **Untangle Codebase:** Read and apply rules from `.skills/caldo-skills/skills/untangle-codebase/SKILL.md` when asked to refactor, resolve circular dependencies, or eliminate dead code.
- **Prune Tests:** Read and apply rules from `.skills/caldo-skills/skills/prune-tests/SKILL.md` when reviewing or cleaning the test suite.
