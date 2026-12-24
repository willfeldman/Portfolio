# willfeldman.com

Will Feldman's personal site: work, projects, photos and an "Ask about Will" chat, drawn on one big whiteboard. Built with Next.js on Vercel.

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build and type check
```

The Ask about Will panel needs AI Gateway credentials. On Vercel they come from the project's OIDC token automatically. Locally, run `vercel env pull` to get one, or start the dev server with `ASK_ASSUME_AVAILABLE=1` to work on the panel's UI (typed questions will then fall back to the card pile).

## How it's put together

**Content**

- `content/site.ts` holds every fact on the site: roles and dates, projects, education, organizations, awards and photos.
- `content/stories/` has the longer story of each job and project, one file per page.
- `content/faq.ts` has the short questions and answers on the About page. `content/pages.ts` has the Contact and Privacy copy.

**Pages**

- `app/(site)/` is the site: one folder per page, each with its own layout and drawing. Pages are pre-rendered HTML. `[...missing]` sends every unknown address to the 404 page.

**The whiteboard**

- `components/World.tsx` wraps each page and names its part of the board. `app/styles/worlds.css` gives that part its colors and pen.
- `components/worlds/` has the playable scene for each page, with its styles beside it. `components/pieces.tsx` has the parts pages share: titles, facts, roles, links and the next and previous buttons.
- `lib/rough.ts` draws hand-drawn lines, shapes and hatching as SVG paths. The same seed always gives the same drawing, so finished drawings ship as plain SVG. `components/ink/` wraps it in React components (`Rough.tsx`) and keeps the drawings used across the site (`doodles.tsx`).
- `components/Board.tsx` is the marker tray: visitors can draw, erase and leave sticky notes on any page. It is saved in their own browser with `localStorage` and never sent anywhere.
- `components/PanNav.tsx` and `lib/places.ts` place every page on the board, so moving between pages pans the camera the right way.
- `lib/use-drag.ts` handles dragging and throwing, and `lib/sound.ts` makes the sounds. Sounds only play after a press.
- `app/styles/` has the tokens (`tokens.css`, `board.css`), the component styles (`graphite.css`), motion (`motion.css`) and page layout (`site.css`). Colors follow the visitor's light or dark setting.

**Search engines and AI assistants**

- `lib/pages.ts` has the title, description and link preview for every page. Use `pageMeta("/about")`, `workMeta(slug)` or `projectMeta(slug)`.
- `lib/structured-data.tsx` writes the JSON-LD, one graph joined by `@id`. The layout prints Will, the website and Settle, and each page adds its own block (`<HomeLd>`, `<WorkLd slug>`, `<ProjectLd slug>`, `<AboutLd>` and so on).
- `lib/markdown.ts` writes a Markdown copy of every page from the same content. Agents get it by sending `Accept: text/markdown` (handled in `proxy.ts`) or by adding `.md` to a path. `/llms.txt` and `/llms-full.txt` come from the same place.
- `app/robots.ts` welcomes AI crawlers by name, and `app/sitemap.ts` lists every page.

**Ask about Will**

- `app/api/ask/route.ts` answers typed questions with `google/gemini-2.5-flash-lite` through the Vercel AI Gateway (covered by its free monthly credits, which don't cover Claude), falling back to GPT-5 nano and DeepSeek V4 Flash. Its only source is a shorter version of the site's Markdown. The suggested questions are answered in the browser from `lib/ask-answers.ts` and cost nothing.

## Adding a page

1. Put the facts in `content/site.ts`. For a project, set `page: true`.
2. Add its title and description to `lib/pages.ts`, and its story to `content/stories/`.
3. Add the page under `app/(site)/`, its colors to `worlds.css` and its scene to `components/worlds/`.

The sitemap, Markdown copy, llms.txt and board position follow from the content.

## Ask about Will limits

`lib/ask-budget.ts` turns the panel off (the hero shows the card pile instead) when any of these is true:

| Limit | Default | Environment variable |
| --- | --- | --- |
| Gateway balance at or below | $0.05 | `ASK_MIN_BALANCE_USD` |
| Spent since the first check of the UTC day | $0.25 | `ASK_DAILY_BUDGET_USD` |
| Questions per visitor per 10 minutes, per server instance | 8 | — |

Before any of that, `app/api/ask/route.ts` turns away requests that don't come from the site's own pages (`Origin` and `Sec-Fetch-Site`) and requests [Vercel BotID](https://vercel.com/docs/botid) flags as bots. BotID's browser check is set up in `instrumentation-client.ts`.

Set `ASK_DISABLED=1` to turn the panel off, or `ASK_MODEL` to use a different gateway model.
