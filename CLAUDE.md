# CLAUDE.md — CommPilot Codebase Guide

## Project Overview

**CommPilot** is a B2B sales communication assistant that helps Business Development Managers craft effective outreach messages. It uses a three-step AI-powered workflow:

1. **Idea Generator** — generates a communication concept based on the recipient's role, industry, and goal
2. **Fine Tuner** — iterative AI dialogue for refining the message
3. **Socratic Sieve** — evaluates the message across 6 dimensions and produces an improved version

The UI language is **Polish**. All user-facing strings, AI prompts, and error messages are written in Polish.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript (strict mode) |
| UI | React 18 + Tailwind CSS 3 |
| AI | Anthropic Claude API (`@anthropic-ai/sdk`) |
| Model | `claude-opus-4-5` |
| Styling | Tailwind utility classes + custom component classes in `globals.css` |
| Font | Inter (Google Fonts) |

---

## Repository Structure

```
src/
├── app/
│   ├── api/
│   │   ├── generate-idea/route.ts   # Step 1 API: idea generation
│   │   ├── finetune/route.ts        # Step 2 API: iterative message refinement
│   │   └── socratic-sieve/route.ts  # Step 3 API: 6-dimension message analysis
│   ├── globals.css                  # Global styles + Tailwind component classes
│   ├── layout.tsx                   # Root layout (metadata, Inter font, lang="pl")
│   └── page.tsx                     # Root page — state orchestration across steps
├── components/
│   ├── Stepper.tsx                  # Progress indicator for the 3 steps
│   ├── Step1IdeaGenerator.tsx       # Step 1 UI: form + AI result display
│   ├── Step2FineTuner.tsx           # Step 2 UI: chat interface + live message preview
│   └── Step3SocraticSieve.tsx       # Step 3 UI: score ring + analysis + improved message
└── types/
    └── index.ts                     # All shared TypeScript interfaces
```

---

## Development Setup

### Prerequisites
- Node.js (see `.nvmrc` if present, otherwise use LTS)
- An Anthropic API key

### Environment Variables
Copy `.env.local.example` to `.env.local` and set the key:
```
ANTHROPIC_API_KEY=sk-ant-...
```

`.env.local` is gitignored. Never commit real API keys.

### Commands

```bash
npm run dev      # Start development server (http://localhost:3000)
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint via next lint
```

There is no test suite configured. `npm run lint` is the only automated check available.

---

## Architecture & Data Flow

### State Management
All cross-step state lives in `src/app/page.tsx` and is passed down as props:

```
page.tsx
  ├── currentStep (1 | 2 | 3)
  ├── completedSteps (number[])
  ├── idea (GeneratedIdea | null)          — set by Step 1
  ├── context (IdeaGeneratorInput | null)  — set by Step 1
  └── finalMessage (string)               — set/updated by Steps 1 & 2
```

Steps communicate with the parent via callback props (`onComplete`, `onBack`). There is no global state library (no Redux, Zustand, Context, etc.).

### API Routes (Server-Side)
All Anthropic API calls are made server-side inside Next.js route handlers under `src/app/api/`. Clients fetch these endpoints using the native `fetch` API.

Each route:
1. Validates required fields, returns `400` on missing input
2. Calls `client.messages.create()` with a Polish-language prompt
3. Parses the JSON response (strips markdown code fences if present)
4. Returns the parsed object or a `500` error with `{ error, raw }` shape

**Important:** All three routes instruct the AI to respond **exclusively in JSON** (no markdown, no backticks). The cleanup step (`text.replace(/```json\n?/g, "").replace(/```\n?/g, "")`) guards against the model wrapping output in code blocks anyway.

### AI Model Usage

| Route | Model | max_tokens | Notes |
|-------|-------|-----------|-------|
| `/api/generate-idea` | `claude-opus-4-5` | 1500 | Single-turn, no system prompt |
| `/api/finetune` | `claude-opus-4-5` | 1200 | Multi-turn with `system` + `history` |
| `/api/socratic-sieve` | `claude-opus-4-5` | 2000 | Single-turn, largest response |

The fine-tuning route maintains conversation history by passing previous `user`/`assistant` message pairs. The assistant turn is stored as a JSON string (stringified `{ updatedMessage, explanation }`).

---

## TypeScript Conventions

All shared types are defined in `src/types/index.ts`. **Do not duplicate type definitions in component files.**

Key interfaces:

```typescript
IdeaGeneratorInput   // { role, industry, message } — user form input
GeneratedIdea        // { title, concept, trendJustification, suggestedMessage, keyPoints[] }
FineTuneMessage      // { role: "user"|"assistant", content } — history entry
FineTuneInput        // { currentMessage, instruction, history[], context }
FineTuneOutput       // { updatedMessage, explanation }
SocraticQuestion     // { question, dimension, issue, recommendation }
SocraticSieveOutput  // { overallScore, summary, questions[], improvedMessage, strengths[], improvements[] }
```

TypeScript is configured with `strict: true`. All new code must pass strict checks. The `@/*` path alias maps to `./src/*`.

---

## Styling Conventions

Tailwind CSS is the sole styling mechanism. **Do not add inline styles or CSS modules.**

Custom component classes are defined in `src/app/globals.css` using `@layer components`:

| Class | Usage |
|-------|-------|
| `.btn-primary` | Primary action button (indigo-600 bg) |
| `.btn-secondary` | Secondary/outline button |
| `.card` | White rounded panel with shadow (`bg-white rounded-2xl shadow-lg border border-gray-100 p-6`) |
| `.input-field` | Form inputs and textareas |
| `.label` | Form field labels |
| `.section-title` | Section headings within cards |
| `.badge` | Pill-shaped tag/label |

**Use these classes for all UI elements** rather than re-implementing the same Tailwind chains.

The brand color palette (`brand-50` through `brand-900`) is defined in `tailwind.config.ts` but the codebase currently uses `indigo-*` utilities directly. Prefer `indigo-*` to stay consistent with existing code.

---

## Component Conventions

- All components use `"use client"` directive (this is a client-heavy app with no server components beyond the API routes)
- Components export a single default function
- Props interfaces are defined inline above the component (not in `types/index.ts`)
- Loading states use a spinner SVG with `animate-spin`; error states use a red `bg-red-50` banner
- Use `useRef` + `scrollIntoView` for auto-scroll in chat UIs
- Use `useEffect` with an empty dependency array to trigger analysis on mount (see `Step3SocraticSieve`)

---

## Key Patterns to Follow

### Adding a New API Route
1. Create `src/app/api/<route-name>/route.ts`
2. Export an `async function POST(req: NextRequest)`
3. Validate required fields before calling the AI
4. Instruct the model to return **only valid JSON**
5. Clean up potential markdown code fences before `JSON.parse`
6. Return `NextResponse.json(parsed)` on success, `{ error, status }` on failure

### Adding a New Step
1. Define input/output interfaces in `src/types/index.ts`
2. Create `src/components/Step<N><Name>.tsx` with `onComplete` and `onBack` props
3. Add the step to the `STEPS` array in `src/components/Stepper.tsx`
4. Wire state in `src/app/page.tsx` following the existing pattern

### Error Handling
- API routes: always `console.error(label, error)` then return `{ error: "Wewnętrzny błąd serwera" }` with status 500
- Components: store error in local `useState<string | null>`, display in a red banner, never throw

---

## Environment & Secrets

- `ANTHROPIC_API_KEY` — required at runtime; read via `process.env.ANTHROPIC_API_KEY` in route handlers
- Never access env vars in client components (they would be exposed to the browser)
- `.env`, `.env*.local` are gitignored
