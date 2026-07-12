# HoodSIM — frontend

Next.js (App Router) marketing site + dApp. See the root `CLAUDE.md` for the full brief — brand kit, copy rules, and design direction all live there.

```bash
npm install
npm run dev     # http://localhost:8000
npm run lint
npm run smoke   # real-browser smoke test (needs Chrome + dev server running)
```

Conventions that are non-negotiable:

- All user-facing strings live in `src/lib/copy.ts` — never inline in components.
- Both §2 compliance strings ship in the footer of every page.
- Signal Green `#2EE58A` is only for live/connected states.
- The network is always written "Robinhood Chain".
