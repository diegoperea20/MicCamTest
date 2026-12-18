import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const publicDir = join(root, 'public');
const iconsDir = join(publicDir, 'icons');

const BAR_HEIGHTS = [70, 138, 224, 156, 84];
const BAR_X = [142, 190, 238, 286, 334];

function markBars({ fill = 'url(#bars)', xOffset = 0, yOffset = 0, scale = 1, center = 256 } = {}) {
	const bars = BAR_HEIGHTS.map((h, i) => {
		const x = BAR_X[i];
		const y = center - h / 2;
		return `<rect x="${x}" y="${y}" width="36" height="${h}" rx="18" fill="${fill}"/>`;
	}).join('');

	return `<g transform="translate(${xOffset} ${yOffset}) translate(${center} ${center}) scale(${scale}) translate(${-center} ${-center})">${bars}</g>`;
}

function iconSvg({ size = 512, rounded = true, maskable = false } = {}) {
	const radius = rounded && !maskable ? 112 : 0;
	const scale = maskable ? 0.78 : 1;
	return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0d2420"/>
      <stop offset="0.55" stop-color="#081512"/>
      <stop offset="1" stop-color="#050c0b"/>
    </linearGradient>
    <linearGradient id="bars" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#2dd4bf"/>
      <stop offset="1" stop-color="#bef264"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.72" cy="0.18" r="0.8">
      <stop offset="0" stop-color="#2dd4bf" stop-opacity="0.28"/>
      <stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="512" height="512" rx="${radius}" fill="url(#bg)"/>
  <rect width="512" height="512" rx="${radius}" fill="url(#glow)"/>
  <circle cx="256" cy="256" r="186" fill="none" stroke="#5eead4" stroke-opacity="0.16" stroke-width="${maskable ? 14 : 10}"/>
  ${markBars({ scale })}
  <circle cx="${maskable ? 256 : 382}" cy="${maskable ? 92 : 126}" r="${maskable ? 12 : 14}" fill="#bef264"/>
</svg>`;
}

function faviconSvg() {
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bars" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#2dd4bf"/>
      <stop offset="1" stop-color="#bef264"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="128" fill="#081512"/>
  ${markBars({ scale: 1.16 })}
</svg>`;
}

const ogItems = [
	{
		key: 'home',
		locale: 'es',
		accent: '#5eead4',
		chip: 'Laboratorio local',
		lines: ['Prueba tu micrófono,', 'cámara y sonido online'],
		subtitle: '5 herramientas gratis. Nada sale de tu navegador.',
		footer: '100 % local · Sin subidas · Gratis',
	},
	{
		key: 'mic',
		locale: 'es',
		accent: '#2dd4bf',
		chip: 'Herramienta 01 · Micrófono',
		lines: ['Probar micrófono', 'online'],
		subtitle: 'Medidor de nivel en tiempo real, sin subir tu audio.',
		footer: '100 % local · Sin subidas · Gratis',
	},
	{
		key: 'speakers',
		locale: 'es',
		accent: '#fbbf24',
		chip: 'Herramienta 02 · Audio',
		lines: ['Probar auriculares', 'y altavoces'],
		subtitle: 'Tonos para canal izquierdo, derecho, estéreo y barrido.',
		footer: '100 % local · Sin subidas · Gratis',
	},
	{
		key: 'camera',
		locale: 'es',
		accent: '#38bdf8',
		chip: 'Herramienta 03 · Cámara',
		lines: ['Probar cámara', 'online'],
		subtitle: 'Vista previa, resolución real y captura de foto.',
		footer: '100 % local · Sin subidas · Gratis',
	},
	{
		key: 'voice',
		locale: 'es',
		accent: '#fb7185',
		chip: 'Herramienta 04 · Voz',
		lines: ['Grabar voz', 'online'],
		subtitle: 'Graba, escucha y descarga tu audio en local.',
		footer: '100 % local · Sin subidas · Gratis',
	},
	{
		key: 'video',
		locale: 'es',
		accent: '#a78bfa',
		chip: 'Herramienta 05 · Video',
		lines: ['Grabar video con', 'la cámara'],
		subtitle: 'Cámara y micrófono, con vista previa y descarga local.',
		footer: '100 % local · Sin subidas · Gratis',
	},
	{
		key: 'privacy',
		locale: 'es',
		accent: '#a3e635',
		chip: 'Privacidad',
		lines: ['Nada sale de', 'tu dispositivo'],
		subtitle: 'Sin subidas, sin cuentas y sin almacenar tus grabaciones.',
		footer: '100 % local · Sin subidas · Gratis',
	},
	{
		key: 'home',
		locale: 'en',
		accent: '#5eead4',
		chip: 'Local media lab',
		lines: ['Test your mic,', 'camera & sound online'],
		subtitle: '5 free tools. Nothing leaves your browser.',
		footer: '100% local · No uploads · Free',
	},
	{
		key: 'mic',
		locale: 'en',
		accent: '#2dd4bf',
		chip: 'Tool 01 · Microphone',
		lines: ['Online microphone', 'test'],
		subtitle: 'Real-time level meter. Your audio is never uploaded.',
		footer: '100% local · No uploads · Free',
	},
	{
		key: 'speakers',
		locale: 'en',
		accent: '#fbbf24',
		chip: 'Tool 02 · Audio',
		lines: ['Speaker & headphone', 'test'],
		subtitle: 'Left, right, stereo and sweep test tones.',
		footer: '100% local · No uploads · Free',
	},
	{
		key: 'camera',
		locale: 'en',
		accent: '#38bdf8',
		chip: 'Tool 03 · Camera',
		lines: ['Online camera', 'test'],
		subtitle: 'Live preview, real resolution and photo capture.',
		footer: '100% local · No uploads · Free',
	},
	{
		key: 'voice',
		locale: 'en',
		accent: '#fb7185',
		chip: 'Tool 04 · Voice',
		lines: ['Online voice', 'recorder'],
		subtitle: 'Record, preview and download audio locally.',
		footer: '100% local · No uploads · Free',
	},
	{
		key: 'video',
		locale: 'en',
		accent: '#a78bfa',
		chip: 'Tool 05 · Video',
		lines: ['Record video with', 'your camera'],
		subtitle: 'Camera and mic with live preview and local download.',
		footer: '100% local · No uploads · Free',
	},
	{
		key: 'privacy',
		locale: 'en',
		accent: '#a3e635',
		chip: 'Privacy',
		lines: ['Nothing leaves', 'your device'],
		subtitle: 'No uploads, no accounts, no stored recordings.',
		footer: '100% local · No uploads · Free',
	},
];

function escapeXml(value) {
	return value
		.replace(/&/g, '&amp;')
		.replace(/</g, '&lt;')
		.replace(/>/g, '&gt;')
		.replace(/"/g, '&quot;');
}

function ogSvg({ accent, chip, lines, subtitle, footer }) {
	const titleLines = lines
		.map(
			(line, index) =>
				`<text x="76" y="${262 + index * 78}" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="66" font-weight="800" letter-spacing="-2" fill="#f3faf7">${escapeXml(line)}</text>`,
		)
		.join('');

	const waveBars = [64, 150, 230, 118, 196, 92, 54]
		.map((height, index) => {
			const x = 926 + index * 28;
			const y = 306 - height / 2;
			return `<rect x="${x}" y="${y}" width="14" height="${height}" rx="7" fill="${accent}" opacity="${index === 2 ? 1 : 0.72 - index * 0.05}"/>`;
		})
		.join('');

	return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b1a17"/>
      <stop offset="0.6" stop-color="#07110f"/>
      <stop offset="1" stop-color="#050b0a"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.88" cy="0.18" r="0.7">
      <stop offset="0" stop-color="${accent}" stop-opacity="0.24"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="0.05" cy="1" r="0.6">
      <stop offset="0" stop-color="#2dd4bf" stop-opacity="0.14"/>
      <stop offset="1" stop-color="#2dd4bf" stop-opacity="0"/>
    </radialGradient>
    <pattern id="grid" width="48" height="48" patternUnits="userSpaceOnUse">
      <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#ffffff" stroke-opacity="0.045" stroke-width="1"/>
    </pattern>
    <linearGradient id="brand" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0" stop-color="#2dd4bf"/>
      <stop offset="1" stop-color="#bef264"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#bg)"/>
  <rect width="1200" height="630" fill="url(#grid)"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>

  <!-- brand lockup -->
  <g transform="translate(76 56)">
    <rect width="54" height="54" rx="15" fill="#0e211d" stroke="#ffffff" stroke-opacity="0.1"/>
    <rect x="12" y="24" width="5" height="10" rx="2.5" fill="#2dd4bf"/>
    <rect x="21" y="17" width="5" height="22" rx="2.5" fill="#5eead4"/>
    <rect x="30" y="12" width="5" height="31" rx="2.5" fill="#86efac"/>
    <rect x="39" y="21" width="5" height="15" rx="2.5" fill="#bef264"/>
    <text x="72" y="36" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="28" font-weight="700" fill="#f3faf7" letter-spacing="-0.5">MicCamTest</text>
  </g>

  <!-- chip -->
  <g transform="translate(76 156)">
    <rect x="0" y="0" width="${Math.max(250, chip.length * 12.2 + 44)}" height="38" rx="19" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-opacity="0.34"/>
    <circle cx="22" cy="19" r="5" fill="${accent}"/>
    <text x="38" y="25" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="17" font-weight="600" fill="${accent}" letter-spacing="0.6">${escapeXml(chip)}</text>
  </g>

  ${titleLines}

  <text x="76" y="${262 + lines.length * 78 - 12}" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="25" fill="#9db1a9">${escapeXml(subtitle)}</text>

  <!-- waveform ornament -->
  <g>
    <circle cx="1018" cy="306" r="168" fill="none" stroke="#ffffff" stroke-opacity="0.06" stroke-width="1.5"/>
    <circle cx="1018" cy="306" r="116" fill="none" stroke="${accent}" stroke-opacity="0.22" stroke-width="1.5" stroke-dasharray="5 9"/>
    ${waveBars}
  </g>

  <!-- footer -->
  <line x1="76" y1="540" x2="1124" y2="540" stroke="#ffffff" stroke-opacity="0.1"/>
  <text x="76" y="582" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="20" font-weight="600" fill="#cfe0d9">${escapeXml(footer)}</text>
  <g transform="translate(1124 582)" fill="#7f948c">
    <circle cx="-6" cy="-6" r="4" fill="#2dd4bf"/>
    <text x="-20" y="0" text-anchor="end" font-family="Segoe UI, Inter, Arial, sans-serif" font-size="20">MicCamTest</text>
  </g>
</svg>`;
}

async function main() {
	await mkdir(iconsDir, { recursive: true });

	for (const locale of ['es', 'en']) {
		await mkdir(join(publicDir, 'og', locale), { recursive: true });
	}

	await writeFile(join(publicDir, 'favicon.svg'), faviconSvg(), 'utf8');

	await sharp(Buffer.from(iconSvg({ size: 32 }))).png().toFile(join(iconsDir, 'favicon-32.png'));
	await sharp(Buffer.from(iconSvg({ size: 192 }))).png().toFile(join(iconsDir, 'icon-192.png'));
	await sharp(Buffer.from(iconSvg({ size: 512 }))).png().toFile(join(iconsDir, 'icon-512.png'));
	await sharp(Buffer.from(iconSvg({ size: 512, maskable: true })))
		.png()
		.toFile(join(iconsDir, 'icon-maskable-512.png'));
	await sharp(Buffer.from(iconSvg({ size: 180, rounded: false }))).png().toFile(join(iconsDir, 'apple-touch-icon.png'));

	for (const item of ogItems) {
		const svg = ogSvg(item);
		await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(join(publicDir, 'og', item.locale, `${item.key}.png`));
	}

	console.log(`Generados ${ogItems.length} OG images, iconos PWA y favicon.`);
}

main().catch((error) => {
	console.error(error);
	process.exit(1);
});
