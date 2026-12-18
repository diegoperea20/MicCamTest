import type { ComponentChildren } from 'preact';
import type { Locale } from '../../data/site';
import { getErrorCopy, type MediaErrorCode } from '../../i18n/errors';
import { TOOLS_UI } from '../../i18n/tools';
import type { CapabilityReport } from '../../lib/media/capabilities';
import { deviceOptionLabel } from '../../lib/media/devices';
import { dbToPercent, METER_FLOOR_DB } from '../../lib/media/meter';
import { Icon } from '../Icon';

export function capabilityErrorCode(
	caps: CapabilityReport,
	kind: 'capture' | 'record' = 'capture',
): MediaErrorCode | null {
	if (!caps.secureContext) return 'insecure-context';
	if (!caps.mediaDevices || !caps.getUserMedia) return 'unsupported';
	if (kind === 'record' && !caps.mediaRecorder) return 'recorder-unsupported';
	return null;
}

interface ErrorAlertProps {
	code: MediaErrorCode | null | undefined;
	locale: Locale;
}

export function ErrorAlert({ code, locale }: ErrorAlertProps) {
	if (!code) return null;
	const copy = getErrorCopy(locale, code);
	const common = TOOLS_UI[locale].common;
	return (
		<div class="tool-error" role="alert">
			<Icon name="alert-triangle" class="mt-0.5 h-5 w-5 shrink-0 text-danger" />
			<div class="min-w-0">
				<p class="font-bold">{copy.title}</p>
				<p class="mt-1 leading-relaxed text-muted">{copy.message}</p>
				<a
					href="#solucion-problemas"
					class="mt-2 inline-flex items-center gap-1.5 rounded-md text-xs font-semibold text-brand underline decoration-brand-border underline-offset-4 hover:decoration-brand"
				>
					{common.helpLink}
					<Icon name="arrow-right" class="h-3.5 w-3.5" />
				</a>
			</div>
		</div>
	);
}

interface NoticeProps {
	variant?: 'info' | 'warn';
	title?: string;
	children: ComponentChildren;
}

export function Notice({ variant = 'info', title, children }: NoticeProps) {
	return (
		<div class={variant === 'warn' ? 'tool-notice-warn' : 'tool-notice'} role={variant === 'warn' ? 'status' : undefined}>
			<Icon
				name={variant === 'warn' ? 'alert-triangle' : 'info'}
				class={`mt-0.5 h-5 w-5 shrink-0 ${variant === 'warn' ? 'text-warn' : 'text-brand'}`}
			/>
			<div class="min-w-0">
				{title && <p class="font-bold text-ink">{title}</p>}
				<div class={title ? 'mt-1 leading-relaxed text-muted' : 'leading-relaxed text-muted'}>{children}</div>
			</div>
		</div>
	);
}

interface LoadingNoticeProps {
	locale: Locale;
}

export function LoadingNotice({ locale }: LoadingNoticeProps) {
	return (
		<div class="tool-notice" role="status">
			<span class="mt-0.5 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-brand-border border-t-brand" aria-hidden="true" />
			<p>{TOOLS_UI[locale].common.loading}</p>
		</div>
	);
}

interface DeviceSelectProps {
	id: string;
	label: string;
	value: string;
	onChange: (value: string) => void;
	devices: MediaDeviceInfo[];
	loaded: boolean;
	locale: Locale;
	defaultLabel: string;
	hint?: string;
	disabled?: boolean;
	emptyMessage?: string;
}

export function DeviceSelect({
	id,
	label,
	value,
	onChange,
	devices,
	loaded,
	locale,
	defaultLabel,
	hint,
	disabled = false,
	emptyMessage,
}: DeviceSelectProps) {
	return (
		<div>
			<label class="field-label" for={id}>
				{label}
			</label>
			<select
				id={id}
				class="select-field"
				value={value}
				disabled={disabled}
				aria-describedby={hint ? `${id}-hint` : undefined}
				onChange={(event) => onChange((event.currentTarget as HTMLSelectElement).value)}
			>
				<option value="">{defaultLabel}</option>
				{devices.map((device, index) => (
					<option key={device.deviceId || `${device.kind}-${index}`} value={device.deviceId}>
						{deviceOptionLabel(device, index, locale)}
					</option>
				))}
			</select>
			{hint && (
				<p id={`${id}-hint`} class="mt-1.5 text-xs leading-relaxed text-muted">
					{hint}
				</p>
			)}
			{loaded && devices.length === 0 && emptyMessage && <p class="mt-1.5 text-xs font-medium text-warn">{emptyMessage}</p>}
		</div>
	);
}

export function formatDb(value: number): string {
	if (!Number.isFinite(value) || value <= METER_FLOOR_DB + 0.05) return '−∞';
	return value.toFixed(1).replace('-', '−');
}

interface LevelMeterProps {
	db: number;
	peakDb: number;
	clipping: boolean;
	ariaLabel: string;
	labels: {
		level: string;
		peak: string;
		clipping: string;
		clippingOk: string;
	};
	children?: ComponentChildren;
}

/** Shared dBFS bar + peak readout. The numeric bar exposes role="meter". */
export function LevelMeter({ db, peakDb, clipping, ariaLabel, labels, children }: LevelMeterProps) {
	const percent = dbToPercent(db);
	const rounded = Math.round(db);
	return (
		<div class="panel-soft p-5 sm:p-6">
			<div class="flex flex-wrap items-end justify-between gap-4">
				<div>
					<p class="field-label">{labels.level}</p>
					<p class="font-mono text-4xl font-bold leading-none tracking-tight text-ink">
						{formatDb(db)} <span class="text-sm font-semibold text-muted">dBFS</span>
					</p>
				</div>
				<div class="text-right">
					<p class="field-label">{labels.peak}</p>
					<p class="font-mono text-lg font-bold leading-none text-ink">
						{formatDb(peakDb)} <span class="text-xs font-medium text-muted">dBFS</span>
					</p>
					<p
						class={`mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.68rem] font-bold ${
							clipping ? 'bg-red-500/15 text-red-700 dark:text-red-300' : 'bg-surface text-muted ring-1 ring-line'
						}`}
					>
						<span class={`h-1.5 w-1.5 rounded-full ${clipping ? 'bg-red-500' : 'bg-good'}`} aria-hidden="true" />
						{clipping ? labels.clipping : labels.clippingOk}
					</p>
				</div>
			</div>

			<div
				class="mt-6 h-4 w-full overflow-hidden rounded-full bg-[var(--meter-track)] ring-1 ring-inset ring-line/60"
				role="meter"
				aria-label={ariaLabel}
				aria-valuemin={-60}
				aria-valuemax={0}
				aria-valuenow={rounded}
				aria-valuetext={`${formatDb(db)} dBFS`}
			>
				<div
					class="h-full rounded-full bg-gradient-to-r from-emerald-500 via-lime-400 via-55% to-red-500 transition-[width] duration-75 ease-out"
					style={{ width: `${percent.toFixed(1)}%` }}
				/>
			</div>
			<div class="mt-2 flex justify-between font-mono text-[0.65rem] text-muted" aria-hidden="true">
				<span>−60</span>
				<span>−48</span>
				<span>−36</span>
				<span>−24</span>
				<span>−12</span>
				<span>0 dBFS</span>
			</div>

			{children && <div class="mt-5">{children}</div>}
		</div>
	);
}

interface StatusPillProps {
	active?: boolean;
	tone?: 'neutral' | 'good' | 'live' | 'warn';
	children: ComponentChildren;
}

export function StatusPill({ active = false, tone = 'neutral', children }: StatusPillProps) {
	const toneClass =
		tone === 'live'
			? 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300'
			: tone === 'good'
				? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
				: tone === 'warn'
					? 'border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300'
					: 'border-line bg-surface-2/70 text-muted';
	return (
		<span class={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${toneClass}`}>
			<span class={`h-2 w-2 rounded-full ${active ? 'rec-dot bg-current' : 'bg-current opacity-50'}`} aria-hidden="true" />
			{children}
		</span>
	);
}
