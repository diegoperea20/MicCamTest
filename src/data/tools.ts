import { TOOL_IDS, type Locale, type ToolId } from './site';

export interface ToolAccent {
	/** Classes for the icon container on cards and page badges */
	iconBox: string;
	/** Classes for small chips/tags */
	chip: string;
	/** Strong text color for accents */
	text: string;
	/** Solid bar/dot color */
	bar: string;
	/** CSS color used by inline graphics */
	hex: string;
}

export interface ToolDefinition {
	id: ToolId;
	order: string;
	slugs: Record<Locale, string>;
	icon: ToolId;
	applicationCategory: 'UtilitiesApplication' | 'MultimediaApplication';
	related: ToolId[];
	accent: ToolAccent;
}

export const TOOL_DEFINITIONS: Record<ToolId, ToolDefinition> = {
	mic: {
		id: 'mic',
		order: '01',
		slugs: { es: 'probar-microfono', en: 'mic-test' },
		icon: 'mic',
		applicationCategory: 'UtilitiesApplication',
		related: ['speakers', 'voice'],
		accent: {
			iconBox: 'bg-teal-500/10 text-teal-700 ring-1 ring-teal-500/20 dark:text-teal-300',
			chip: 'bg-teal-500/10 text-teal-800 dark:text-teal-300',
			text: 'text-teal-700 dark:text-teal-300',
			bar: 'bg-teal-500',
			hex: '#14b8a6',
		},
	},
	speakers: {
		id: 'speakers',
		order: '02',
		slugs: { es: 'probar-auriculares', en: 'speaker-test' },
		icon: 'speakers',
		applicationCategory: 'UtilitiesApplication',
		related: ['mic', 'voice'],
		accent: {
			iconBox: 'bg-amber-500/10 text-amber-700 ring-1 ring-amber-500/25 dark:text-amber-300',
			chip: 'bg-amber-500/10 text-amber-800 dark:text-amber-300',
			text: 'text-amber-700 dark:text-amber-300',
			bar: 'bg-amber-500',
			hex: '#f59e0b',
		},
	},
	camera: {
		id: 'camera',
		order: '03',
		slugs: { es: 'probar-camara', en: 'camera-test' },
		icon: 'camera',
		applicationCategory: 'MultimediaApplication',
		related: ['video', 'mic'],
		accent: {
			iconBox: 'bg-sky-500/10 text-sky-700 ring-1 ring-sky-500/20 dark:text-sky-300',
			chip: 'bg-sky-500/10 text-sky-800 dark:text-sky-300',
			text: 'text-sky-700 dark:text-sky-300',
			bar: 'bg-sky-500',
			hex: '#0ea5e9',
		},
	},
	voice: {
		id: 'voice',
		order: '04',
		slugs: { es: 'grabar-voz', en: 'voice-recorder' },
		icon: 'voice',
		applicationCategory: 'MultimediaApplication',
		related: ['mic', 'video'],
		accent: {
			iconBox: 'bg-rose-500/10 text-rose-700 ring-1 ring-rose-500/20 dark:text-rose-300',
			chip: 'bg-rose-500/10 text-rose-800 dark:text-rose-300',
			text: 'text-rose-700 dark:text-rose-300',
			bar: 'bg-rose-500',
			hex: '#f43f5e',
		},
	},
	video: {
		id: 'video',
		order: '05',
		slugs: { es: 'grabar-video', en: 'video-recorder' },
		icon: 'video',
		applicationCategory: 'MultimediaApplication',
		related: ['camera', 'voice'],
		accent: {
			iconBox: 'bg-violet-500/10 text-violet-700 ring-1 ring-violet-500/20 dark:text-violet-300',
			chip: 'bg-violet-500/10 text-violet-800 dark:text-violet-300',
			text: 'text-violet-700 dark:text-violet-300',
			bar: 'bg-violet-500',
			hex: '#8b5cf6',
		},
	},
};

export function toolPath(locale: Locale, id: ToolId): string {
	const slug = TOOL_DEFINITIONS[id].slugs[locale];
	return locale === 'es' ? `/${slug}/` : `/en/${slug}/`;
}

export function toolAlternates(id: ToolId): Record<Locale, string> {
	return {
		es: toolPath('es', id),
		en: toolPath('en', id),
	};
}

export function relatedTools(id: ToolId): ToolDefinition[] {
	return TOOL_DEFINITIONS[id].related.map((relatedId) => TOOL_DEFINITIONS[relatedId]);
}

export function orderedTools(): ToolDefinition[] {
	return TOOL_IDS.map((id) => TOOL_DEFINITIONS[id]);
}
