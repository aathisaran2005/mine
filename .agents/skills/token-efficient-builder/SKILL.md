---
name: token-efficient-builder
description: Enforces low-token, modular code generation for React and Three.js builds. Trigger on any coding, refactoring, or feature implementation task.
---

# Token-Efficient Builder Rules

- Keep every React component under 150 lines; extract reusable math/state into small custom hooks.
- Never rewrite untouched files; output only targeted edits, diffs, or newly added modules.
- Skip verbose inline comments, explanatory prose, and unused imports.
- Keep all personal data (photo paths, dates, captions, passcode hint, final New Year letter) strictly inside `src/data/memories.json`; never hardcode copy in JSX.
- Use Tailwind utility classes before writing custom CSS.
- Prefer TypeScript interfaces in a single `src/types.ts` file rather than repeating inline types.
