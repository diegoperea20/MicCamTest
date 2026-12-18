import { describe, expect, it } from 'vitest';
import { getHomeContent, getPrivacyContent, getToolContent } from '../content';
import { LOCALES, TOOL_IDS } from '../data/site';
import { buildHomeJsonLd, buildPrivacyJsonLd, buildToolJsonLd } from './seo';

const site = new URL('https://example.test');

function graphOf(schema: Record<string, unknown>): Array<Record<string, unknown>> {
	return schema['@graph'] as Array<Record<string, unknown>>;
}

function typesOf(schema: Record<string, unknown>): string[] {
	return graphOf(schema).map((node) => String(node['@type']));
}

describe('structured data builders', () => {
	it('builds the home graph with WebSite, WebPage, ItemList and FAQPage', () => {
		const content = getHomeContent('es');
		const schema = buildHomeJsonLd(site, 'es', content);
		const types = typesOf(schema);

		expect(schema['@context']).toBe('https://schema.org');
		expect(types).toContain('WebSite');
		expect(types).toContain('WebPage');
		expect(types).toContain('ItemList');
		expect(types).toContain('FAQPage');

		const list = graphOf(schema).find((node) => node['@type'] === 'ItemList');
		expect(list?.numberOfItems).toBe(5);
		expect(list?.itemListElement).toHaveLength(5);

		const faq = graphOf(schema).find((node) => node['@type'] === 'FAQPage');
		expect(faq?.mainEntity).toHaveLength(content.faqs.items.length);
	});

	it('builds a WebApplication graph for every tool and locale', () => {
		for (const locale of LOCALES) {
			for (const toolId of TOOL_IDS) {
				const content = getToolContent(locale, toolId);
				const schema = buildToolJsonLd(site, locale, toolId, content);
				const types = typesOf(schema);
				expect(types).toContain('WebApplication');
				expect(types).toContain('WebPage');
				expect(types).toContain('BreadcrumbList');
				expect(types).toContain('FAQPage');

				const app = graphOf(schema).find((node) => node['@type'] === 'WebApplication');
				expect(app?.url).toContain(locale === 'es' ? '/' : '/en/');
				expect(app?.offers).toEqual({ '@type': 'Offer', price: '0', priceCurrency: 'EUR' });
				expect(app?.aggregateRating).toBeUndefined();
				expect(app?.featureList).toEqual(content.card.tags);

				const faq = graphOf(schema).find((node) => node['@type'] === 'FAQPage');
				expect((faq?.mainEntity as unknown[]).length).toBe(content.faqs.items.length);
			}
		}
	});

	it('never invents ratings in any graph', () => {
		const schemas = [
			buildHomeJsonLd(site, 'en', getHomeContent('en')),
			buildPrivacyJsonLd(site, 'en'),
			...TOOL_IDS.flatMap((toolId) =>
				LOCALES.map((locale) => buildToolJsonLd(site, locale, toolId, getToolContent(locale, toolId))),
			),
		];
		for (const schema of schemas) {
			expect(JSON.stringify(schema)).not.toMatch(/aggregateRating|reviewRating|ratingValue/);
		}
	});

	it('uses text from the visible FAQ items in the FAQPage', () => {
		const content = getToolContent('en', 'mic');
		const schema = buildToolJsonLd(site, 'en', 'mic', content);
		const faq = graphOf(schema).find((node) => node['@type'] === 'FAQPage');
		const questions = (faq?.mainEntity as Array<Record<string, unknown>>).map((item) => item.name);
		expect(questions).toEqual(content.faqs.items.map((item) => item.question));
	});

	it('builds a breadcrumb graph for the privacy page', () => {
		const schema = buildPrivacyJsonLd(site, 'es');
		const types = typesOf(schema);
		expect(types).toContain('WebPage');
		expect(types).toContain('BreadcrumbList');
		expect(getPrivacyContent('es').sections.length).toBeGreaterThan(3);
	});
});
