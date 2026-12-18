# MicCamTest

Aplicación web estática y bilingüe (español / inglés) para **probar micrófono, auriculares/altavoces y cámara**, y **grabar voz o video** directamente en el navegador. Todo el procesado ocurre en el cliente: las grabaciones viven solo en memoria como `Blob` hasta que se descargan y nada se sube a un servidor.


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

## Herramientas y rutas

| Página | Español | English |
|---|---|---|
| Inicio | `/` | `/en/` |
| Micrófono | `/probar-microfono/` | `/en/mic-test/` |
| Auriculares y altavoces | `/probar-auriculares/` | `/en/speaker-test/` |
| Cámara | `/probar-camara/` | `/en/camera-test/` |
| Grabar voz | `/grabar-voz/` | `/en/voice-recorder/` |
| Grabar video | `/grabar-video/` | `/en/video-recorder/` |
| Privacidad | `/privacidad/` | `/en/privacy/` |

- **Micrófono**: medidor en tiempo real (`AnalyserNode`) en dBFS con pico, saturación, forma de onda en canvas y datos del dispositivo.
- **Auriculares/altavoces**: tonos WAV generados en el navegador (izquierdo, derecho, ambos y barrido) con enrutado mediante `setSinkId()` cuando el navegador lo permite.
- **Cámara**: vista previa, cambio frontal/trasera y captura de foto PNG.
- **Grabar voz**: grabación/pausa, editor con forma de onda y tramo seleccionable con tiradores (puntero o teclado), reproducción del tramo y descarga. El formato de salida se elige en el editor: con la grabación completa se puede descargar el original intacto, WAV PCM de 16 bits o MP3 (128 kbps); con un tramo recortado se exporta a WAV o MP3. La codificación se hace en el navegador y la librería MP3 se carga solo al pedirla.
- **Grabar video**: cámara + micrófono con vista previa, pausa, reproducción y descarga. El original (normalmente WebM) se descarga intacto; si el navegador no grabó ya en MP4, se puede convertir en el navegador a MP4 H.264 + AAC (con progreso visible) mediante WebCodecs, cargado solo al elegir MP4. Si falla el micrófono permite grabar solo video.

## Privacidad

- Sin backend, subidas, cookies, analítica, `localStorage` ni IndexedDB.
- Las grabaciones se crean con `MediaRecorder`, se guardan como `Blob` en memoria y se descargan con `<a download>`. Las exportaciones MP3 (LAME en JavaScript) y MP4 (Mediabunny/WebCodecs) se generan también en memoria y se descargan igual.
- Si la decodificación de audio falla, o si el navegador no puede codificar MP3 o convertir a MP4, se muestra un aviso bilingüe y el archivo original sigue estando disponible para descargar (en video, la opción vuelve automáticamente a Original).
- Al detener, reiniciar o desmontar se liberan pistas, `AudioContext`, `requestAnimationFrame` y URLs de objeto.
- Requiere HTTPS (o `localhost`) para `getUserMedia()`.

## Comandos

| Comando | Acción |
|---|---|
| `npm install` | Instala dependencias |
| `npm run dev` | Servidor de desarrollo en `http://localhost:4321` |
| `npm run build` | Genera el sitio estático en `dist/` |
| `npm run preview` | Sirve el build de producción |
| `npm run check` | Comprobación de tipos con `astro check` |
| `npm run test` | Tests unitarios con Vitest |
| `npm run test:e2e` | Pruebas E2E con Chrome/Edge real (ver abajo) |
| `npm run assets` | Regenera iconos y OG images en `public/` |

## Configuración

`SITE_URL` (en `.env` o en el entorno) define la URL pública usada en canonical, `hreflang`, Open Graph, JSON-LD, `robots.txt` y sitemap. Si no se define se usa el fallback `https://miccamtest.example`. Debe ser una URL absoluta `http://` o `https://`.

## SEO

- Título y descripción únicos por página, canonical autorreferente y `hreflang` recíproco (`es-ES`, `en-US`, `x-default`).
- JSON-LD: `WebSite`, `WebPage`, `ItemList`, `WebApplication`, `BreadcrumbList` y `FAQPage` generado desde las mismas preguntas visibles.
- Sitemap con `@astrojs/sitemap` y `serializeWithAlternates`, que añade los alternates `xhtml:link` a cada URL (los slugs ES/EN son distintos por página) y `robots.txt`.
- PWA instalable mediante `manifest.webmanifest` e iconos, sin service worker ni caché offline.

## Pruebas E2E

`scripts/e2e.mjs` usa `playwright-core` con el Chrome o Edge instalado en el sistema (no descarga navegadores) y dispositivos simulados (`--use-fake-device-for-media-stream`). Necesita el servidor de desarrollo o de preview en marcha:

```sh
npm run dev
# en otra terminal
npm run test:e2e
```

Variables opcionales: `E2E_BASE_URL` (por defecto `http://localhost:4321`) y `CHROME_PATH` si Chrome/Edge no está en las rutas habituales. Recorre todas las rutas bilingües, prueba el micrófono (y comprueba que la mesa tiene paleta neutra negro/gris), el editor de voz (teclado, arrastre, reproducción, descarga WAV y MP3 con cabecera y duración válidas, aviso de fallback si la decodificación no está disponible), la grabación de video (original WebM, conversión a MP4 H.264 + AAC reproducible y no negra, y aviso si la conversión no está disponible), la cámara y los tonos. Las capturas se guardan en la carpeta temporal del sistema (`miccamtest-e2e`).

## Estructura

```text
src/
  components/
    layout/    Header, Footer, SeoHead, JsonLd, Breadcrumbs, ...
    content/   ToolCard, FaqList, Guide, Troubleshooting, ...
    tools/     MicTester, SpeakerTester, CameraTester, VoiceRecorder, VideoRecorder (Preact)
  content/     Contenido bilingüe tipado (es.ts, en.ts, types.ts)
  data/        Registro de herramientas (tools.ts) y sitio (site.ts)
  i18n/        Textos de UI, herramientas y errores
  layouts/     BaseLayout.astro, ToolLayout.astro
  lib/media/   capabilities, formats, errors, stream, tones, format,
               meter, waveform, waveformCanvas, audioExport, videoExport,
               useRecorder, useAudioMeter, ...
  pages/       Páginas explícitas ES/EN, robots.txt.ts, 404.astro
  styles/      global.css (Tailwind v4, tokens y .media-deck)
scripts/       generate-assets.mjs, e2e.mjs
public/        manifest, iconos, OG images, favicon
```

Las páginas son archivos explícitos (no `[slug].astro`) para que cada isla Preact se cargue solo en su herramienta; `src/data/tools.ts` sigue centralizando slugs, SEO y traducciones.


### 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Author / Autor

**Diego Ivan Perea Montealegre**

- GitHub: [@diegoperea20](https://github.com/diegoperea20)

---

Created by [Diego Ivan Perea Montealegre](https://github.com/diegoperea20)