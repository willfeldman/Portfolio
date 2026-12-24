# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm install` - Install dependencies
- `npm run dev` - Development server (port 3000)
- `npm run build` - Production build, including the TypeScript check
- `npm run lint` - Type check only
- `npm run pretty` - Format code with Prettier

## Architecture

A Next.js (App Router) site on Vercel, drawn as one big whiteboard. See README.md for the full layout.

- **Content**: every fact lives in `content/` (`site.ts`, `stories/`, `faq.ts`, `pages.ts`). Change facts there, never in page files, so the HTML, Markdown copies, llms.txt, JSON-LD and the Ask prompt stay in sync.
- **Pages**: `app/(site)/<route>/page.tsx`, pre-rendered, one folder per job and project. Each page has its own design: `<World name>` picks its colors (`app/styles/worlds.css`) and its scene lives in `components/worlds/`.
- **Drawing**: `lib/rough.ts` and `components/ink/` make the hand-drawn shapes, seeded so the server and browser match. `components/Board.tsx` lets visitors draw on any page.
- **Styles**: use the tokens in `app/styles/tokens.css` and `board.css`, not raw colors. Every animation needs a reduced-motion state.
- **Search and agents**: each page has one h1, its real text in the server HTML, metadata from `lib/pages.ts`, JSON-LD from `lib/structured-data.tsx` and a Markdown twin from `lib/markdown.ts` (served by `proxy.ts` and `app/md`).
- **Ask about Will**: `components/AskPanel.tsx` (UI), `lib/ask-answers.ts` (prewritten answers), `app/api/ask/route.ts` (model call) and `lib/ask-budget.ts` (credit floor, daily cap and rate limit). When Ask is unavailable the speech bubble in `components/HeroStage.tsx` says three facts instead.

## Static assets

Images live in `public/src/` (logos, `ig/` photos), `public/img/projects/` (project images) and `public/stories/` (story figures). Reference them with root-relative paths.
