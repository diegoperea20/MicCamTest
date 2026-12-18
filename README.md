# MicCamTest

Static, bilingual (Spanish / English) web app to **test microphone, headphones/speakers and camera**, and to **record voice or video** directly in the browser. All processing happens on the client: recordings live only in memory as a `Blob` until they are downloaded, and nothing is uploaded to a server.


<p align="center">
  <img src="README-images/home.jpg" alt="Home">
</p>

<p align="center">
  <img src="README-images/microphone.jpg" alt="Microphone">
</p>

<p align="center">
  <img src="README-images/camera.jpg" alt="Camera">
</p>

<p align="center">
  <img src="README-images/speakers.jpg" alt="Speakers">
</p>

<p align="center">
  <img src="README-images/recordvoice.jpg" alt="Record Voice">
</p>

<p align="center">
  <img src="README-images/recordvideo.jpg" alt="Record Video">
</p>

## Tools and routes

| Page | Spanish | English |
|---|---|---|
| Home | `/` | `/en/` |
| Microphone | `/probar-microfono/` | `/en/mic-test/` |
| Headphones and speakers | `/probar-auriculares/` | `/en/speaker-test/` |
| Camera | `/probar-camara/` | `/en/camera-test/` |
| Record voice | `/grabar-voz/` | `/en/voice-recorder/` |
| Record video | `/grabar-video/` | `/en/video-recorder/` |
| Privacy | `/privacidad/` | `/en/privacy/` |

- **Microphone**: real-time meter (`AnalyserNode`) in dBFS with peak, clipping, waveform on canvas and device data.
- **Headphones/speakers**: WAV tones generated in the browser (left, right, both and sweep) with routing through `setSinkId()` when the browser allows it.
- **Camera**: preview, front/back switching and PNG photo capture.
- **Record voice**: recording/pause, editor with waveform and a selectable range with handles (pointer or keyboard), playback of the range and download. The output format is chosen in the editor: with the full recording you can download the original intact, 16-bit PCM WAV or MP3 (128 kbps); with a trimmed range it is exported to WAV or MP3. Encoding is done in the browser and the MP3 library is loaded only when requested.
- **Record video**: camera + microphone with preview, pause, playback and download. The original (usually WebM) is downloaded intact; if the browser did not already record in MP4, it can be converted in the browser to MP4 H.264 + AAC (with visible progress) using WebCodecs, loaded only when MP4 is selected. If the microphone fails, it allows recording video only.

## Privacy

- No backend, uploads, cookies, analytics, `localStorage` or IndexedDB.
- Recordings are created with `MediaRecorder`, stored as a `Blob` in memory and downloaded with `<a download>`. MP3 (LAME in JavaScript) and MP4 (Mediabunny/WebCodecs) exports are also generated in memory and downloaded the same way.
- If audio decoding fails, or if the browser cannot encode MP3 or convert to MP4, a bilingual notice is shown and the original file is still available for download (in video, the option automatically returns to Original).
- When stopping, restarting or unmounting, tracks, `AudioContext`, `requestAnimationFrame` and object URLs are released.
- Requires HTTPS (or `localhost`) for `getUserMedia()`.

## Commands

| Command | Action |
|---|---|
| `npm install` | Installs dependencies |
| `npm run dev` | Development server at `http://localhost:4321` |
| `npm run build` | Generates the static site in `dist/` |
| `npm run preview` | Serves the production build |
| `npm run check` | Type checking with `astro check` |
| `npm run test` | Unit tests with Vitest |
| `npm run test:e2e` | E2E tests with real Chrome/Edge (see below) |
| `npm run assets` | Regenerates icons and OG images in `public/` |

## Configuration

`SITE_URL` (in `.env` or in the environment) defines the public URL used in canonical, `hreflang`, Open Graph, JSON-LD, `robots.txt` and sitemap. If it is not defined, the fallback `https://miccamtest.example` is used. It must be an absolute `http://` or `https://` URL.

## SEO

- Unique title and description per page, self-referencing canonical and reciprocal `hreflang` (`es-ES`, `en-US`, `x-default`).
- JSON-LD: `WebSite`, `WebPage`, `ItemList`, `WebApplication`, `BreadcrumbList` and `FAQPage` generated from the same visible questions.
- Sitemap with `@astrojs/sitemap` and `serializeWithAlternates`, which adds the `xhtml:link` alternates to each URL (the ES/EN slugs are different per page) and `robots.txt`.
- Installable PWA through `manifest.webmanifest` and icons, without a service worker or offline cache.

## E2E tests

`scripts/e2e.mjs` uses `playwright-core` with the Chrome or Edge installed on the system (it does not download browsers) and simulated devices (`--use-fake-device-for-media-stream`). It needs the development or preview server running:

```sh
npm run dev
# in another terminal
npm run test:e2e
```

Optional variables: `E2E_BASE_URL` (defaults to `http://localhost:4321`) and `CHROME_PATH` if Chrome/Edge is not in the usual paths. It goes through all the bilingual routes, tests the microphone (and checks that the deck has a neutral black/gray palette), the voice editor (keyboard, dragging, playback, WAV and MP3 download with valid header and duration, fallback notice if decoding is not available), video recording (original WebM, conversion to playable, non-black MP4 H.264 + AAC, and notice if conversion is not available), the camera and the tones. Screenshots are saved in the system temporary folder (`miccamtest-e2e`).

## Structure

```text
src/
  components/
    layout/    Header, Footer, SeoHead, JsonLd, Breadcrumbs, ...
    content/   ToolCard, FaqList, Guide, Troubleshooting, ...
    tools/     MicTester, SpeakerTester, CameraTester, VoiceRecorder, VideoRecorder (Preact)
  content/     Typed bilingual content (es.ts, en.ts, types.ts)
  data/        Tool registry (tools.ts) and site registry (site.ts)
  i18n/        UI, tool and error texts
  layouts/     BaseLayout.astro, ToolLayout.astro
  lib/media/   capabilities, formats, errors, stream, tones, format,
               meter, waveform, waveformCanvas, audioExport, videoExport,
               useRecorder, useAudioMeter, ...
  pages/       Explicit ES/EN pages, robots.txt.ts, 404.astro
  styles/      global.css (Tailwind v4, tokens and .media-deck)
scripts/       generate-assets.mjs, e2e.mjs
public/        manifest, icons, OG images, favicon
```

The pages are explicit files (not `[slug].astro`) so that each Preact island is loaded only in its tool; `src/data/tools.ts` still centralizes slugs, SEO and translations.


### 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author / Autor

**Diego Ivan Perea Montealegre**

- GitHub: [@diegoperea20](https://github.com/diegoperea20)

---

Created by [Diego Ivan Perea Montealegre](https://github.com/diegoperea20)
