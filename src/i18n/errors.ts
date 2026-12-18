import type { Locale } from '../data/site';

export type MediaErrorCode =
	| 'insecure-context'
	| 'unsupported'
	| 'permission-denied'
	| 'no-device'
	| 'device-busy'
	| 'overconstrained'
	| 'aborted'
	| 'security'
	| 'recorder-unsupported'
	| 'recorder-failed'
	| 'playback-failed'
	| 'sink-not-allowed'
	| 'sink-not-found'
	| 'sink-failed'
	| 'no-audio-output'
	| 'unknown';

export interface MediaErrorCopy {
	title: string;
	message: string;
}

const es: Record<MediaErrorCode, MediaErrorCopy> = {
	'insecure-context': {
		title: 'Conexión no segura',
		message:
			'Esta herramienta necesita HTTPS para acceder al micrófono o a la cámara. Abre la página con https:// o desde localhost.',
	},
	unsupported: {
		title: 'Navegador sin soporte',
		message:
			'Tu navegador no expone las APIs de medios necesarias. Actualiza a una versión reciente de Chrome, Edge, Firefox o Safari.',
	},
	'permission-denied': {
		title: 'Permiso denegado',
		message:
			'No hemos podido acceder al dispositivo porque el navegador bloqueó el permiso. Actívalo en los ajustes del sitio y vuelve a intentarlo.',
	},
	'no-device': {
		title: 'No se encontró ningún dispositivo',
		message:
			'No hay ningún micrófono o cámara disponible con ese identificador. Conecta uno, elige otro en la lista o inténtalo con el dispositivo predeterminado.',
	},
	'device-busy': {
		title: 'El dispositivo está ocupado',
		message:
			'Otro programa o pestaña está usando la cámara o el micrófono. Ciérralo y vuelve a intentarlo.',
	},
	overconstrained: {
		title: 'El dispositivo no admite esa configuración',
		message:
			'No se pudo aplicar la configuración solicitada. Prueba con el dispositivo predeterminado o con otro navegador.',
	},
	aborted: {
		title: 'Operación interrumpida',
		message: 'El acceso al dispositivo se interrumpió antes de completarse. Vuelve a intentarlo.',
	},
	security: {
		title: 'Acceso bloqueado por seguridad',
		message:
			'El navegador ha bloqueado el acceso al dispositivo por motivos de seguridad. Comprueba que la página use HTTPS y vuelve a intentarlo.',
	},
	'recorder-unsupported': {
		title: 'Grabación no disponible',
		message:
			'Tu navegador no soporta MediaRecorder. Actualízalo o prueba en una versión reciente de Chrome, Edge, Firefox o Safari.',
	},
	'recorder-failed': {
		title: 'La grabación falló',
		message:
			'No se pudo crear el archivo de audio o video. Comprueba que el dispositivo siga conectado y vuelve a intentarlo.',
	},
	'playback-failed': {
		title: 'No se pudo reproducir el audio',
		message:
			'El navegador bloqueó la reproducción o no pudo iniciar el sonido. Pulsa de nuevo el botón de prueba.',
	},
	'sink-not-allowed': {
		title: 'Sin permiso para elegir la salida',
		message:
			'El navegador necesita que autorices una salida de audio. Pulsa «Elegir salida» y selecciona un dispositivo en la ventana que aparece.',
	},
	'sink-not-found': {
		title: 'La salida ya no está disponible',
		message:
			'El altavoz o auricular seleccionado se desconectó. Elige otro dispositivo o vuelve a la salida predeterminada.',
	},
	'sink-failed': {
		title: 'No se pudo cambiar la salida',
		message:
			'El navegador no pudo enviar el audio a ese dispositivo. Prueba con la salida predeterminada del sistema.',
	},
	'no-audio-output': {
		title: 'No hay salidas de audio disponibles',
		message: 'No se encontró ningún altavoz o auricular conectado. Conecta uno y vuelve a intentarlo.',
	},
	unknown: {
		title: 'Algo no ha ido bien',
		message:
			'Ocurrió un error inesperado al usar el dispositivo. Vuelve a intentarlo; si persiste, recarga la página.',
	},
};

type ErrorDictionary = Record<MediaErrorCode, MediaErrorCopy>;

const en: ErrorDictionary = {
	'insecure-context': {
		title: 'Insecure connection',
		message:
			'This tool needs HTTPS to access your microphone or camera. Open the page over https:// or from localhost.',
	},
	unsupported: {
		title: 'Browser not supported',
		message:
			'Your browser does not expose the required media APIs. Update to a recent version of Chrome, Edge, Firefox or Safari.',
	},
	'permission-denied': {
		title: 'Permission denied',
		message:
			'We could not access the device because the browser blocked permission. Enable it in the site settings and try again.',
	},
	'no-device': {
		title: 'No device found',
		message:
			'No microphone or camera is available for that device. Connect one, choose another from the list or try the default device.',
	},
	'device-busy': {
		title: 'The device is busy',
		message: 'Another app or tab is using your camera or microphone. Close it and try again.',
	},
	overconstrained: {
		title: 'The device does not support that setup',
		message: 'The requested settings could not be applied. Try the default device or another browser.',
	},
	aborted: {
		title: 'Operation interrupted',
		message: 'Device access was interrupted before it finished. Please try again.',
	},
	security: {
		title: 'Blocked for security',
		message:
			'The browser blocked device access for security reasons. Make sure the page is served over HTTPS and try again.',
	},
	'recorder-unsupported': {
		title: 'Recording unavailable',
		message:
			'Your browser does not support MediaRecorder. Update it or try a recent version of Chrome, Edge, Firefox or Safari.',
	},
	'recorder-failed': {
		title: 'Recording failed',
		message:
			'The audio or video file could not be created. Check that the device is still connected and try again.',
	},
	'playback-failed': {
		title: 'Audio could not play',
		message: 'The browser blocked playback or could not start the sound. Press the test button again.',
	},
	'sink-not-allowed': {
		title: 'No permission to choose the output',
		message:
			'The browser needs you to authorise an audio output. Press “Choose output” and select a device in the window that appears.',
	},
	'sink-not-found': {
		title: 'The output is no longer available',
		message:
			'The selected speaker or headphones disconnected. Choose another device or switch back to the default output.',
	},
	'sink-failed': {
		title: 'Could not switch the output',
		message: 'The browser could not send audio to that device. Try the system default output.',
	},
	'no-audio-output': {
		title: 'No audio outputs available',
		message: 'No connected speaker or headphones were found. Connect one and try again.',
	},
	unknown: {
		title: 'Something went wrong',
		message: 'An unexpected error occurred while using the device. Try again; if it persists, reload the page.',
	},
};

export const ERROR_COPY: Record<Locale, ErrorDictionary> = { es, en };

export function getErrorCopy(locale: Locale, code: MediaErrorCode): MediaErrorCopy {
	return ERROR_COPY[locale][code];
}
