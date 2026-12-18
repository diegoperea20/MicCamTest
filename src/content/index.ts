import type { Locale, ToolId } from '../data/site';
import type { HomeContent, PrivacyContent, SiteContent, ToolContent } from './types';
import { es } from './es';
import { en } from './en';

export const CONTENT: Record<Locale, SiteContent> = { es, en };

export function getHomeContent(locale: Locale): HomeContent {
	return CONTENT[locale].home;
}

export function getPrivacyContent(locale: Locale): PrivacyContent {
	return CONTENT[locale].privacy;
}

export function getToolContent(locale: Locale, id: ToolId): ToolContent {
	return CONTENT[locale].tools[id];
}
