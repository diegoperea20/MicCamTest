import type { Locale } from '../data/site';

const es = {
	skipToContent: 'Saltar al contenido',
	nav: {
		home: 'Inicio',
		navAria: 'Navegación principal',
		mobileAria: 'Navegación móvil',
		menu: 'Abrir menú',
		tools: {
			mic: 'Micrófono',
			speakers: 'Altavoces',
			camera: 'Cámara',
			voice: 'Grabar voz',
			video: 'Grabar video',
		},
		privacy: 'Privacidad',
	},
	header: {
		homeAria: 'MicCamTest, ir al inicio',
		languageAria: 'Cambiar idioma',
	},
	footer: {
		tagline:
			'Pruebas de micrófono, cámara, sonido y grabación que funcionan enteramente en tu navegador.',
		privacyNote: 'Sin cuentas, sin cookies y sin subidas. Tus grabaciones se quedan en tu dispositivo.',
		toolsTitle: 'Herramientas',
		resourcesTitle: 'Recursos',
		home: 'Inicio',
		privacy: 'Política de privacidad',
		sitemap: 'Mapa del sitio',
		rights: 'Todos los derechos reservados.',
		createdBy: 'Created by',
		githubAria:
			'Ver el proyecto de código abierto de Diego Ivan Perea Montealegre en GitHub (se abre en una pestaña nueva)',
		localBadge: '100 % local',
	},
	common: {
		free: 'Gratis y sin registro',
		local: '100 % local',
		noUpload: 'Sin subidas',
		private: 'Privado',
		backHome: 'Volver al inicio',
		openTool: 'Abrir herramienta',
		viewAllTools: 'Ver todas las herramientas',
	},
	breadcrumb: {
		aria: 'Miga de pan',
		home: 'Inicio',
	},
	toolPage: {
		workspaceAria: 'Herramienta interactiva',
		helpLink: '¿Problemas? Ve a la solución de problemas',
		privacyLink: 'Cómo protegemos tus datos',
		guideAnchor: 'Guía de uso',
		faqAnchor: 'Preguntas frecuentes',
		toc: 'Contenido',
	},
	notFound: {
		seoTitle: 'Página no encontrada (404) | MicCamTest',
		seoDescription: 'La página que buscas no existe. Vuelve al inicio para usar las herramientas de MicCamTest.',
		eyebrow: 'Error 404',
		title: 'Esta página no existe',
		lead: 'Puede que el enlace haya cambiado o que la dirección esté mal escrita. Tus herramientas siguen disponibles en el inicio.',
		primary: 'Volver al inicio',
		secondary: 'Probar el micrófono',
	},
	schema: {
		websiteName: 'MicCamTest',
		websiteDescription:
			'Herramientas gratuitas para probar micrófono, cámara, auriculares y altavoces y grabar voz o video sin subir archivos.',
		browserRequirements:
			'Requiere un navegador moderno con HTTPS y permisos de cámara o micrófono. No requiere instalación ni registro.',
		operatingSystem: 'Navegador web moderno (Windows, macOS, Linux, Android, iOS)',
		homeAppDescription:
			'Laboratorio local de audio y video para probar micrófono, cámara, auriculares y altavoces, y grabar voz o video sin subir archivos.',
	},
};

type UiDictionary = typeof es;

const en: UiDictionary = {
	skipToContent: 'Skip to content',
	nav: {
		home: 'Home',
		navAria: 'Main navigation',
		mobileAria: 'Mobile navigation',
		menu: 'Open menu',
		tools: {
			mic: 'Microphone',
			speakers: 'Speakers',
			camera: 'Camera',
			voice: 'Record voice',
			video: 'Record video',
		},
		privacy: 'Privacy',
	},
	header: {
		homeAria: 'MicCamTest, go to home',
		languageAria: 'Change language',
	},
	footer: {
		tagline: 'Microphone, camera, sound and recording tests that run entirely in your browser.',
		privacyNote: 'No accounts, no cookies and no uploads. Your recordings stay on your device.',
		toolsTitle: 'Tools',
		resourcesTitle: 'Resources',
		home: 'Home',
		privacy: 'Privacy policy',
		sitemap: 'Sitemap',
		rights: 'All rights reserved.',
		createdBy: 'Created by',
		githubAria:
			'View the open-source project by Diego Ivan Perea Montealegre on GitHub (opens in a new tab)',
		localBadge: '100% local',
	},
	common: {
		free: 'Free, no signup',
		local: '100% local',
		noUpload: 'No uploads',
		private: 'Private',
		backHome: 'Back to home',
		openTool: 'Open tool',
		viewAllTools: 'See all tools',
	},
	breadcrumb: {
		aria: 'Breadcrumb',
		home: 'Home',
	},
	toolPage: {
		workspaceAria: 'Interactive tool',
		helpLink: 'Having trouble? Jump to troubleshooting',
		privacyLink: 'How we protect your data',
		guideAnchor: 'How to use it',
		faqAnchor: 'FAQ',
		toc: 'Contents',
	},
	notFound: {
		seoTitle: 'Page Not Found (404) | MicCamTest',
		seoDescription: 'The page you are looking for does not exist. Head back home to use the MicCamTest tools.',
		eyebrow: 'Error 404',
		title: 'This page does not exist',
		lead: 'The link may have changed or the address may be misspelled. All our tools are still available from the home page.',
		primary: 'Back to home',
		secondary: 'Test my microphone',
	},
	schema: {
		websiteName: 'MicCamTest',
		websiteDescription:
			'Free browser tools to test your microphone, camera, headphones and speakers, and record voice or video without uploading files.',
		browserRequirements:
			'Requires a modern browser with HTTPS and camera or microphone permissions. No install or signup needed.',
		operatingSystem: 'Modern web browser (Windows, macOS, Linux, Android, iOS)',
		homeAppDescription:
			'A local audio and video lab to test your microphone, camera, headphones and speakers, and record voice or video without uploading files.',
	},
};

export const UI: Record<Locale, UiDictionary> = { es, en };
