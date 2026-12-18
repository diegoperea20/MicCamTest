import type { ToolId } from '../data/site';

export interface SeoCopy {
	title: string;
	description: string;
	ogAlt: string;
}

export interface FaqItem {
	question: string;
	answer: string;
}

export interface GuideStep {
	title: string;
	body: string;
}

export interface InfoItem {
	title: string;
	body: string;
}

export type ResultTone = 'good' | 'info' | 'warn' | 'bad';

export interface ResultItem extends InfoItem {
	tone: ResultTone;
}

export interface ToolContent {
	seo: SeoCopy;
	card: {
		name: string;
		summary: string;
		tags: string[];
		ctaLabel: string;
	};
	hero: {
		eyebrow: string;
		title: string;
		lead: string;
	};
	guide: {
		eyebrow: string;
		title: string;
		lead: string;
		steps: GuideStep[];
	};
	results: {
		eyebrow: string;
		title: string;
		lead: string;
		items: ResultItem[];
	};
	troubleshooting: {
		eyebrow: string;
		title: string;
		lead: string;
		items: InfoItem[];
	};
	privacy: {
		title: string;
		body: string;
	};
	faqs: {
		eyebrow: string;
		title: string;
		items: FaqItem[];
	};
	related: {
		eyebrow: string;
		title: string;
	};
}

export type SupportLevel = 'yes' | 'partial' | 'no';

export interface HomeContent {
	seo: SeoCopy;
	hero: {
		eyebrow: string;
		title: string;
		lead: string;
		primaryCta: string;
		primaryTool: ToolId;
		secondaryCta: string;
		trust: string[];
		visual: {
			windowTitle: string;
			liveLabel: string;
			micLabel: string;
			micValue: string;
			micUnit: string;
			cameraLabel: string;
			cameraValue: string;
			outputLabel: string;
			outputValue: string;
			recordingLabel: string;
			recordingTime: string;
			footer: string;
		};
	};
	toolsSection: {
		eyebrow: string;
		title: string;
		lead: string;
	};
	steps: {
		eyebrow: string;
		title: string;
		lead: string;
		items: InfoItem[];
	};
	support: {
		eyebrow: string;
		title: string;
		lead: string;
		columns: [string, string, string];
		rowLabels: {
			getUserMedia: string;
			speakerSelect: string;
			mediaRecorder: string;
		};
		rows: {
			getUserMedia: [SupportLevel, SupportLevel, SupportLevel];
			speakerSelect: [SupportLevel, SupportLevel, SupportLevel];
			mediaRecorder: [SupportLevel, SupportLevel, SupportLevel];
		};
		levels: Record<SupportLevel, string>;
		notes: string[];
	};
	privacy: {
		eyebrow: string;
		title: string;
		lead: string;
		points: InfoItem[];
		ctaLabel: string;
	};
	faqs: {
		eyebrow: string;
		title: string;
		items: FaqItem[];
	};
	finalCta: {
		eyebrow: string;
		title: string;
		lead: string;
		primaryLabel: string;
		primaryTool: ToolId;
		secondaryLabel: string;
	};
}

export interface PrivacyContent {
	seo: SeoCopy;
	hero: {
		eyebrow: string;
		title: string;
		lead: string;
	};
	sections: Array<{
		title: string;
		paragraphs: string[];
		bullets?: string[];
	}>;
	backLabel: string;
}

export interface SiteContent {
	home: HomeContent;
	privacy: PrivacyContent;
	tools: Record<ToolId, ToolContent>;
}
