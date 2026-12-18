import type { JSX } from 'preact';

export type IconName =
	| 'mic'
	| 'speakers'
	| 'camera'
	| 'voice'
	| 'video'
	| 'shield'
	| 'shield-check'
	| 'check'
	| 'arrow-right'
	| 'lock'
	| 'info'
	| 'alert-triangle'
	| 'alert-circle'
	| 'refresh'
	| 'pause'
	| 'play'
	| 'stop'
	| 'download'
	| 'volume'
	| 'flip'
	| 'chevron-down'
	| 'x'
	| 'wave'
	| 'clock'
	| 'sparkles'
	| 'github';

interface IconProps {
	name: IconName;
	class?: string;
	title?: string;
}

const PATHS: Record<IconName, JSX.Element> = {
	mic: (
		<>
			<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
			<path d="M19 10v2a7 7 0 0 1-14 0v-2" />
			<path d="M12 19v3" />
			<path d="M8 22h8" />
		</>
	),
	speakers: (
		<>
			<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3" />
		</>
	),
	camera: (
		<>
			<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
			<circle cx="12" cy="13" r="3" />
		</>
	),
	voice: (
		<>
			<path d="M2 10v4" />
			<path d="M6 6v12" />
			<path d="M10 3v18" />
			<path d="M14 8v8" />
			<path d="M18 5v14" />
			<path d="M22 10v4" />
		</>
	),
	video: (
		<>
			<path d="m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" />
			<rect x="2" y="6" width="14" height="12" rx="2" />
		</>
	),
	shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />,
	'shield-check': (
		<>
			<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
			<path d="m9 12 2 2 4-4" />
		</>
	),
	check: <path d="M20 6 9 17l-5-5" />,
	'arrow-right': (
		<>
			<path d="M5 12h14" />
			<path d="m12 5 7 7-7 7" />
		</>
	),
	lock: (
		<>
			<rect x="4" y="11" width="16" height="10" rx="2" />
			<path d="M8 11V7a4 4 0 0 1 8 0v4" />
		</>
	),
	info: (
		<>
			<circle cx="12" cy="12" r="10" />
			<path d="M12 16v-4" />
			<path d="M12 8h.01" />
		</>
	),
	'alert-triangle': (
		<>
			<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
			<path d="M12 9v4" />
			<path d="M12 17h.01" />
		</>
	),
	'alert-circle': (
		<>
			<circle cx="12" cy="12" r="10" />
			<path d="M12 8v4" />
			<path d="M12 16h.01" />
		</>
	),
	refresh: (
		<>
			<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
			<path d="M21 3v5h-5" />
			<path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
			<path d="M8 16H3v5" />
		</>
	),
	pause: (
		<>
			<rect x="6" y="4" width="4" height="16" rx="1" />
			<rect x="14" y="4" width="4" height="16" rx="1" />
		</>
	),
	play: <path d="m6 3 14 9-14 9V3Z" />,
	stop: <rect x="5" y="5" width="14" height="14" rx="2" />,
	download: (
		<>
			<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
			<path d="m7 10 5 5 5-5" />
			<path d="M12 15V3" />
		</>
	),
	volume: (
		<>
			<path d="M11 5 6 9H2v6h4l5 4V5Z" />
			<path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
			<path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
		</>
	),
	flip: (
		<>
			<path d="M8 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h3" />
			<path d="M16 3h3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-3" />
			<path d="M12 20v2" />
			<path d="M12 14v2" />
			<path d="M12 8v2" />
			<path d="M12 2v2" />
		</>
	),
	'chevron-down': <path d="m6 9 6 6 6-6" />,
	x: (
		<>
			<path d="M18 6 6 18" />
			<path d="m6 6 12 12" />
		</>
	),
	wave: (
		<>
			<path d="M2 12c2.5 0 2.5-6 5-6s2.5 12 5 12 2.5-6 5-6 2.5 2 5 2" />
		</>
	),
	clock: (
		<>
			<circle cx="12" cy="12" r="10" />
			<path d="M12 6v6l4 2" />
		</>
	),
	sparkles: (
		<>
			<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3Z" />
		</>
	),
	github: (
		<path
			fill="currentColor"
			stroke="none"
			d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12Z"
		/>
	),
};

export function Icon({ name, class: className = 'h-5 w-5', title }: IconProps) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			stroke-width="1.8"
			stroke-linecap="round"
			stroke-linejoin="round"
			class={className}
			role={title ? 'img' : undefined}
			aria-label={title}
			aria-hidden={title ? undefined : 'true'}
		>
			{PATHS[name]}
		</svg>
	);
}

interface LogoProps {
	class?: string;
}

/** Compact brand mark: rounded tile with an equalizer waveform. */
export function Logo({ class: className = 'h-9 w-9' }: LogoProps) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" class={className} aria-hidden="true">
			<rect width="36" height="36" rx="10" fill="var(--brand)" />
			<rect x="8" y="17" width="3.2" height="9" rx="1.6" fill="var(--on-brand)" />
			<rect x="13.4" y="11" width="3.2" height="15" rx="1.6" fill="var(--on-brand)" />
			<rect x="18.8" y="7" width="3.2" height="19" rx="1.6" fill="var(--on-brand)" />
			<rect x="24.2" y="13" width="3.2" height="13" rx="1.6" fill="var(--accent)" />
		</svg>
	);
}
