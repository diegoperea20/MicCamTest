import type { SiteContent } from './types';

export const es: SiteContent = {
	home: {
		seo: {
			title: 'MicCamTest — Prueba micrófono, cámara y sonido online',
			description:
				'Prueba tu micrófono, cámara, auriculares y altavoces, y graba voz o video gratis desde el navegador. Sin instalar apps y sin subir archivos.',
			ogAlt: 'MicCamTest: laboratorio local para probar micrófono, cámara, audio y grabar voz o video',
		},
		hero: {
			eyebrow: 'Laboratorio de audio y video en tu navegador',
			title: 'Prueba tu micrófono, cámara y sonido en segundos',
			lead: 'Comprueba que te oyen y te ven antes de una reunión, una clase o una grabación. Cinco herramientas gratuitas que funcionan dentro de tu navegador y que no suben nada a ningún servidor.',
			primaryCta: 'Probar el micrófono',
			primaryTool: 'mic',
			secondaryCta: 'Ver las cinco herramientas',
			trust: ['100 % local y privado', 'Sin registro ni instalación', 'Gratis y sin anuncios'],
			visual: {
				windowTitle: 'monitor-de-medios.local',
				liveLabel: 'EN DIRECTO',
				micLabel: 'Micrófono',
				micValue: 'Nivel de entrada',
				micUnit: 'dBFS',
				cameraLabel: 'Cámara',
				cameraValue: '1280 × 720 · 30 fps',
				outputLabel: 'Salida de audio',
				outputValue: 'Auriculares · canal izquierdo',
				recordingLabel: 'Grabación de voz',
				recordingTime: '00:07',
				footer: 'Procesado en tu navegador · 0 archivos subidos',
			},
		},
		toolsSection: {
			eyebrow: 'Cinco pruebas, cero fricción',
			title: 'Elige qué quieres comprobar',
			lead: 'Cada herramienta hace una sola cosa y la hace bien. Sin cuentas, sin esperas y sin archivos que salgan de tu dispositivo.',
		},
		steps: {
			eyebrow: 'Cómo funciona',
			title: 'Tres pasos y ya está',
			lead: 'No hay nada que instalar ni configurar. Solo tu navegador, tu permiso y el dispositivo que quieres probar.',
			items: [
				{
					title: 'Abre la herramienta',
					body: 'Entra en la prueba que necesites. La página no pide ningún permiso hasta que tú pulses el botón.',
				},
				{
					title: 'Concede el permiso',
					body: 'El navegador te preguntará si quieres compartir el micrófono o la cámara. Puedes revocarlo cuando quieras desde el icono de la barra de direcciones.',
				},
				{
					title: 'Prueba, graba y descarga',
					body: 'Habla, escucha o mira la vista previa. Si grabas, el archivo se genera en tu dispositivo y se descarga directamente.',
				},
			],
		},
		support: {
			eyebrow: 'Compatibilidad',
			title: '¿Funciona en tu navegador?',
			lead: 'Estas son las capacidades que usa la app. La disponibilidad exacta depende de la versión del navegador y del sistema operativo; la propia herramienta detecta qué puede hacer en tu caso.',
			columns: ['Chrome y Edge', 'Firefox', 'Safari'],
			rowLabels: {
				getUserMedia: 'Micrófono y cámara (getUserMedia)',
				speakerSelect: 'Elegir altavoz o auriculares de salida (setSinkId)',
				mediaRecorder: 'Grabar voz y video (MediaRecorder)',
			},
			rows: {
				getUserMedia: ['yes', 'yes', 'yes'],
				speakerSelect: ['yes', 'partial', 'no'],
				mediaRecorder: ['yes', 'yes', 'yes'],
			},
			levels: {
				yes: 'Compatible',
				partial: 'Parcial',
				no: 'No disponible',
			},
			notes: [
				'Chrome y Edge permiten elegir la salida de audio con permiso del usuario. Firefox admite selección de salida en versiones recientes, pero no ofrece el mismo selector y puede depender del sistema. Safari no implementa setSinkId: las pruebas de sonido se reproducen por la salida que tengas activa en el sistema.',
				'Formatos de grabación: Chrome, Edge y Firefox suelen usar WebM u Ogg; Safari graba en MP4 (AAC para voz y H.264 para video). La extensión del archivo se elige según el formato real.',
				'getUserMedia exige HTTPS (o localhost durante el desarrollo). Si abres la web por HTTP, el navegador bloqueará el acceso a micrófono y cámara.',
			],
		},
		privacy: {
			eyebrow: 'Privacidad por diseño',
			title: 'Lo que pasa en tu navegador se queda en tu navegador',
			lead: 'No hay servidor de medios, ni cuentas, ni almacenamiento en la nube. Las grabaciones existen solo en la memoria de esta pestaña hasta que las descargas.',
			points: [
				{
					title: 'Sin subidas',
					body: 'El audio y el video se capturan, procesan y codifican en tu dispositivo con las APIs del navegador. No hay ninguna petición que envíe tus archivos a internet.',
				},
				{
					title: 'Tú decides cuándo',
					body: 'No pedimos permisos al cargar la página. Cada herramienta solo accede al micrófono o a la cámara cuando pulsas su botón de inicio.',
				},
				{
					title: 'Sin rastros',
					body: 'No usamos cookies, analítica ni publicidad. Al salir o recargar la página, las grabaciones no descargadas se borran de la memoria.',
				},
			],
			ctaLabel: 'Leer la política de privacidad',
		},
		faqs: {
			eyebrow: 'Preguntas frecuentes',
			title: 'Dudas rápidas antes de empezar',
			items: [
				{
					question: '¿MicCamTest es gratis?',
					answer:
						'Sí. Las cinco herramientas son gratuitas y no requieren registro ni instalar aplicaciones.',
				},
				{
					question: '¿Se suben mi voz, mi imagen o mis grabaciones a algún servidor?',
					answer:
						'No. Todo el procesado ocurre en tu navegador mediante getUserMedia, Web Audio API y MediaRecorder. No hay backend de medios ni se envían archivos.',
				},
				{
					question: '¿Por qué la web pide HTTPS?',
					answer:
						'Los navegadores solo permiten acceder a la cámara y al micrófono en contextos seguros. HTTPS cifra la conexión y evita que otro equipo de la red pueda interceptar tu señal. En desarrollo, localhost también se considera seguro.',
				},
				{
					question: '¿Qué navegador necesito?',
					answer:
						'Funciona en versiones actuales de Chrome, Edge, Firefox y Safari. La elección de altavoz de salida solo está disponible en navegadores compatibles con setSinkId; en Safari se muestra un aviso con la alternativa.',
				},
				{
					question: '¿Puedo usar las herramientas en el móvil?',
					answer:
						'Sí. La interfaz se adapta a pantallas pequeñas y funciona con la cámara y el micrófono del teléfono. Para grabar video en iPhone o iPad se usa el formato MP4, que es el que mejor reproduce ese sistema.',
				},
				{
					question: '¿Las grabaciones se guardan si cierro la pestaña?',
					answer:
						'No. Las grabaciones viven en memoria y se descartan al salir. Descarga el archivo antes de cerrar o recargar la página.',
				},
			],
		},
		finalCta: {
			eyebrow: 'Empieza por lo básico',
			title: '¿Te oyen bien? Compruébalo en menos de un minuto',
			lead: 'Pulsa, permite el acceso al micrófono y habla con tu volumen habitual. Si el medidor se mueve, tu voz está llegando.',
			primaryLabel: 'Probar micrófono ahora',
			primaryTool: 'mic',
			secondaryLabel: 'Ver todas las herramientas',
		},
	},
	privacy: {
		seo: {
			title: 'Política de privacidad — Nada sale de tu dispositivo | MicCamTest',
			description:
				'MicCamTest funciona 100 % en tu navegador: no sube grabaciones, no usa cookies ni analítica y no guarda tu voz, imagen o sonido en servidores.',
			ogAlt: 'Privacidad en MicCamTest: nada sale de tu dispositivo',
		},
		hero: {
			eyebrow: 'Privacidad',
			title: 'Tu privacidad, por diseño',
			lead: 'MicCamTest no tiene servidor de medios. Esta página explica qué ocurre con tu cámara, tu micrófono y tus grabaciones, y por qué no tenemos nada tuyo que guardar.',
		},
		sections: [
			{
				title: 'Qué datos recopilamos',
				paragraphs: [
					'Ninguno. MicCamTest es una web estática: no hay cuentas, formularios de contacto, cookies propias, píxeles publicitarios ni herramientas de analítica. No creamos perfiles ni vendemos información.',
					'El alojamiento de la web puede registrar datos técnicos básicos, como la dirección IP o el agente de usuario, en sus registros de acceso, igual que cualquier sitio web. Ese registro lo gestiona el proveedor de hosting y no incluye el contenido de tus grabaciones, que nunca llega a nuestros servidores.',
				],
			},
			{
				title: 'Qué ocurre con tu micrófono y tu cámara',
				paragraphs: [
					'Cuando pulsas un botón de inicio, el navegador te pide permiso para usar el micrófono o la cámara. Ese permiso se concede entre tú y el navegador; la web solo recibe la señal mientras la herramienta está activa.',
					'Al detener una prueba o cerrar la página se liberan las pistas de audio y video y se apaga el procesado activo.',
				],
			},
			{
				title: 'Qué ocurre con tus grabaciones',
				paragraphs: [
					'Las grabaciones de voz y video se crean con MediaRecorder y se guardan como blobs en la memoria de la pestaña. Cuando pulsas Descargar, el navegador guarda el archivo directamente en tu dispositivo.',
					'No utilizamos localStorage, IndexedDB ni ninguna API de subida. Si recargas o cierras la pestaña antes de descargar, la grabación se pierde.',
				],
			},
			{
				title: 'Terceros y recursos externos',
				paragraphs: [
					'No cargamos fuentes, scripts, videos ni imágenes desde dominios de terceros. Todos los recursos de la interfaz se sirven desde este sitio.',
				],
			},
			{
				title: 'Permisos y cómo revocarlos',
				paragraphs: [
					'Puedes revisar o retirar el acceso a cámara y micrófono desde el icono de permisos de la barra de direcciones o desde los ajustes del sitio en tu navegador. También puedes borrar los permisos desde la configuración del sistema operativo.',
				],
			},
			{
				title: 'Cambios en esta política',
				paragraphs: [
					'Si en el futuro se añade alguna función que implique tratamiento de datos, se actualizará esta página y se indicará de forma clara antes de activarla. La versión actual no transmite datos personales fuera de tu dispositivo.',
				],
			},
		],
		backLabel: 'Volver al inicio',
	},
	tools: {
		mic: {
			seo: {
				title: 'Probar micrófono online — Test de sonido gratis | MicCamTest',
				description:
					'Comprueba si tu micrófono funciona con un medidor de nivel en tiempo real. Prueba gratis, sin instalar nada y sin enviar tu audio a ningún servidor.',
				ogAlt: 'MicCamTest: probar micrófono online con medidor de nivel en tiempo real',
			},
			card: {
				name: 'Probar micrófono online',
				summary:
					'Medidor de nivel en tiempo real para saber si tu voz llega y si el volumen es el adecuado.',
				tags: ['Tiempo real', 'dBFS', 'Sin instalación'],
				ctaLabel: 'Probar micrófono',
			},
			hero: {
				eyebrow: 'Herramienta 01 · Micrófono',
				title: 'Probar micrófono online',
				lead: 'Habla, mira cómo se mueve el medidor y descubre al instante si tu micrófono funciona y si el nivel es el correcto. La prueba se ejecuta íntegramente en tu navegador.',
			},
			guide: {
				eyebrow: 'Guía de uso',
				title: 'Cómo probar tu micrófono paso a paso',
				lead: 'En menos de un minuto tendrás una lectura clara de la señal de entrada.',
				steps: [
					{
						title: 'Pulsa «Activar micrófono»',
						body: 'Si es la primera vez, el navegador te pedirá permiso. Elige «Permitir» y espera a que aparezca la forma de onda.',
					},
					{
						title: 'Habla con tu volumen habitual',
						body: 'Colócate a un palmo del micrófono y habla como lo harías en una llamada. No hace falta gritar ni susurrar.',
					},
					{
						title: 'Mira el medidor y el pico',
						body: 'La barra muestra el nivel medio en dBFS y el pico retenido indica los momentos más fuertes. Si se enciende el aviso de saturación, estás demasiado cerca o tienes la ganancia muy alta.',
					},
					{
						title: 'Cambia de dispositivo si hace falta',
						body: 'Si tienes varios micrófonos, elige otro en el selector. La prueba se reinicia con el nuevo dispositivo y puedes comparar niveles.',
					},
					{
						title: 'Detén la prueba',
						body: 'Al terminar, pulsa «Detener». La herramienta libera el micrófono y deja de escuchar.',
					},
				],
			},
			results: {
				eyebrow: 'Cómo interpretar el resultado',
				title: 'Qué significa cada nivel',
				lead: 'Los valores son orientativos: dependen de la sensibilidad del micrófono y de lo fuerte que hables.',
				items: [
					{
						tone: 'good',
						title: 'Entre −18 y −6 dBFS',
						body: 'Zona habitual para voz. La señal es clara, con margen suficiente para evitar saturación en los picos.',
					},
					{
						tone: 'info',
						title: 'Por debajo de −36 dBFS',
						body: 'La señal es baja. Acércate al micrófono, habla un poco más alto o sube la ganancia de entrada en los ajustes del sistema.',
					},
					{
						tone: 'warn',
						title: 'Cerca de −3 dBFS',
						body: 'Estás bordeando el límite. Aún se oye bien, pero un golpe de voz o un ruido fuerte puede saturar y distorsionar.',
					},
					{
						tone: 'bad',
						title: '0 dBFS o aviso de saturación',
						body: 'La señal se está recortando. Baja el volumen de entrada o aléjate un poco del micrófono para evitar distorsión.',
					},
				],
			},
			troubleshooting: {
				eyebrow: 'Solución de problemas',
				title: 'El micrófono no funciona o no se oye bien',
				lead: 'La mayoría de los problemas se resuelven revisando permisos, el dispositivo seleccionado o el nivel de entrada del sistema.',
				items: [
					{
						title: 'El navegador no pide permiso o lo deniega',
						body: 'Si bloqueaste el permiso, el navegador no volverá a preguntar. Pulsa el icono de ajustes del sitio (el candado o los controles a la izquierda de la dirección), activa el micrófono y recarga. En Safari: Ajustes > Sitios web > Micrófono. En Firefox: icono del candado > Permisos > Usar micrófono.',
					},
					{
						title: 'No aparece mi micrófono en la lista',
						body: 'Concede primero el permiso: hasta entonces el navegador oculta los nombres. Si sigue sin aparecer, comprueba que esté conectado, que el sistema operativo lo reconozca y que no esté desactivado en los ajustes de sonido.',
					},
					{
						title: 'El medidor no se mueve',
						body: 'Revisa que el micrófono correcto esté seleccionado y que no esté silenciado físicamente. En portátiles, algunos teclados tienen una tecla de silencio. Si usas un micro USB o Bluetooth, prueba otro puerto o reconéctalo.',
					},
					{
						title: 'El nivel sube solo o se satura',
						body: 'Acercarse demasiado o una ganancia alta provocan saturación. Baja el volumen de entrada en los ajustes de sonido del sistema, desactiva mejoras como «Realce de voz» si no las necesitas y habla a una distancia de un palmo.',
					},
					{
						title: 'En una reunión se oye distinto que aquí',
						body: 'Las apps de llamadas suelen aplicar cancelación de eco, reducción de ruido y ganancia automática. Si aquí se oye bien y en la reunión no, revisa el dispositivo de entrada y el procesamiento de audio de esa aplicación.',
					},
				],
			},
			privacy: {
				title: 'Tu voz no se envía a ningún sitio',
				body: 'La prueba usa el micrófono solo para calcular el nivel en tu dispositivo. No grabamos ni transmitimos el audio, y al detener la prueba se libera el micrófono.',
			},
			faqs: {
				eyebrow: 'Preguntas frecuentes',
				title: 'Preguntas frecuentes sobre el test de micrófono',
				items: [
					{
						question: '¿Por qué no escucho mi voz por los altavoces?',
						answer:
							'Porque reproducir el micrófono en directo por los altavoces puede provocar acoples y no aporta nada para medir el nivel. Si quieres escuchar cómo suenas, usa la grabadora de voz: graba, detén y pulsa reproducir.',
					},
					{
						question: '¿Qué significan dBFS?',
						answer:
							'Es una escala de nivel digital relativa al máximo que puede representar el navegador. 0 dBFS es el techo absoluto; cualquier señal que intente superarlo se recorta. Los valores negativos indican cuánto queda por debajo de ese techo.',
					},
					{
						question: '¿La prueba sirve para micrófonos Bluetooth?',
						answer:
							'Sí, aunque los auriculares Bluetooth pueden tardar unos segundos en activar el modo de micrófono y suelen tener más latencia y menor calidad. Si el nivel es bajo, comprueba que el sistema lo esté usando como entrada.',
					},
					{
						question: '¿Se está grabando mi voz mientras se mueve el medidor?',
						answer:
							'No. Solo se analiza la señal en tiempo real con un AnalyserNode. No se crea ningún archivo ni se guarda el audio.',
					},
					{
						question: '¿Por qué necesito HTTPS?',
						answer:
							'Los navegadores solo conceden acceso al micrófono en contextos seguros. Si abres la web mediante HTTP, getUserMedia no está disponible. En localhost funciona sin certificado durante el desarrollo.',
					},
					{
						question: '¿Cómo sé si el problema es del micrófono o de la web?',
						answer:
							'Si el medidor se mueve, el micrófono funciona y el problema está en la otra aplicación o en sus permisos. Si no se mueve con otro micrófono y el permiso está concedido, revisa los ajustes de sonido del sistema.',
					},
				],
			},
			related: {
				eyebrow: 'Sigue probando',
				title: 'Herramientas relacionadas',
			},
		},
		speakers: {
			seo: {
				title: 'Probar auriculares y altavoces online | MicCamTest',
				description:
					'Comprueba tus auriculares o altavoces con tonos de prueba para el canal izquierdo, el derecho, ambos y barrido. Elige la salida de audio si tu navegador lo permite.',
				ogAlt:
					'MicCamTest: probar auriculares y altavoces online con tonos para izquierda, derecha y barrido',
			},
			card: {
				name: 'Probar auriculares y altavoces',
				summary:
					'Tonos guiados para confirmar que suenan los dos canales, si están invertidos y hasta dónde llegan los agudos.',
				tags: ['Estéreo', 'Izquierda / derecha', 'Barrido'],
				ctaLabel: 'Probar sonido',
			},
			hero: {
				eyebrow: 'Herramienta 02 · Audio',
				title: 'Probar auriculares y altavoces online',
				lead: 'Lanza tonos de prueba por el canal izquierdo, el derecho, ambos a la vez o un barrido de frecuencias. Sirve para verificar que ambos lados suenan, detectar canales invertidos y elegir la salida de audio cuando el navegador lo permite.',
			},
			guide: {
				eyebrow: 'Guía de uso',
				title: 'Cómo comprobar tus auriculares o altavoces',
				lead: 'Empieza con el volumen bajo y súbelo poco a poco para evitar sorpresas.',
				steps: [
					{
						title: 'Elige la salida de audio',
						body: 'Si tu navegador lo permite, pulsa «Elegir salida» y selecciona tus auriculares o altavoces. Si no aparece el selector, la prueba usará la salida activa del sistema.',
					},
					{
						title: 'Baja el volumen antes de empezar',
						body: 'Los tonos son constantes y pueden resultar molestos a volumen alto. Empieza con el control de volumen de la herramienta bajo.',
					},
					{
						title: 'Pulsa «Izquierdo» y «Derecho»',
						body: 'El tono debe sonar solo por el auricular o altavoz del lado indicado. Si suena por el lado contrario, los canales están invertidos o los cables están cruzados.',
					},
					{
						title: 'Prueba «Ambos» y «Barrido»',
						body: '«Ambos» confirma que los dos lados suenan a la vez. El barrido recorre de graves a agudos: si desaparece en frecuencias altas, puede ser normal por la edad o por las limitaciones del altavoz.',
					},
					{
						title: 'Sube el volumen poco a poco',
						body: 'Ajusta el volumen de la herramienta hasta un nivel cómodo. Si oyes vibraciones o distorsión, baja el volumen o revisa el ajuste de sonido del sistema.',
					},
				],
			},
			results: {
				eyebrow: 'Cómo interpretar el resultado',
				title: 'Qué comprueba cada tono',
				lead: 'Cada botón reproduce una señal pensada para verificar algo concreto.',
				items: [
					{
						tone: 'good',
						title: 'Izquierdo y derecho',
						body: 'Cada tono usa un solo canal. Debe sonar únicamente por el lado que indica el botón. Si se oye en ambos, la salida está mezclando a mono o el sistema tiene activado algún efecto.',
					},
					{
						tone: 'info',
						title: 'Ambos',
						body: 'El mismo tono suena por los dos canales. Sirve para confirmar que no hay ningún lado silenciado y comparar volumen entre izquierda y derecha.',
					},
					{
						tone: 'info',
						title: 'Barrido',
						body: 'Un tono que sube de unos 100 Hz a unos 8000 Hz en cuatro segundos. Si deja de oírse pronto pero el resto suena bien, suele ser una limitación normal de audición o del altavoz, no un fallo del dispositivo.',
					},
					{
						tone: 'warn',
						title: 'Solo suena un lado o suena distinto',
						body: 'Comprueba el conector, el equilibrio izquierda/derecha del sistema, el cable y si el modo mono está activado. En Bluetooth, vuelve a emparejar los auriculares y prueba otra vez.',
					},
				],
			},
			troubleshooting: {
				eyebrow: 'Solución de problemas',
				title: 'No se oye nada o la salida no es la esperada',
				lead: 'El selector de salida depende del navegador. Estos son los casos más habituales y cómo resolverlos.',
				items: [
					{
						title: 'No se oye ningún tono',
						body: 'Revisa el volumen del sistema y de la herramienta, que la pestaña no esté silenciada, que los auriculares estén conectados y que la salida activa sea la correcta. Prueba primero con «Ambos».',
					},
					{
						title: 'No aparece el selector de salida',
						body: 'Elegir la salida desde la web requiere setSinkId y, en Chromium, un permiso que se concede al pulsar «Elegir salida». Safari no implementa esta función. En ese caso, cambia el altavoz o los auriculares en los ajustes de sonido del sistema: los tonos se reproducirán por la salida activa.',
					},
					{
						title: 'El navegador no muestra el botón de elegir salida',
						body: 'El botón solo aparece si el navegador expone selectAudioOutput. Si usas Firefox, Safari o una versión antigua, la web solo puede reproducir por la salida predeterminada. Actualiza el navegador o cambia la salida desde el sistema operativo.',
					},
					{
						title: 'Se oye solo por un auricular',
						body: 'Prueba «Izquierdo» y «Derecho». Si uno de los dos no suena, el problema está en ese auricular, en el cable o en el conector. Prueba con otro par para confirmar. También revisa el equilibrio de canales en los ajustes de accesibilidad o sonido.',
					},
					{
						title: 'El sonido se corta con Bluetooth',
						body: 'Los auriculares Bluetooth pueden entrar en reposo o cambiar de perfil al iniciar el audio. Sube un poco el volumen, espera a que termine el barrido y, si sigue cortándose, reconecta el dispositivo.',
					},
				],
			},
			privacy: {
				title: 'Tonos generados en tu navegador',
				body: 'Las señales de prueba se crean como audio WAV en tu dispositivo. No se descargan archivos de sonido externos ni se envía información sobre tus dispositivos.',
			},
			faqs: {
				eyebrow: 'Preguntas frecuentes',
				title: 'Preguntas frecuentes sobre el test de sonido',
				items: [
					{
						question: '¿Cómo sé si mis auriculares tienen los canales invertidos?',
						answer:
							'Pulsa «Izquierdo». Si el sonido sale por el auricular derecho, los canales están invertidos. En auriculares con cable suele deberse al conector o al adaptador; en Bluetooth, prueba a restablecerlos.',
					},
					{
						question: '¿Por qué no puedo elegir la salida en Safari?',
						answer:
							'Safari no admite setSinkId, la API que permite enviar el audio de una página a un dispositivo concreto. La alternativa es seleccionar la salida en los ajustes de sonido de macOS, iOS o iPadOS antes de reproducir los tonos.',
					},
					{
						question: '¿Los tonos pueden dañar mis auriculares o mi oído?',
						answer:
							'A volumen moderado no. Los tonos son señales suaves con volumen limitado, pero la amplificación del sistema puede ser alta. Empieza siempre con el volumen bajo, sobre todo con auriculares.',
					},
					{
						question: '¿Por qué el barrido deja de oírse al final?',
						answer:
							'El barrido llega hasta unos 8000 Hz. La sensibilidad auditiva disminuye con la edad y muchos altavoces pequeños pierden respuesta en las frecuencias más altas. Si oyes el resto de tonos, no indica un fallo grave.',
					},
					{
						question: '¿Funciona con altavoces Bluetooth o barras de sonido?',
						answer:
							'Sí. Se reproducen por la salida activa del sistema. Si el dispositivo Bluetooth tiene un modo de bajo consumo o se desconecta, reconéctalo y vuelve a probar.',
					},
					{
						question: '¿Puedo probar el micrófono y los auriculares a la vez?',
						answer:
							'Sí, aunque son herramientas separadas. Primero comprueba la salida con los tonos y después abre el test de micrófono para verificar la entrada. Para escucharte, usa la grabadora de voz.',
					},
				],
			},
			related: {
				eyebrow: 'Sigue probando',
				title: 'Herramientas relacionadas',
			},
		},
		camera: {
			seo: {
				title: 'Probar cámara online — Ver si mi cámara funciona | MicCamTest',
				description:
					'Comprueba tu cámara web o la de tu móvil con una vista previa en directo. Mira la resolución real, cambia de cámara y haz una foto de prueba sin subir nada.',
				ogAlt: 'MicCamTest: probar cámara online con vista previa, resolución y captura de foto',
			},
			card: {
				name: 'Probar cámara online',
				summary:
					'Vista previa inmediata, resolución y fps reales, cambio entre cámaras y captura de foto en PNG.',
				tags: ['Vista previa', 'Resolución real', 'Captura PNG'],
				ctaLabel: 'Probar cámara',
			},
			hero: {
				eyebrow: 'Herramienta 03 · Cámara',
				title: 'Probar cámara online',
				lead: 'Activa tu cámara y comprueba en segundos si la imagen se ve nítida, si es la cámara correcta y a qué resolución está trabajando. También puedes cambiar entre cámara frontal y trasera, reflejar la vista previa y descargar una foto de prueba.',
			},
			guide: {
				eyebrow: 'Guía de uso',
				title: 'Cómo comprobar tu cámara paso a paso',
				lead: 'No hace falta instalar controladores ni programas adicionales: el navegador se encarga de todo.',
				steps: [
					{
						title: 'Pulsa «Activar cámara»',
						body: 'El navegador pedirá permiso para usar la cámara. Acepta para ver la vista previa. Esta herramienta no solicita micrófono.',
					},
					{
						title: 'Comprueba la imagen',
						body: 'Mira la vista previa: debe ser fluida y nítida. En la esquina inferior verás la resolución y los fotogramas por segundo que está entregando la cámara.',
					},
					{
						title: 'Cambia de cámara si tienes varias',
						body: 'Usa el selector o el botón «Cambiar cámara» para pasar a otra cámara conectada. En móviles y tablets suele alternar entre frontal y trasera.',
					},
					{
						title: 'Activa o desactiva el espejo',
						body: 'El espejo solo afecta a la vista previa y facilita colocarte frente a una cámara frontal. La foto que descargas no se guarda invertida.',
					},
					{
						title: 'Haz una foto de prueba',
						body: 'Pulsa «Tomar foto» para descargar un PNG con el fotograma actual. Si quieres grabar video con audio, usa la grabadora de video.',
					},
				],
			},
			results: {
				eyebrow: 'Cómo interpretar el resultado',
				title: 'Qué dicen la resolución y los fps',
				lead: 'Dos cámaras pueden anunciar la misma resolución y ofrecer una calidad muy distinta según la luz.',
				items: [
					{
						tone: 'good',
						title: 'Imagen nítida y movimiento fluido',
						body: 'Si los fps se acercan a 30 y la imagen no se entrecorta, la cámara funciona correctamente para videollamadas y grabaciones.',
					},
					{
						tone: 'info',
						title: 'Resolución de 1280 × 720 o superior',
						body: 'Es más que suficiente para reuniones y para la mayoría de grabaciones. La herramienta pide 720p como ideal y se adapta a lo que ofrezca tu cámara.',
					},
					{
						tone: 'warn',
						title: 'Menos de 15 fps o imagen congelada',
						body: 'Puede deberse a poca luz, a un puerto USB lento, a un adaptador o a que el equipo está saturado. Prueba otra entrada, mejora la iluminación y cierra otras apps que usen la cámara.',
					},
					{
						tone: 'bad',
						title: 'Pantalla negra o error al activar',
						body: 'Si el permiso está concedido y la cámara no arranca, probablemente otro programa la esté usando. Cierra videollamadas, OBS u otras pestañas con la cámara abierta y vuelve a intentarlo.',
					},
				],
			},
			troubleshooting: {
				eyebrow: 'Solución de problemas',
				title: 'La cámara no se activa o se ve mal',
				lead: 'Revisa primero el permiso y después si otro programa está ocupando la cámara.',
				items: [
					{
						title: 'Permiso denegado o bloqueado',
						body: 'Pulsa el icono de ajustes del sitio junto a la dirección, activa la cámara y recarga la página. En Safari: Ajustes > Sitios web > Cámara. En Firefox: icono del candado > Permisos > Usar cámara. Si el permiso está bloqueado a nivel de sistema, actívalo en los ajustes de privacidad del sistema operativo.',
					},
					{
						title: 'La cámara está en uso por otra aplicación',
						body: 'Solo una aplicación puede usar la cámara a la vez en la mayoría de sistemas. Cierra Zoom, Meet, Teams, OBS u otras pestañas que la estén usando y pulsa «Reintentar».',
					},
					{
						title: 'No aparece mi cámara en el selector',
						body: 'Concede el permiso primero; hasta entonces el navegador oculta los nombres. Comprueba también el cable, el puerto USB y que la cámara no esté desactivada en la configuración del sistema.',
					},
					{
						title: 'La imagen se ve negra, borrosa o pixelada',
						body: 'Retira la tapa física de la cámara y comprueba si hay una pestaña de privacidad cerrada. Mejora la iluminación frontal, limpia el objetivo y elige una resolución mayor si tu cámara lo permite. La falta de luz fuerza mucho ruido y reduce los fps.',
					},
					{
						title: 'La foto no se descarga',
						body: 'Algunos navegadores móviles bloquean descargas iniciadas desde una página con permisos activos o necesitan confirmación. Revisa la barra de descargas o los ajustes del navegador. También puedes probar la captura desde un navegador de escritorio.',
					},
				],
			},
			privacy: {
				title: 'Tu imagen no sale del navegador',
				body: 'La vista previa usa la cámara solo en tu dispositivo. La foto se genera con un canvas local y se descarga directamente; no se envía ninguna imagen ni fotograma a un servidor.',
			},
			faqs: {
				eyebrow: 'Preguntas frecuentes',
				title: 'Preguntas frecuentes sobre el test de cámara',
				items: [
					{
						question: '¿Se graba o se sube mi imagen?',
						answer:
							'No. La herramienta muestra la señal de la cámara en directo y solo crea un archivo PNG si tú pulsas «Tomar foto». Ese archivo se descarga en tu dispositivo y no pasa por ningún servidor.',
					},
					{
						question: '¿Por qué mi imagen se ve al revés?',
						answer:
							'La vista previa de la cámara frontal se muestra en modo espejo para que te resulte natural, como en un espejo. Es solo un efecto visual: la foto descargada y cualquier grabación no están invertidas.',
					},
					{
						question: '¿Cómo cambio entre cámara frontal y trasera?',
						answer:
							'Usa el selector de cámara o el botón «Cambiar cámara», que aparece cuando el navegador detecta más de una cámara. La disponibilidad depende del dispositivo y de si el navegador puede enumerar las cámaras tras conceder el permiso.',
					},
					{
						question: '¿Qué resolución necesito para una videollamada?',
						answer:
							'720p (1280 × 720) a 30 fps es más que suficiente para la mayoría de reuniones y clases. Una resolución mayor consume más ancho de banda y CPU; si la conexión es justa, elige una cámara o un modo más ligero.',
					},
					{
						question: '¿Funciona en el móvil?',
						answer:
							'Sí, en navegadores móviles actuales con HTTPS. La interfaz y la vista previa se adaptan a la pantalla, y el botón de cambiar cámara permite alternar entre la frontal y la trasera cuando el sistema lo permite.',
					},
					{
						question: '¿Por qué la cámara se apaga al cambiar de pestaña o minimizar?',
						answer:
							'Los navegadores y sistemas operativos pueden suspender la cámara cuando la página deja de estar visible para ahorrar batería y proteger tu privacidad. Vuelve a la pestaña y, si es necesario, pulsa «Reintentar».',
					},
				],
			},
			related: {
				eyebrow: 'Sigue probando',
				title: 'Herramientas relacionadas',
			},
		},
		voice: {
			seo: {
				title: 'Grabar voz online — Grabadora de audio gratis | MicCamTest',
				description:
					'Graba tu voz desde el navegador, escúchala antes de descargarla y pausa cuando quieras. Sin subidas, sin registro y sin instalar programas.',
				ogAlt: 'MicCamTest: grabar voz online con grabadora gratuita y descarga local',
			},
			card: {
				name: 'Grabar voz online',
				summary:
					'Graba, pausa, escucha y descarga tu voz en el formato nativo de tu navegador, sin subir el audio.',
				tags: ['Grabar y pausar', 'Vista previa', 'Descarga local'],
				ctaLabel: 'Grabar voz',
			},
			hero: {
				eyebrow: 'Herramienta 04 · Voz',
				title: 'Grabar voz online',
				lead: 'Pulsa grabar, habla con naturalidad y escucha el resultado antes de descargarlo. La grabación se crea en tu navegador y se guarda directamente en tu dispositivo.',
			},
			guide: {
				eyebrow: 'Guía de uso',
				title: 'Cómo grabar tu voz en cuatro pasos',
				lead: 'Puedes usar el micrófono del portátil, uno USB o los auriculares con micrófono.',
				steps: [
					{
						title: 'Comprueba el micrófono',
						body: 'Si quieres saber antes si tu voz llega bien, abre el test de micrófono. Aquí también puedes elegir el dispositivo en el selector antes de grabar.',
					},
					{
						title: 'Pulsa «Grabar» y permite el acceso',
						body: 'La primera vez el navegador te pedirá permiso. En cuanto lo concedas, la grabación empieza y verás el temporizador y el medidor en movimiento.',
					},
					{
						title: 'Pausa y reanuda si lo necesitas',
						body: 'Usa «Pausar» para detener momentáneamente la grabación sin crear archivos separados. «Reanudar» continúa en el mismo audio.',
					},
					{
						title: 'Detén, escucha y descarga',
						body: 'Pulsa «Detener». La herramienta libera el micrófono y te muestra un reproductor. Escucha la toma y, si te convence, pulsa «Descargar audio».',
					},
				],
			},
			results: {
				eyebrow: 'Cómo interpretar el resultado',
				title: 'Qué esperar de tu grabación',
				lead: 'La grabadora usa el formato nativo de tu navegador para evitar conversiones innecesarias.',
				items: [
					{
						tone: 'good',
						title: 'El medidor se mueve entre −18 y −6 dBFS',
						body: 'Tu voz tiene un nivel saludable. Si el aviso de saturación no aparece, la grabación debería oírse clara.',
					},
					{
						tone: 'info',
						title: 'La grabación se descarga como WebM, Ogg o MP4',
						body: 'No es un fallo: cada navegador graba en el formato que mejor soporta. Chrome y Firefox suelen usar WebM u Ogg; Safari usa MP4 con AAC. Todos se reproducen en navegadores modernos y en reproductores actuales.',
					},
					{
						tone: 'warn',
						title: 'La duración no coincide con lo que hablaste',
						body: 'Las pausas no suman tiempo al archivo. Si pausaste a mitad, el contador se detiene y la grabación final mantiene solo el audio activo.',
					},
					{
						tone: 'warn',
						title: 'El archivo ocupa mucho o la pestaña va lenta',
						body: 'Las grabaciones largas se guardan en memoria. Para entrevistas o clases extensas, graba en varias tomas y descarga cada una antes de continuar.',
					},
				],
			},
			troubleshooting: {
				eyebrow: 'Solución de problemas',
				title: 'La grabación no suena o no se descarga',
				lead: 'Comprueba primero el micrófono y el nivel; después, el formato y la descarga.',
				items: [
					{
						title: 'No se oye nada en la grabación',
						body: 'Comprueba que el micrófono correcto estaba seleccionado, que no estaba silenciado y que el medidor se movía durante la grabación. Si el medidor no se movía, revisa los permisos y el dispositivo de entrada.',
					},
					{
						title: 'El archivo no se reproduce en otro programa',
						body: 'Los archivos WebM u Ogg pueden no abrirse en editores antiguos. Si necesitas otro formato, reproduce la grabación y vuelve a capturarla con una herramienta que exporte MP3 o WAV, o usa un navegador que grabe en MP4. No cambiamos la extensión de forma artificial porque el archivo dejaría de ser válido.',
					},
					{
						title: 'La grabación se corta sola',
						body: 'Puede ocurrir si el micrófono se desconecta, si el navegador suspende la pestaña o si el sistema queda sin memoria. Mantén la pestaña visible durante la grabación y evita cambiar de dispositivo.',
					},
					{
						title: 'El botón de descarga no funciona en el móvil',
						body: 'Algunos navegadores móviles o visores integrados bloquean las descargas desde blobs. Abre la página en Chrome o Safari y revisa la carpeta de descargas o la app Archivos.',
					},
					{
						title: 'He pulsado Detener y no aparece el audio',
						body: 'El proceso de cierre puede tardar un instante mientras el navegador codifica el último bloque. Si el error persiste, vuelve a intentarlo y comprueba que el micrófono no se haya desconectado.',
					},
				],
			},
			privacy: {
				title: 'Tu grabación no se sube a ningún servidor',
				body: 'El audio se codifica con MediaRecorder en tu dispositivo y se guarda como un archivo temporal en la memoria de la pestaña. Solo se copia a tu carpeta de descargas cuando tú lo pides.',
			},
			faqs: {
				eyebrow: 'Preguntas frecuentes',
				title: 'Preguntas frecuentes sobre la grabadora de voz',
				items: [
					{
						question: '¿Dónde se guarda mi grabación?',
						answer:
							'En ningún servidor. Mientras grabas y escuchas, el audio vive en la memoria de esta pestaña. Al pulsar «Descargar audio», el navegador guarda el archivo directamente en tu dispositivo.',
					},
					{
						question: '¿En qué formato se descarga?',
						answer:
							'Depende de tu navegador. Chrome, Edge y Firefox suelen grabar en WebM u Ogg con códec Opus; Safari graba en MP4 con AAC. La web detecta el formato real y le asigna la extensión correcta.',
					},
					{
						question: '¿Hay un límite de tiempo para grabar?',
						answer:
							'No imponemos un límite artificial, pero las grabaciones se mantienen en memoria. Cuanto más largas sean, más recursos consumirán. Para audios extensos, graba por partes y descarga cada una.',
					},
					{
						question: '¿Puedo usar la grabación para podcasts, clases o trámites?',
						answer:
							'Sí, puedes descargarla y usarla como necesites. La calidad depende del micrófono y del formato del navegador; para máxima compatibilidad, un MP4 de Safari o un WebM de Chrome suelen funcionar en la mayoría de reproductores.',
					},
					{
						question: '¿Puedo escuchar mi voz mientras grabo?',
						answer:
							'No por los altavoces: reproducir la entrada en directo genera acoples. Puedes seguir el nivel en el medidor y escuchar la toma completa en cuanto detengas la grabación.',
					},
					{
						question: '¿Se pierde la grabación si cierro la pestaña?',
						answer:
							'Sí, si aún no la has descargado. Las grabaciones no se guardan en el navegador ni en la nube. Descarga el archivo antes de cerrar o recargar la página.',
					},
				],
			},
			related: {
				eyebrow: 'Sigue probando',
				title: 'Herramientas relacionadas',
			},
		},
		video: {
			seo: {
				title: 'Grabar video con la cámara online — Gratis | MicCamTest',
				description:
					'Graba video con tu cámara y micrófono directamente en el navegador. Vista previa, pausa y descarga local. Nada se sube a internet.',
				ogAlt: 'MicCamTest: grabar video con la cámara online, con vista previa y descarga local',
			},
			card: {
				name: 'Grabar video con la cámara',
				summary:
					'Graba cámara y micrófono con vista previa, pausa y descarga local en el formato nativo de tu navegador.',
				tags: ['Cámara + micro', 'Pausa y reanudar', 'Descarga local'],
				ctaLabel: 'Grabar video',
			},
			hero: {
				eyebrow: 'Herramienta 05 · Video',
				title: 'Grabar video con la cámara online',
				lead: 'Abre la cámara, comprueba el encuadre y graba una toma con sonido. Puedes pausar, revisar el resultado y descargarlo, todo sin salir del navegador y sin subir el video a ningún servidor.',
			},
			guide: {
				eyebrow: 'Guía de uso',
				title: 'Cómo grabar un video con tu cámara',
				lead: 'Todo ocurre en tu navegador, con la cámara y el micrófono que elijas.',
				steps: [
					{
						title: 'Pulsa «Activar cámara y micrófono»',
						body: 'El navegador pedirá permiso para la cámara y el micrófono. Acepta ambos para grabar imagen y sonido. Si el micrófono no está disponible, la herramienta te avisará y permitirá grabar solo video.',
					},
					{
						title: 'Revisa el encuadre y elige dispositivos',
						body: 'Comprueba la vista previa y cambia de cámara o de micrófono en los selectores si tienes varios. La calidad y el formato disponibles aparecen bajo el panel.',
					},
					{
						title: 'Pulsa «Grabar»',
						body: 'La grabación comienza al instante. El temporizador y el indicador rojo te recuerdan que está activa. Puedes usar «Pausar» y «Reanudar» sin crear archivos separados.',
					},
					{
						title: 'Detén, revisa y descarga',
						body: 'Pulsa «Detener». La cámara y el micrófono se liberan y aparecerá un reproductor con tu video. Si te convence, pulsa «Descargar video»; si no, pulsa «Nueva grabación».',
					},
				],
			},
			results: {
				eyebrow: 'Cómo interpretar el resultado',
				title: 'Qué esperar de tu video',
				lead: 'La calidad final depende de la cámara, la luz y el formato que elija tu navegador.',
				items: [
					{
						tone: 'good',
						title: 'Imagen fluida y audio sincronizado',
						body: 'Si el movimiento se ve natural y la voz se oye al mismo tiempo que los labios, la grabación está lista para usarse.',
					},
					{
						tone: 'info',
						title: 'El formato depende del navegador',
						body: 'Chrome, Edge y Firefox graban en WebM (VP9/VP8 + Opus); Safari graba en MP4 (H.264 + AAC). MP4 ofrece mejor compatibilidad con iPhone, iPad y editores antiguos; WebM suele dar buena calidad con archivos más ligeros.',
					},
					{
						tone: 'warn',
						title: 'El video se entrecorta o va lento',
						body: 'Puede deberse a poca luz, a una resolución alta para tu equipo o a tener muchas pestañas abiertas. Cierra otras aplicaciones que usen la cámara y mejora la iluminación.',
					},
					{
						tone: 'warn',
						title: 'Se grabó sin sonido',
						body: 'Si aparece el aviso de que no se pudo acceder al micrófono, la grabación es solo video. Revisa el permiso del micrófono o el dispositivo de entrada y vuelve a intentarlo.',
					},
				],
			},
			troubleshooting: {
				eyebrow: 'Solución de problemas',
				title: 'El video no se graba o no tiene sonido',
				lead: 'Revisa permisos, dispositivos y compatibilidad del formato antes de dar la grabación por perdida.',
				items: [
					{
						title: 'No se activa la cámara o el micrófono',
						body: 'Comprueba los permisos de cámara y micrófono en el icono de ajustes del sitio y que ningún otro programa esté usando la cámara. Si el micrófono falla pero la cámara funciona, la herramienta graba solo video y te avisa.',
					},
					{
						title: 'El video grabado no tiene audio',
						body: 'Es probable que el micrófono no estuviera disponible o que el permiso estuviera denegado. Vuelve a activar la vista previa, concede el permiso del micrófono y comprueba que el aviso de «solo video» no aparezca antes de grabar.',
					},
					{
						title: 'El archivo WebM no se abre en el móvil o en un editor',
						body: 'WebM no se reproduce en algunos iPhone, iPad y programas de edición antiguos. Para máxima compatibilidad, graba desde Safari (MP4) o convierte el archivo con un conversor local. La extensión siempre corresponde al formato real.',
					},
					{
						title: 'La grabación se corta o se pierde',
						body: 'Si cambias de aplicación en el móvil, el sistema puede suspender la cámara. Mantén la pestaña visible y no bloquees la pantalla. Si el dispositivo se desconecta, la grabación puede finalizar antes de tiempo.',
					},
					{
						title: 'El archivo ocupa demasiado',
						body: 'El video se guarda en memoria mientras grabas y se descarga como un único archivo. Las tomas largas en alta resolución generan archivos grandes. Graba en fragmentos y descarga cada parte antes de continuar.',
					},
				],
			},
			privacy: {
				title: 'Tu video no se sube a internet',
				body: 'La cámara y el micrófono se capturan y codifican en tu dispositivo con MediaRecorder. El archivo se crea en memoria y solo se copia a tu dispositivo cuando pulsas descargar.',
			},
			faqs: {
				eyebrow: 'Preguntas frecuentes',
				title: 'Preguntas frecuentes sobre la grabadora de video',
				items: [
					{
						question: '¿Se sube el video a algún servidor?',
						answer:
							'No. Todo el proceso ocurre en tu navegador: captura, codificación, vista previa y descarga. No hay almacenamiento en la nube ni envío de archivos.',
					},
					{
						question: '¿En qué formato se guarda el video?',
						answer:
							'Depende del navegador. Chrome, Edge y Firefox usan WebM con VP9 o VP8 y Opus. Safari usa MP4 con H.264 y AAC. La web detecta el formato real y nombra el archivo con la extensión correcta.',
					},
					{
						question: '¿Puedo grabar solo video si no tengo micrófono?',
						answer:
							'Sí. Si el navegador no encuentra un micrófono o no se le concede permiso, la herramienta intenta abrir solo la cámara y te avisa de que la grabación no tendrá audio.',
					},
					{
						question: '¿Hay límite de duración?',
						answer:
							'No imponemos un límite, pero el video se mantiene en memoria y los archivos largos consumen muchos recursos. Para grabaciones extensas, graba por partes y descarga cada una.',
					},
					{
						question: '¿Por qué el video no se reproduce en otro dispositivo?',
						answer:
							'Si grabaste en WebM, algunos iPhone, iPad o reproductores antiguos pueden no abrirlo. Prueba a reproducirlo en un navegador actualizado o a convertirlo; si necesitas compatibilidad total, graba en MP4 desde Safari.',
					},
					{
						question: '¿Por qué no puedo grabar con la cámara trasera en el móvil?',
						answer:
							'Depende del navegador y del sistema. Cuando el navegador expone varias cámaras tras conceder el permiso, aparecen en el selector y puedes cambiar a la trasera. En algunas versiones de iOS Safari solo se ofrece la cámara activa por defecto.',
					},
				],
			},
			related: {
				eyebrow: 'Sigue probando',
				title: 'Herramientas relacionadas',
			},
		},
	},
};
