// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { loadEnv } from 'vite';

const FALLBACK_SITE_URL = 'https://miccamtest.example';

const mode = process.env.NODE_ENV || 'development';
const env = loadEnv(mode, process.cwd(), '');
const site = (env.SITE_URL || process.env.SITE_URL || FALLBACK_SITE_URL).replace(/\/+$/, '');

if (!/^https?:\/\//.test(site)) {
	throw new Error('SITE_URL debe ser una URL absoluta que empiece por http:// o https://');
}

// ES/EN slugs differ per page, so the sitemap i18n option cannot pair them on its own.
// Keep this list in sync with src/data/tools.ts, privacyPath() and homePath().
const PAGE_PAIRS = [
	['/', '/en/'],
	['/probar-microfono/', '/en/mic-test/'],
	['/probar-auriculares/', '/en/speaker-test/'],
	['/probar-camara/', '/en/camera-test/'],
	['/grabar-voz/', '/en/voice-recorder/'],
	['/grabar-video/', '/en/video-recorder/'],
	['/privacidad/', '/en/privacy/'],
];

/**
 * Adds reciprocal hreflang alternates (es-ES, en-US, x-default) to every sitemap URL.
 * @param {{ url: string, links?: Array<{ url: string, lang: string }> }} item
 * @returns {{ url: string, links?: Array<{ url: string, lang: string }> }}
 */
function serializeWithAlternates(item) {
	let pathname;
	try {
		pathname = new URL(item.url).pathname;
	} catch {
		return item;
	}
	const pair = PAGE_PAIRS.find(([es, en]) => pathname === es || pathname === en);
	if (!pair) return item;
	const [esPath, enPath] = pair;
	const esUrl = new URL(esPath, site).href;
	const enUrl = new URL(enPath, site).href;
	return {
		...item,
		links: [
			{ url: esUrl, lang: 'es-ES' },
			{ url: enUrl, lang: 'en-US' },
			{ url: esUrl, lang: 'x-default' },
		],
	};
}

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
	site,
	trailingSlash: 'always',
	integrations: [
		preact(),
		sitemap({
			i18n: {
				defaultLocale: 'es',
				locales: {
					es: 'es-ES',
					en: 'en-US',
				},
			},
			serialize: serializeWithAlternates,
		}),
	],
	vite: {
		plugins: [tailwindcss()],
	},
});
