export const LOCALES = ['es', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'es';

export const TOOL_IDS = ['mic', 'speakers', 'camera', 'voice', 'video'] as const;
export type ToolId = (typeof TOOL_IDS)[number];

export type OgKey = 'home' | 'privacy' | ToolId;

export const SITE = {
	name: 'MicCamTest',
	fallbackUrl: 'https://miccamtest.example',
	manifest: '/manifest.webmanifest',
	twitterHandle: '',
	GithubRepo: 'https://github.com/diegoperea20/MicCamTest',
	author: {
		name: 'Diego Ivan Perea Montealegre',
		url: 'https://github.com/diegoperea20',
	},
} as const;

export const LOCALE_META: Record<
	Locale,
	{
		htmlLang: string;
		hreflang: string;
		ogLocale: string;
		alternateOgLocale: string;
		switchLabel: string;
		switchShort: string;
	}
> = {
	es: {
		htmlLang: 'es',
		hreflang: 'es-ES',
		ogLocale: 'es_ES',
		alternateOgLocale: 'en_US',
		switchLabel: 'Cambiar a inglés',
		switchShort: 'EN',
	},
	en: {
		htmlLang: 'en',
		hreflang: 'en-US',
		ogLocale: 'en_US',
		alternateOgLocale: 'es_ES',
		switchLabel: 'Switch to Spanish',
		switchShort: 'ES',
	},
};

export function otherLocale(locale: Locale): Locale {
	return locale === 'es' ? 'en' : 'es';
}

export function homePath(locale: Locale): string {
	return locale === 'es' ? '/' : '/en/';
}

export function privacyPath(locale: Locale): string {
	return locale === 'es' ? '/privacidad/' : '/en/privacy/';
}

export function ogImagePath(locale: Locale, key: OgKey): string {
	return `/og/${locale}/${key}.png`;
}

export function absoluteUrl(site: URL | string, path: string): string {
	return new URL(path, site).href;
}

export function normalizeSite(site: URL | undefined): URL {
	return site ?? new URL(SITE.fallbackUrl);
}
