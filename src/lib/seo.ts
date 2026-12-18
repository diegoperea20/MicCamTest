import { getToolContent } from '../content';
import type { HomeContent, ToolContent, FaqItem } from '../content/types';
import {
	absoluteUrl,
	homePath,
	LOCALE_META,
	ogImagePath,
	privacyPath,
	type Locale,
	type ToolId,
} from '../data/site';
import { orderedTools, toolPath, TOOL_DEFINITIONS } from '../data/tools';

import { UI } from '../i18n/ui';

type JsonLdNode = Record<string, unknown>;

function organizationNode(site: URL): JsonLdNode {
	const homeUrl = absoluteUrl(site, homePath('es'));
	return {
		'@type': 'Organization',
		'@id': `${homeUrl}#organization`,
		name: 'MicCamTest',
		url: homeUrl,
		logo: {
			'@type': 'ImageObject',
			url: absoluteUrl(site, '/icons/icon-512.png'),
			width: 512,
			height: 512,
		},
	};
}

function websiteNode(site: URL, locale: Locale, description: string): JsonLdNode {
	const homeUrl = absoluteUrl(site, homePath(locale));
	return {
		'@type': 'WebSite',
		'@id': `${homeUrl}#website`,
		name: UI[locale].schema.websiteName,
		url: homeUrl,
		description,
		inLanguage: LOCALE_META[locale].htmlLang,
		publisher: { '@id': `${absoluteUrl(site, homePath('es'))}#organization` },
	};
}

function breadcrumbNode(
	pageUrl: string,
	items: Array<{ name: string; url: string }>,
): JsonLdNode {
	return {
		'@type': 'BreadcrumbList',
		'@id': `${pageUrl}#breadcrumb`,
		itemListElement: items.map((item, index) => ({
			'@type': 'ListItem',
			position: index + 1,
			name: item.name,
			item: item.url,
		})),
	};
}

export function faqNode(pageUrl: string, items: FaqItem[]): JsonLdNode {
	return {
		'@type': 'FAQPage',
		'@id': `${pageUrl}#faq`,
		mainEntity: items.map((item) => ({
			'@type': 'Question',
			name: item.question,
			acceptedAnswer: {
				'@type': 'Answer',
				text: item.answer,
			},
		})),
	};
}

export function buildHomeJsonLd(site: URL, locale: Locale, content: HomeContent): JsonLdNode {
	const homeUrl = absoluteUrl(site, homePath(locale));
	const ui = UI[locale];
	const tools = orderedTools();

	return {
		'@context': 'https://schema.org',
		'@graph': [
			organizationNode(site),
			websiteNode(site, locale, ui.schema.websiteDescription),
			{
				'@type': 'WebPage',
				'@id': `${homeUrl}#webpage`,
				url: homeUrl,
				name: content.seo.title,
				description: content.seo.description,
				inLanguage: LOCALE_META[locale].htmlLang,
				isPartOf: { '@id': `${homeUrl}#website` },
				about: { '@id': `${homeUrl}#tools` },
				primaryImageOfPage: {
					'@type': 'ImageObject',
					url: absoluteUrl(site, ogImagePath(locale, 'home')),
				},
			},
			{
				'@type': 'ItemList',
				'@id': `${homeUrl}#tools`,
				name: content.toolsSection.title,
				numberOfItems: tools.length,
				itemListElement: tools.map((tool, index) => {
					const url = absoluteUrl(site, toolPath(locale, tool.id));
					return {
						'@type': 'ListItem',
						position: index + 1,
						url,
						name: getToolContent(locale, tool.id).card.name,
					};
				}),
			},
			faqNode(homeUrl, content.faqs.items),
		],
	};
}

export function buildToolJsonLd(
	site: URL,
	locale: Locale,
	toolId: ToolId,
	content: ToolContent,
): JsonLdNode {
	const pageUrl = absoluteUrl(site, toolPath(locale, toolId));
	const homeUrl = absoluteUrl(site, homePath(locale));
	const ui = UI[locale];
	const definition = TOOL_DEFINITIONS[toolId];

	return {
		'@context': 'https://schema.org',
		'@graph': [
			organizationNode(site),
			websiteNode(site, locale, ui.schema.websiteDescription),
			{
				'@type': 'WebPage',
				'@id': `${pageUrl}#webpage`,
				url: pageUrl,
				name: content.seo.title,
				description: content.seo.description,
				inLanguage: LOCALE_META[locale].htmlLang,
				isPartOf: { '@id': `${homeUrl}#website` },
				about: { '@id': `${pageUrl}#app` },
				breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
				primaryImageOfPage: {
					'@type': 'ImageObject',
					url: absoluteUrl(site, ogImagePath(locale, toolId)),
				},
			},
			{
				'@type': 'WebApplication',
				'@id': `${pageUrl}#app`,
				name: content.card.name,
				description: content.seo.description,
				url: pageUrl,
				applicationCategory: definition.applicationCategory,
				operatingSystem: ui.schema.operatingSystem,
				browserRequirements: ui.schema.browserRequirements,
				inLanguage: LOCALE_META[locale].htmlLang,
				isPartOf: { '@id': `${homeUrl}#website` },
				featureList: content.card.tags,
				offers: {
					'@type': 'Offer',
					price: '0',
					priceCurrency: 'EUR',
				},
				publisher: { '@id': `${absoluteUrl(site, homePath('es'))}#organization` },
			},
			breadcrumbNode(pageUrl, [
				{ name: ui.breadcrumb.home, url: homeUrl },
				{ name: content.card.name, url: pageUrl },
			]),
			faqNode(pageUrl, content.faqs.items),
		],
	};
}

export function buildPrivacyJsonLd(site: URL, locale: Locale): JsonLdNode {
	const pageUrl = absoluteUrl(site, privacyPath(locale));
	const homeUrl = absoluteUrl(site, homePath(locale));
	const ui = UI[locale];
	const privacy = PRIVACY_NAMES[locale];

	return {
		'@context': 'https://schema.org',
		'@graph': [
			organizationNode(site),
			websiteNode(site, locale, ui.schema.websiteDescription),
			{
				'@type': 'WebPage',
				'@id': `${pageUrl}#webpage`,
				url: pageUrl,
				name: privacy.title,
				description: privacy.description,
				inLanguage: LOCALE_META[locale].htmlLang,
				isPartOf: { '@id': `${homeUrl}#website` },
				breadcrumb: { '@id': `${pageUrl}#breadcrumb` },
			},
			breadcrumbNode(pageUrl, [
				{ name: ui.breadcrumb.home, url: homeUrl },
				{ name: privacy.name, url: pageUrl },
			]),
		],
	};
}

const PRIVACY_NAMES: Record<Locale, { name: string; title: string; description: string }> = {
	es: {
		name: 'Política de privacidad',
		title: 'Política de privacidad — Nada sale de tu dispositivo | MicCamTest',
		description:
			'MicCamTest funciona 100 % en tu navegador: no sube grabaciones, no usa cookies ni analítica y no guarda tu voz, imagen o sonido en servidores.',
	},
	en: {
		name: 'Privacy Policy',
		title: 'Privacy Policy — Nothing Leaves Your Device | MicCamTest',
		description:
			'MicCamTest runs 100% in your browser: no uploads, no cookies or analytics, and no voice, image or sound stored on any server.',
	},
};
