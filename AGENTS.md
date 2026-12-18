# AGENTS.md

Guidance for AI agents and contributors working in this repository.

## Project

**MicCamTest** is a static, bilingual (Spanish default / English) site built with **Astro 7 + Preact + Tailwind CSS v4**. It provides five browser-only tools:

| Tool id | Purpose | ES route | EN route |
|---|---|---|---|
| `mic` | Live dBFS meter, peak/clipping, waveform | `/probar-microfono/` | `/en/mic-test/` |
| `speakers` | Generated WAV tones, `setSinkId()` routing | `/probar-auriculares/` | `/en/speaker-test/` |
| `camera` | Preview, front/back switch, PNG capture | `/probar-camara/` | `/en/camera-test/` |
| `voice` | Record/pause, waveform trim editor, WAV/MP3 export | `/grabar-voz/` | `/en/voice-recorder/` |
| `video` | Camera + mic recording, WebM download, MP4 conversion | `/grabar-video/` | `/en/video-recorder/` |

Home: `/` and `/en/`. Privacy: `/privacidad/` and `/en/privacy/`.

## Commands

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # static output in dist/
npm run preview
npm run check      # astro check (type checking)
npm run test       # Vitest unit tests (src/**/*.test.ts, node env)
npm run test:e2e   # scripts/e2e.mjs, needs a running dev/preview server
npm run assets     # regenerates icons + OG images in public/
```

Node `>=22.23.4` is required (`package.json` `engines`).

E2E uses `playwright-core` with the system Chrome/Edge (no browser downloads), fake media devices and screenshots in the OS temp dir (`miccamtest-e2e`). Optional env vars: `E2E_BASE_URL`, `CHROME_PATH`.

## Non-negotiable constraints

These are product promises, not preferences. Do not break them:

1. **Everything stays on the client.** No backend, no uploads, no cookies, no analytics, no `localStorage`/`sessionStorage`/IndexedDB, no network calls from `src/`.
2. Recordings are held in memory as `Blob` and downloaded via `<a download>`; object URLs are revoked and streams/`AudioContext`/`requestAnimationFrame`/timers are released on stop, reset and unmount.
3. Lazy-load heavy codecs: LAME (`@breezystack/lamejs`) only when MP3 is requested, `mediabunny`/WebCodecs only when MP4 is requested.
4. Fail gracefully: if decoding/encoding is unavailable, show a bilingual notice and keep the original download available (video falls back to "Original").
5. `getUserMedia()` requires HTTPS or `localhost` — keep the insecure-context error path.
6. Every user-visible string exists in **both** Spanish and English.

## Architecture

```text
src/
  components/           Astro components (flat) + tools/ Preact islands
  components/tools/     MicTester, SpeakerTester, CameraTester, VoiceRecorder, VideoRecorder, shared.tsx
  content/              Typed bilingual copy: es.ts, en.ts, types.ts, index.ts (getToolContent…)
  data/                 site.ts (locales, TOOL_IDS, paths, locale meta) and tools.ts (registry, accents, related)
  i18n/                 ui.ts (chrome/nav/404), tools.ts (in-tool UI), errors.ts (MediaErrorCode → copy)
  layouts/              BaseLayout.astro (head/SEO/shell), ToolLayout.astro (tool page sections)
  lib/                  seo.ts (JSON-LD builders) + media/ (framework-agnostic logic and hooks)
  pages/                Explicit ES pages, pages/en/*, 404.astro, robots.txt.ts
  styles/global.css     Tailwind v4 import, design tokens, component classes (.media-deck, .panel, .chip…)
scripts/                generate-assets.mjs (sharp), e2e.mjs
public/                 manifest.webmanifest, icons/, og/, favicon.svg
```

- Pages are **explicit files**, never `[slug].astro`, so each island is loaded only on its own page. A tool page is a thin wrapper:

  ```astro
  ---
  import MicTester from '../components/tools/MicTester';
  import ToolLayout from '../layouts/ToolLayout.astro';
  ---

  <ToolLayout locale="es" toolId="mic">
  	<MicTester client:load locale="es" />
  </ToolLayout>
  ```

- `src/data/tools.ts` is the single source of truth for tool ids, slugs, ordering, accents and related tools. Paths come from `toolPath()`, `homePath()`, `privacyPath()` in `src/data/site.ts`.
- Content flow: `content/*.ts` (copy) → layouts/components (static HTML) → `i18n/*.ts` (interactive UI strings) → `components/tools/*` (islands).
- Media logic lives in `src/lib/media/` as plain modules and Preact hooks (`useRecorder`, `useAudioMeter`, `useCapabilities`, `useMediaDevices`); keep DOM-free helpers (meter, waveform, format, formats, tones, audioExport) unit-testable and pure.
- MP4 conversion is in `lib/media/videoExport.ts`; WAV/MP3 in `lib/media/audioExport.ts`; error classification in `lib/media/errors.ts` (`classifyMediaError` → `MediaErrorCode`).

## Conventions

- **Tabs** for indentation; single quotes; semicolons; `.astro` and `.ts` files use tab-indented scripts/templates.
- TypeScript is `astro/tsconfigs/strict` with Preact JSX (`jsxImportSource: preact`). No `any` unless unavoidable.
- Preact components use `class=` (not `className`), hooks from `preact/hooks`, and default-export the component.
- Use design tokens and existing utility classes (`text-ink`, `text-muted`, `border-line`, `bg-surface`, `panel`, `chip`, `btn`, `eyebrow`, `container-page`, `media-deck`) instead of raw hex values. Dark mode is class-based (`dark:` variants).
- Icons come from `src/components/Icon.tsx` (`<Icon name="shield-check" />`); add new names to its map.
- Accessibility: label interactive controls, use `aria-live` for status, keep keyboard support (the voice editor handles arrow keys and `Home`/`End`), preserve focus styles.
- Language: code/comments/identifiers in English; user-facing copy in Spanish and English. Keep the two languages structurally identical (same keys, same number of items) — `types.ts` enforces shape, not parity of counts.

## Common changes

**Add or edit copy**
- Static page text: `src/content/es.ts` and `src/content/en.ts` (both, same structure).
- In-tool strings: `src/i18n/tools.ts`; global chrome: `src/i18n/ui.ts`; error messages: `src/i18n/errors.ts`.
- SEO title/description/OG alt live in each tool's `seo` object in `content/*.ts`.

**Add a tool**
1. Add the id to `TOOL_IDS` in `src/data/site.ts`.
2. Add a `ToolDefinition` in `src/data/tools.ts` (slugs, icon, accent, related).
3. Add `ToolContent` entries in `content/es.ts`, `content/en.ts`, and strings in `i18n/tools.ts` / `i18n/ui.ts` nav labels.
4. Create the Preact island in `components/tools/` and two explicit pages (`src/pages/<slug>.astro`, `src/pages/en/<slug>.astro`).
5. Register the ES/EN pair in `PAGE_PAIRS` in `astro.config.mjs` (sitemap hreflang) and in OG asset generation if needed.
6. Run `npm run check`, `npm run test`, `npm run build`.

**Change routes/slugs** — update `src/data/tools.ts` (or `site.ts` for home/privacy), the explicit page filenames, `PAGE_PAIRS` in `astro.config.mjs`, and any internal links. The sitemap i18n cannot pair different slugs on its own; `serializeWithAlternates` does it via `PAGE_PAIRS`.

**SEO** — canonical, `hreflang` (`es-ES`, `en-US`, `x-default`), Open Graph and JSON-LD are generated in `src/lib/seo.ts` and rendered by `SeoHead.astro`/`BaseLayout.astro`. JSON-LD must stay derived from visible content (FAQ answers, breadcrumbs, tool metadata). `SITE_URL` (fallback `https://miccamtest.example`) drives absolute URLs, `robots.txt` and the sitemap.

**Assets** — `npm run assets` (sharp) regenerates `public/icons/*`, `public/og/{es,en}/*.png` and the favicon from code in `scripts/generate-assets.mjs`. Do not hand-edit generated PNGs.

## Testing

- Unit tests are colocated (`src/lib/**/*.test.ts`) and run in Node with Vitest. Prefer testing pure helpers (dB conversion, MIME picking, WAV/MP3 headers, filename building, error mapping, JSON-LD, waveform math).
- Browser APIs are injected as parameters where practical (e.g. `pickSupportedMimeType(kind, isSupported)`) so tests need no DOM.
- `scripts/e2e.mjs` drives real Chrome/Edge with fake devices and asserts downloads, MP4 playability (non-black frame), palette and fallback notices. Extend it when changing recorder/export behavior.
- Run `npm run check` before finishing; it catches Astro/TS issues that Vitest does not.

## Docs

- `README.md` (English) is a literal translation of `README.es.md` (Spanish). Keep both in sync when behavior, routes, commands or structure change.
- `AGENTS.md` (this file) documents architecture and conventions for agents.

## Gotchas

- `trailingSlash: 'always'` — all internal links must end with `/`.
- Islands are hydrated with `client:load`; avoid importing `lib/media` browser modules into `.astro` frontmatter (SSR would evaluate them).
- Media API availability must be checked before use (`lib/media/capabilities.ts`); Firefox/Safari lack some features (e.g. `setSinkId`, WebCodecs) — degrade with `MediaErrorCode` messages instead of throwing.
- `MediaRecorder` may ignore requested MIME types; always fall back to the browser default container and derive the extension with `extensionForMimeType`.
- Duration reported by `MediaRecorder` WebM files can be missing/incorrect; the recorder computes duration from its own timers — keep that behavior.
- Cleanup on unmount is required: stale streams, rAF loops, timers and object URLs leak across Astro view transitions/navigation.
