# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev          # start dev server (Turbopack)
npm run build        # production build
npx prisma db push   # sync schema changes to the local DB (no migration files)
npx prisma generate  # regenerate Prisma client after schema changes
npm run db:seed      # seed the database
npm run db:reset     # reset DB and re-seed (destructive)
```

There is no test runner configured.

## Architecture

### What this is

A D&D 5e (2024 PHB) character and campaign-content manager. The sidebar navigation reflects the two main concerns:

- **Catalog management** — Classes (`/classes`), Races (`/races`), Origins/Backgrounds (`/origins`): admin-style CRUD for the reference data that characters are built from.
- **Character management** — Character creation wizard (`/characters/new`) and character sheet (`/characters/[id]`).

### Next.js App Router conventions used here

All pages live under `src/app/(main)/` — the route group applies the sidebar layout (`(main)/layout.tsx`) to every page without adding a URL segment. The root `src/app/layout.tsx` wraps the entire app with React Query's provider.

Each detail page follows a consistent three-file pattern:

| file | role |
|---|---|
| `page.tsx` | Server Component — fetches data via Prisma, renders layout, passes props to form |
| `*-form.tsx` | Client Component (`"use client"`) — handles UI state and calls server actions |
| `actions.ts` | Server Actions (`"use server"`) — mutates DB, calls `revalidatePath` |

Pages set `export const dynamic = "force-dynamic"` because data changes frequently through server actions.

### Database

Prisma with the libSQL adapter talking to a local SQLite file (`prisma/dev.db`). The generated client is output to `src/generated/prisma/` — always import from `@/generated/prisma/client`, **not** from `@prisma/client`.

**Important SQLite/Prisma limitation**: SQLite has no native array or JSON column type, so many fields that logically hold arrays are stored as JSON strings. These fields must be `JSON.stringify`-ed on write and `JSON.parse`-d on read:

- `armorProficiencies`, `weaponProficiencies`, `savingThrows`, `skillChoicePool` (Class)
- `skillProficiencies`, `abilityScorePool` (Background)
- `sizes`, `creatureTypes` (Species)
- `components`, `classAccess` (Spell)
- `activeConditions`, `hpRolls` (Character / CharacterClass)

### Key domain models

`FeatureEffect` is a polymorphic table: every discrete mechanical grant (proficiency, resistance, spell, etc.) from any source lands here. Exactly one of `speciesFeatureId`, `classFeatureId`, or `featId` is non-null. The `EffectType` enum drives how `value` is interpreted (see the schema comments).

`Background` (stored under the `/origins` route) links to a `Tool`, a `Feat` (via `originFeatSlug`), and tracks skill proficiencies as a JSON string.

`Character` holds base ability scores separately from `backgroundAsiChoices` (a JSON object) so the two sources can be displayed and calculated independently.

### UI components

shadcn/ui components live in `src/components/ui/` and are imported as `@/components/ui/<name>`. Tailwind CSS v4 is used — class utilities differ from v3 in some areas. Icons come from `lucide-react`.

Forms use `react-hook-form` with `zod` for validation. Async mutations use `useTransition` (not React Query mutations) and call server actions directly.
