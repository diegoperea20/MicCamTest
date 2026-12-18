import type { SiteContent } from './types';

export const en: SiteContent = {
	home: {
		seo: {
			title: 'MicCamTest — Test Your Mic, Camera & Sound Online',
			description:
				'Test your microphone, camera, headphones and speakers, and record voice or video free in your browser. No apps to install and no files uploaded.',
			ogAlt: 'MicCamTest: a local media lab to test your microphone, camera and sound and record voice or video',
		},
		hero: {
			eyebrow: 'Your audio and video lab in the browser',
			title: 'Test your microphone, camera and sound in seconds',
			lead: 'Make sure people can hear and see you before a meeting, class or recording. Five free tools that run right inside your browser and never upload anything to a server.',
			primaryCta: 'Test my microphone',
			primaryTool: 'mic',
			secondaryCta: 'See all five tools',
			trust: ['100% local and private', 'No signup or install', 'Free, no ads'],
			visual: {
				windowTitle: 'local-media-monitor',
				liveLabel: 'LIVE',
				micLabel: 'Microphone',
				micValue: 'Input level',
				micUnit: 'dBFS',
				cameraLabel: 'Camera',
				cameraValue: '1280 × 720 · 30 fps',
				outputLabel: 'Audio output',
				outputValue: 'Headphones · left channel',
				recordingLabel: 'Voice recording',
				recordingTime: '00:07',
				footer: 'Processed in your browser · 0 files uploaded',
			},
		},
		toolsSection: {
			eyebrow: 'Five checks, zero friction',
			title: 'Pick what you want to check',
			lead: 'Each tool does one thing and does it well. No accounts, no waiting and no files leaving your device.',
		},
		steps: {
			eyebrow: 'How it works',
			title: 'Three steps, that is it',
			lead: 'Nothing to install or configure. Just your browser, your permission and the device you want to test.',
			items: [
				{
					title: 'Open a tool',
					body: 'Go to the check you need. The page will not request any permission until you press its start button.',
				},
				{
					title: 'Grant permission',
					body: 'Your browser will ask whether it can use your microphone or camera. You can revoke access at any time from the icon in the address bar.',
				},
				{
					title: 'Test, record and download',
					body: 'Speak, listen or watch the preview. If you record something, the file is created on your device and downloaded straight to it.',
				},
			],
		},
		support: {
			eyebrow: 'Compatibility',
			title: 'Will it work in your browser?',
			lead: 'These are the browser capabilities the app uses. Exact availability depends on your browser version and operating system; each tool detects what it can do in your case.',
			columns: ['Chrome & Edge', 'Firefox', 'Safari'],
			rowLabels: {
				getUserMedia: 'Microphone and camera (getUserMedia)',
				speakerSelect: 'Choose speaker or headphone output (setSinkId)',
				mediaRecorder: 'Record voice and video (MediaRecorder)',
			},
			rows: {
				getUserMedia: ['yes', 'yes', 'yes'],
				speakerSelect: ['yes', 'partial', 'no'],
				mediaRecorder: ['yes', 'yes', 'yes'],
			},
			levels: {
				yes: 'Supported',
				partial: 'Partial',
				no: 'Not available',
			},
			notes: [
				'Chrome and Edge let you choose the audio output with user permission. Recent Firefox versions support output selection, but do not offer the same picker and may depend on the operating system. Safari does not implement setSinkId: sound tests play through whatever output is active on your system.',
				'Recording formats: Chrome, Edge and Firefox usually produce WebM or Ogg; Safari records MP4 (AAC for voice and H.264 for video). The download extension is based on the actual format.',
				'getUserMedia requires HTTPS (or localhost during development). If you open the site over HTTP, the browser will block microphone and camera access.',
			],
		},
		privacy: {
			eyebrow: 'Private by design',
			title: 'What happens in your browser stays in your browser',
			lead: 'There is no media server, no accounts and no cloud storage. Recordings only exist in this tab’s memory until you download them.',
			points: [
				{
					title: 'No uploads',
					body: 'Audio and video are captured, processed and encoded on your device using browser APIs. No request ever sends your files to the internet.',
				},
				{
					title: 'You decide when',
					body: 'We never ask for permissions on page load. Each tool only accesses your microphone or camera after you press its start button.',
				},
				{
					title: 'No traces left',
					body: 'No cookies, analytics or ads. When you leave or reload the page, any recordings you have not downloaded are cleared from memory.',
				},
			],
			ctaLabel: 'Read the privacy policy',
		},
		faqs: {
			eyebrow: 'FAQ',
			title: 'Quick answers before you start',
			items: [
				{
					question: 'Is MicCamTest free?',
					answer: 'Yes. All five tools are free and require no signup or app install.',
				},
				{
					question: 'Are my voice, image or recordings uploaded to a server?',
					answer:
						'No. Everything runs in your browser using getUserMedia, the Web Audio API and MediaRecorder. There is no media backend and no file is sent anywhere.',
				},
				{
					question: 'Why does the site require HTTPS?',
					answer:
						'Browsers only allow camera and microphone access in secure contexts. HTTPS encrypts the connection and prevents other devices on the network from intercepting your signal. During development, localhost is also treated as secure.',
				},
				{
					question: 'Which browser do I need?',
					answer:
						'The tools work in current versions of Chrome, Edge, Firefox and Safari. Choosing a specific speaker output is only available in browsers that support setSinkId; Safari shows a notice with the alternative.',
				},
				{
					question: 'Can I use the tools on my phone?',
					answer:
						'Yes. The interface adapts to small screens and works with your phone’s camera and microphone. On iPhone and iPad, video is recorded as MP4, the format those systems handle best.',
				},
				{
					question: 'Are recordings kept if I close the tab?',
					answer:
						'No. Recordings live in memory and are discarded when you leave. Download the file before closing or reloading the page.',
				},
			],
		},
		finalCta: {
			eyebrow: 'Start with the basics',
			title: 'Can people hear you? Find out in under a minute',
			lead: 'Press the button, allow microphone access and speak at your normal volume. If the meter moves, your voice is getting through.',
			primaryLabel: 'Test my microphone now',
			primaryTool: 'mic',
			secondaryLabel: 'See all tools',
		},
	},
	privacy: {
		seo: {
			title: 'Privacy Policy — Nothing Leaves Your Device | MicCamTest',
			description:
				'MicCamTest runs 100% in your browser: no uploads, no cookies or analytics, and no voice, image or sound stored on any server.',
			ogAlt: 'Privacy in MicCamTest: nothing leaves your device',
		},
		hero: {
			eyebrow: 'Privacy',
			title: 'Your privacy, by design',
			lead: 'MicCamTest has no media server. This page explains what happens to your camera, microphone and recordings, and why there is nothing of yours for us to store.',
		},
		sections: [
			{
				title: 'What data we collect',
				paragraphs: [
					'None. MicCamTest is a static website: there are no accounts, contact forms, first-party cookies, advertising pixels or analytics tools. We do not build profiles or sell information.',
					'Our hosting provider may log basic technical data such as your IP address or user agent in standard access logs, just like any website. Those logs are managed by the hosting provider and never include the content of your recordings, which never reaches our servers.',
				],
			},
			{
				title: 'What happens to your microphone and camera',
				paragraphs: [
					'When you press a start button, your browser asks for permission to use your microphone or camera. That permission is granted between you and the browser; the site only receives the stream while the tool is active.',
					'When you stop a test or close the page, audio and video tracks are released and active processing is shut down.',
				],
			},
			{
				title: 'What happens to your recordings',
				paragraphs: [
					'Voice and video recordings are created with MediaRecorder and kept as blobs in the tab’s memory. When you press Download, your browser saves the file directly to your device.',
					'We do not use localStorage, IndexedDB or any upload API. If you reload or close the tab before downloading, the recording is lost.',
				],
			},
			{
				title: 'Third parties and external resources',
				paragraphs: [
					'We do not load fonts, scripts, videos or images from third-party domains. Every interface asset is served from this site.',
				],
			},
			{
				title: 'Permissions and how to revoke them',
				paragraphs: [
					'You can review or remove camera and microphone access from the permissions icon in your browser’s address bar or from the site settings. You can also clear permissions in your operating system settings.',
				],
			},
			{
				title: 'Changes to this policy',
				paragraphs: [
					'If a future feature ever involves data processing, this page will be updated and the change will be clearly disclosed before the feature is enabled. The current version does not transmit personal data outside your device.',
				],
			},
		],
		backLabel: 'Back to home',
	},
	tools: {
		mic: {
			seo: {
				title: 'Mic Test Online — Check Your Microphone Free | MicCamTest',
				description:
					'Find out if your microphone works with a real-time level meter. Free online mic test, no install and no audio sent to any server.',
				ogAlt: 'MicCamTest: online microphone test with a real-time level meter',
			},
			card: {
				name: 'Online microphone test',
				summary:
					'A real-time level meter that shows whether your voice is coming through and whether the volume is right.',
				tags: ['Real time', 'dBFS', 'No install'],
				ctaLabel: 'Test microphone',
			},
			hero: {
				eyebrow: 'Tool 01 · Microphone',
				title: 'Online microphone test',
				lead: 'Speak, watch the meter move and find out instantly whether your microphone works and whether your level is right. The test runs entirely in your browser.',
			},
			guide: {
				eyebrow: 'How to use it',
				title: 'How to test your microphone step by step',
				lead: 'In under a minute you will have a clear reading of your input signal.',
				steps: [
					{
						title: 'Press “Start microphone”',
						body: 'The first time, your browser will ask for permission. Choose “Allow” and wait for the waveform to appear.',
					},
					{
						title: 'Speak at your normal volume',
						body: 'Sit about a hand’s width from the microphone and speak as you would on a call. There is no need to shout or whisper.',
					},
					{
						title: 'Watch the meter and peak',
						body: 'The bar shows the average level in dBFS and the held peak shows the loudest moments. If the clipping warning lights up, you are too close or the gain is too high.',
					},
					{
						title: 'Switch devices if needed',
						body: 'If you have more than one microphone, choose another one in the picker. The test restarts with the new device so you can compare levels.',
					},
					{
						title: 'Stop the test',
						body: 'When you are done, press “Stop”. The tool releases the microphone and stops listening.',
					},
				],
			},
			results: {
				eyebrow: 'Reading your result',
				title: 'What each level means',
				lead: 'These values are a guide: they depend on your microphone’s sensitivity and how loudly you speak.',
				items: [
					{
						tone: 'good',
						title: 'Between −18 and −6 dBFS',
						body: 'The usual range for voice. The signal is clear with enough headroom to avoid clipping on peaks.',
					},
					{
						tone: 'info',
						title: 'Below −36 dBFS',
						body: 'The signal is low. Move closer to the microphone, speak a little louder or raise the input gain in your system sound settings.',
					},
					{
						tone: 'warn',
						title: 'Around −3 dBFS',
						body: 'You are close to the limit. It still sounds fine, but a sudden laugh or loud noise can clip and distort.',
					},
					{
						tone: 'bad',
						title: '0 dBFS or clipping warning',
						body: 'The signal is being cut off. Lower the input volume or move slightly away from the microphone to avoid distortion.',
					},
				],
			},
			troubleshooting: {
				eyebrow: 'Troubleshooting',
				title: 'Your microphone is not working or sounds wrong',
				lead: 'Most issues come down to permissions, the selected device or your system input level.',
				items: [
					{
						title: 'The browser does not ask or denies permission',
						body: 'If you blocked the permission, the browser will not ask again. Click the site settings icon (the lock or controls icon next to the address), enable the microphone and reload. On Safari: Settings > Websites > Microphone. On Firefox: lock icon > Permissions > Use microphone.',
					},
					{
						title: 'My microphone is missing from the list',
						body: 'Grant permission first: until then the browser hides device names. If it still does not appear, check that it is plugged in, recognised by your operating system and not disabled in sound settings.',
					},
					{
						title: 'The meter does not move',
						body: 'Check that the right microphone is selected and that it is not muted in hardware. Some laptop keyboards have a mute key. If you use a USB or Bluetooth mic, try another port or reconnect it.',
					},
					{
						title: 'The level rises on its own or clips',
						body: 'Getting too close or using high gain causes clipping. Lower the input volume in your system sound settings, turn off enhancements such as “Voice enhancement” if you do not need them, and speak from about a hand’s width away.',
					},
					{
						title: 'It sounds different in a meeting app',
						body: 'Calling apps often apply echo cancellation, noise reduction and automatic gain. If it sounds fine here but not in a meeting, check the input device and audio processing settings inside that app.',
					},
				],
			},
			privacy: {
				title: 'Your voice is not sent anywhere',
				body: 'This test uses your microphone only to calculate a level on your device. We do not record or transmit audio, and the microphone is released as soon as you stop the test.',
			},
			faqs: {
				eyebrow: 'FAQ',
				title: 'Microphone test: frequently asked questions',
				items: [
					{
						question: 'Why can’t I hear my voice through the speakers?',
						answer:
							'Playing your microphone live through speakers can cause feedback and does nothing for level measurement. If you want to hear how you sound, use the voice recorder: record, stop and press play.',
					},
					{
						question: 'What does dBFS mean?',
						answer:
							'It is a digital level scale relative to the loudest signal the browser can represent. 0 dBFS is the absolute ceiling; anything trying to go above it is clipped. Negative values show how far below that ceiling the signal sits.',
					},
					{
						question: 'Does the test work with Bluetooth microphones?',
						answer:
							'Yes, although Bluetooth headsets can take a few seconds to switch into microphone mode and usually have more latency and lower quality. If the level is low, check that your system is using the headset as its input device.',
					},
					{
						question: 'Is my voice being recorded while the meter moves?',
						answer:
							'No. The signal is only analysed in real time with an AnalyserNode. No file is created and no audio is stored.',
					},
					{
						question: 'Why do I need HTTPS?',
						answer:
							'Browsers only grant microphone access in secure contexts. If you open the site over HTTP, getUserMedia is unavailable. On localhost it works without a certificate during development.',
					},
					{
						question: 'How do I know if the problem is my microphone or the site?',
						answer:
							'If the meter moves, your microphone works and the issue lies in the other app or its permissions. If it does not move with another microphone and permission is granted, check your system sound settings.',
					},
				],
			},
			related: {
				eyebrow: 'Keep testing',
				title: 'Related tools',
			},
		},
		speakers: {
			seo: {
				title: 'Speaker & Headphone Test Online | MicCamTest',
				description:
					'Check your headphones or speakers with left, right, stereo and sweep test tones. Pick your audio output device when your browser supports it.',
				ogAlt: 'MicCamTest: online speaker and headphone test with left, right and sweep tones',
			},
			card: {
				name: 'Speaker & headphone test',
				summary:
					'Guided tones to confirm both channels play, whether they are swapped and how far the highs reach.',
				tags: ['Stereo', 'Left / right', 'Sweep'],
				ctaLabel: 'Test sound',
			},
			hero: {
				eyebrow: 'Tool 02 · Audio',
				title: 'Test your headphones and speakers online',
				lead: 'Play test tones through the left channel, the right channel, both at once or a frequency sweep. Use it to check that both sides work, catch swapped channels and choose an audio output when your browser allows it.',
			},
			guide: {
				eyebrow: 'How to use it',
				title: 'How to check your headphones or speakers',
				lead: 'Start at a low volume and turn it up gradually so nothing takes you by surprise.',
				steps: [
					{
						title: 'Choose your audio output',
						body: 'If your browser supports it, press “Choose output” and pick your headphones or speakers. If no picker appears, the test plays through your system’s active output.',
					},
					{
						title: 'Turn the volume down first',
						body: 'Test tones are continuous and can be unpleasant at high volume. Start with the tool’s volume control low.',
					},
					{
						title: 'Press “Left” and “Right”',
						body: 'The tone should only play from the ear cup or speaker on the side named on the button. If it comes out of the opposite side, the channels are swapped or your cables are crossed.',
					},
					{
						title: 'Try “Both” and “Sweep”',
						body: '“Both” confirms both sides play together. The sweep moves from low to high frequencies: if it fades at the top end, that can be normal due to age or speaker limits.',
					},
					{
						title: 'Raise the volume slowly',
						body: 'Set the tool volume to a comfortable level. If you hear rattling or distortion, turn it down or check your system sound settings.',
					},
				],
			},
			results: {
				eyebrow: 'Reading your result',
				title: 'What each tone checks',
				lead: 'Every button plays a signal designed to verify something specific.',
				items: [
					{
						tone: 'good',
						title: 'Left and right',
						body: 'Each tone uses a single channel. It should only be audible on the side the button names. If you hear it on both, your output is mixing to mono or the system has an effect enabled.',
					},
					{
						tone: 'info',
						title: 'Both',
						body: 'The same tone plays through both channels. Use it to confirm neither side is muted and to compare volume between left and right.',
					},
					{
						tone: 'info',
						title: 'Sweep',
						body: 'A tone rising from about 100 Hz to 8000 Hz over four seconds. If it fades early while everything else sounds fine, it is usually a normal limit of hearing or of the speaker, not a fault.',
					},
					{
						tone: 'warn',
						title: 'Only one side plays, or they sound different',
						body: 'Check the plug, your system’s left/right balance, the cable and whether mono audio is enabled. On Bluetooth, re-pair the headphones and try again.',
					},
				],
			},
			troubleshooting: {
				eyebrow: 'Troubleshooting',
				title: 'No sound, or the wrong output is playing',
				lead: 'Output selection depends on your browser. These are the most common cases and how to fix them.',
				items: [
					{
						title: 'No tone is playing',
						body: 'Check your system volume and the tool volume, make sure the tab is not muted, that your headphones are connected and that the active output is the right one. Try “Both” first.',
					},
					{
						title: 'The output picker does not appear',
						body: 'Choosing the output from a web page requires setSinkId and, on Chromium, a permission granted when you press “Choose output”. Safari does not implement this feature. In that case, change the speaker or headphones in your system sound settings: the tones play through the active output.',
					},
					{
						title: 'The browser does not show a choose-output button',
						body: 'The button only appears if the browser exposes selectAudioOutput. On Firefox, Safari or older versions, the site can only play through the default output. Update your browser or change the output from your operating system.',
					},
					{
						title: 'I only hear sound in one ear',
						body: 'Try “Left” and “Right”. If one side is silent, the issue is that ear cup, the cable or the plug. Test another pair to confirm. Also check channel balance in your accessibility or sound settings.',
					},
					{
						title: 'Audio cuts out over Bluetooth',
						body: 'Bluetooth headphones may go to sleep or switch profiles when audio starts. Raise the volume slightly, let the sweep finish and, if it keeps cutting out, reconnect the device.',
					},
				],
			},
			privacy: {
				title: 'Tones generated in your browser',
				body: 'The test signals are created as WAV audio on your device. No sound files are downloaded from external servers and no information about your devices is sent anywhere.',
			},
			faqs: {
				eyebrow: 'FAQ',
				title: 'Sound test: frequently asked questions',
				items: [
					{
						question: 'How do I know if my headphones have swapped channels?',
						answer:
							'Press “Left”. If the sound comes out of the right ear cup, the channels are swapped. With wired headphones this is usually the plug or an adapter; on Bluetooth, try resetting the headphones.',
					},
					{
						question: 'Why can’t I pick the output in Safari?',
						answer:
							'Safari does not support setSinkId, the API that sends a page’s audio to a specific device. The alternative is to select the output in your macOS, iOS or iPadOS sound settings before playing the tones.',
					},
					{
						question: 'Can the tones damage my headphones or my hearing?',
						answer:
							'Not at a moderate volume. The tones are soft signals with limited amplitude, but your system amplification can still be loud. Always start at a low volume, especially with headphones.',
					},
					{
						question: 'Why does the sweep fade out at the end?',
						answer:
							'The sweep reaches about 8000 Hz. Hearing sensitivity declines with age and many small speakers lose response at higher frequencies. If the other tones sound fine, it does not point to a serious fault.',
					},
					{
						question: 'Does it work with Bluetooth speakers or soundbars?',
						answer:
							'Yes. Tones play through your system’s active output. If the Bluetooth device has a power-saving mode or disconnects, reconnect it and try again.',
					},
					{
						question: 'Can I test my microphone and headphones at the same time?',
						answer:
							'Yes, although they are separate tools. First check your output with the tones, then open the microphone test to check your input. To listen back to yourself, use the voice recorder.',
					},
				],
			},
			related: {
				eyebrow: 'Keep testing',
				title: 'Related tools',
			},
		},
		camera: {
			seo: {
				title: 'Camera Test Online — Check Your Webcam Free | MicCamTest',
				description:
					'Check your webcam or phone camera with a live preview. See its real resolution, switch cameras and take a test photo. Nothing is uploaded.',
				ogAlt: 'MicCamTest: online camera test with live preview, resolution info and photo capture',
			},
			card: {
				name: 'Online camera test',
				summary:
					'Instant preview, real resolution and fps, camera switching and a PNG test photo.',
				tags: ['Live preview', 'Real resolution', 'PNG capture'],
				ctaLabel: 'Test camera',
			},
			hero: {
				eyebrow: 'Tool 03 · Camera',
				title: 'Online camera test',
				lead: 'Turn on your camera and check in seconds whether the image is sharp, whether it is the right camera and what resolution it is using. You can also switch between front and rear cameras, mirror the preview and download a test photo.',
			},
			guide: {
				eyebrow: 'How to use it',
				title: 'How to check your camera step by step',
				lead: 'No drivers or extra software needed: your browser handles everything.',
				steps: [
					{
						title: 'Press “Start camera”',
						body: 'Your browser will ask for camera permission. Allow it to see the preview. This tool does not request microphone access.',
					},
					{
						title: 'Check the picture',
						body: 'The preview should be smooth and sharp. The bottom corner shows the resolution and frames per second your camera is delivering.',
					},
					{
						title: 'Switch cameras if you have more than one',
						body: 'Use the picker or the “Switch camera” button to move to another connected camera. On phones and tablets it usually alternates between front and rear.',
					},
					{
						title: 'Turn mirroring on or off',
						body: 'Mirroring only affects the preview and makes it easier to position yourself in front of a front-facing camera. The photo you download is not flipped.',
					},
					{
						title: 'Take a test photo',
						body: 'Press “Take photo” to download a PNG of the current frame. If you want to record video with audio, use the video recorder.',
					},
				],
			},
			results: {
				eyebrow: 'Reading your result',
				title: 'What resolution and fps tell you',
				lead: 'Two cameras can advertise the same resolution and deliver very different quality depending on the light.',
				items: [
					{
						tone: 'good',
						title: 'Sharp image and smooth motion',
						body: 'If fps is close to 30 and the image does not stutter, the camera is working well for video calls and recordings.',
					},
					{
						tone: 'info',
						title: '1280 × 720 or higher',
						body: 'More than enough for meetings and most recordings. The tool asks for 720p as an ideal target and adapts to whatever your camera offers.',
					},
					{
						tone: 'warn',
						title: 'Under 15 fps or a frozen image',
						body: 'This can be caused by low light, a slow USB port, an adapter or a busy computer. Try another port, improve the lighting and close other apps using the camera.',
					},
					{
						tone: 'bad',
						title: 'Black screen or start error',
						body: 'If permission is granted and the camera still will not start, another program is probably using it. Close video calls, OBS or other tabs with the camera open and try again.',
					},
				],
			},
			troubleshooting: {
				eyebrow: 'Troubleshooting',
				title: 'Your camera will not start or looks bad',
				lead: 'Check permission first, then whether another app is holding the camera.',
				items: [
					{
						title: 'Permission denied or blocked',
						body: 'Click the site settings icon next to the address, enable the camera and reload the page. On Safari: Settings > Websites > Camera. On Firefox: lock icon > Permissions > Use camera. If access is blocked at system level, enable it in your operating system’s privacy settings.',
					},
					{
						title: 'The camera is in use by another app',
						body: 'On most systems only one app can use the camera at a time. Close Zoom, Meet, Teams, OBS or other tabs using it, then press “Retry”.',
					},
					{
						title: 'My camera is missing from the picker',
						body: 'Grant permission first; until then the browser hides device names. Also check the cable, the USB port and that the camera is not disabled in your system settings.',
					},
					{
						title: 'The image is black, blurry or pixelated',
						body: 'Remove the physical lens cover and check for a closed privacy shutter. Improve front lighting, clean the lens and choose a higher resolution if your camera supports it. Low light forces heavy noise reduction and lowers fps.',
					},
					{
						title: 'The photo will not download',
						body: 'Some mobile browsers block downloads started from a page with active permissions or ask for confirmation. Check your downloads bar or browser settings. You can also try taking the snapshot from a desktop browser.',
					},
				],
			},
			privacy: {
				title: 'Your image never leaves the browser',
				body: 'The preview uses your camera only on your device. The photo is drawn on a local canvas and downloaded directly; no image or frame is sent to a server.',
			},
			faqs: {
				eyebrow: 'FAQ',
				title: 'Camera test: frequently asked questions',
				items: [
					{
						question: 'Is my image recorded or uploaded?',
						answer:
							'No. The tool shows your camera feed live and only creates a PNG file if you press “Take photo”. That file downloads to your device and never passes through a server.',
					},
					{
						question: 'Why is my image mirrored?',
						answer:
							'The front camera preview is mirrored so it feels natural, like looking in a mirror. It is a visual effect only: the downloaded photo and any recording are not flipped.',
					},
					{
						question: 'How do I switch between front and rear cameras?',
						answer:
							'Use the camera picker or the “Switch camera” button, which appears when the browser detects more than one camera. Availability depends on your device and whether the browser can list the cameras after permission is granted.',
					},
					{
						question: 'What resolution do I need for a video call?',
						answer:
							'720p (1280 × 720) at 30 fps is plenty for most meetings and classes. Higher resolutions use more bandwidth and CPU; if your connection is tight, pick a lighter camera mode.',
					},
					{
						question: 'Does it work on mobile?',
						answer:
							'Yes, in current mobile browsers over HTTPS. The interface and preview adapt to the screen, and the switch-camera button lets you alternate between front and rear when your system allows it.',
					},
					{
						question: 'Why does the camera turn off when I switch tabs or minimise?',
						answer:
							'Browsers and operating systems may suspend the camera when the page is no longer visible to save battery and protect your privacy. Return to the tab and press “Retry” if needed.',
					},
				],
			},
			related: {
				eyebrow: 'Keep testing',
				title: 'Related tools',
			},
		},
		voice: {
			seo: {
				title: 'Online Voice Recorder — Record & Download Audio | MicCamTest',
				description:
					'Record your voice in the browser, listen before downloading and pause whenever you need. No uploads, no signup and no software to install.',
				ogAlt: 'MicCamTest: online voice recorder with free local recording and download',
			},
			card: {
				name: 'Online voice recorder',
				summary:
					'Record, pause, preview and download your voice in your browser’s native format without uploading audio.',
				tags: ['Record & pause', 'Preview', 'Local download'],
				ctaLabel: 'Record voice',
			},
			hero: {
				eyebrow: 'Tool 04 · Voice',
				title: 'Record your voice online',
				lead: 'Press record, speak naturally and listen to the result before downloading it. The recording is created in your browser and saved straight to your device.',
			},
			guide: {
				eyebrow: 'How to use it',
				title: 'How to record your voice in four steps',
				lead: 'You can use your laptop’s built-in microphone, a USB mic or a headset.',
				steps: [
					{
						title: 'Check your microphone',
						body: 'If you want to know your voice is coming through first, open the microphone test. Here you can also pick your device in the selector before recording.',
					},
					{
						title: 'Press “Record” and allow access',
						body: 'The first time, your browser will ask for permission. As soon as you allow it, recording starts and the timer and level meter begin moving.',
					},
					{
						title: 'Pause and resume if you need to',
						body: 'Use “Pause” to stop recording temporarily without creating separate files. “Resume” continues in the same audio.',
					},
					{
						title: 'Stop, listen and download',
						body: 'Press “Stop”. The tool releases the microphone and shows a player. Listen to your take and, if you are happy with it, press “Download audio”.',
					},
				],
			},
			results: {
				eyebrow: 'Reading your result',
				title: 'What to expect from your recording',
				lead: 'The recorder uses your browser’s native format to avoid unnecessary conversions.',
				items: [
					{
						tone: 'good',
						title: 'The meter moves between −18 and −6 dBFS',
						body: 'Your voice is at a healthy level. If the clipping warning does not appear, the recording should sound clear.',
					},
					{
						tone: 'info',
						title: 'The file downloads as WebM, Ogg or MP4',
						body: 'That is not a bug: each browser records in the format it supports best. Chrome and Firefox usually use WebM or Ogg; Safari uses MP4 with AAC. All of them play in modern browsers and current media players.',
					},
					{
						tone: 'warn',
						title: 'The duration does not match how long you spoke',
						body: 'Pauses do not add time to the file. If you paused halfway through, the timer stops and the final recording only contains active audio.',
					},
					{
						tone: 'warn',
						title: 'The file is large or the tab feels slow',
						body: 'Long recordings are kept in memory. For interviews or long classes, record in several takes and download each one before continuing.',
					},
				],
			},
			troubleshooting: {
				eyebrow: 'Troubleshooting',
				title: 'The recording is silent or will not download',
				lead: 'Check the microphone and level first, then the format and download.',
				items: [
					{
						title: 'There is no sound in the recording',
						body: 'Check that the right microphone was selected, that it was not muted and that the meter moved while recording. If the meter did not move, check permissions and the input device.',
					},
					{
						title: 'The file will not play in another program',
						body: 'WebM or Ogg files may not open in older editors. If you need another format, play the recording back and capture it with a tool that exports MP3 or WAV, or use a browser that records MP4. We never rename the extension artificially because the file would no longer be valid.',
					},
					{
						title: 'The recording stops by itself',
						body: 'This can happen if the microphone disconnects, the browser suspends the tab or your system runs out of memory. Keep the tab visible while recording and avoid switching devices.',
					},
					{
						title: 'The download button does not work on mobile',
						body: 'Some mobile browsers or in-app browsers block blob downloads. Open the page in Chrome or Safari and check your Downloads folder or the Files app.',
					},
					{
						title: 'I pressed Stop and no audio appears',
						body: 'Finalising can take a moment while the browser encodes the last chunk. If the error persists, try again and check that the microphone has not disconnected.',
					},
				],
			},
			privacy: {
				title: 'Your recording is not uploaded anywhere',
				body: 'Audio is encoded with MediaRecorder on your device and kept as a temporary file in the tab’s memory. It is only copied to your downloads folder when you ask for it.',
			},
			faqs: {
				eyebrow: 'FAQ',
				title: 'Voice recorder: frequently asked questions',
				items: [
					{
						question: 'Where is my recording stored?',
						answer:
							'Not on a server. While you record and listen, the audio lives in this tab’s memory. When you press “Download audio”, your browser saves the file directly to your device.',
					},
					{
						question: 'What format is it downloaded in?',
						answer:
							'It depends on your browser. Chrome, Edge and Firefox usually record WebM or Ogg with the Opus codec; Safari records MP4 with AAC. The site detects the actual format and assigns the right extension.',
					},
					{
						question: 'Is there a time limit?',
						answer:
							'We do not impose an artificial limit, but recordings are kept in memory. The longer they are, the more resources they use. For long audio, record in parts and download each one.',
					},
					{
						question: 'Can I use the recording for podcasts, classes or official forms?',
						answer:
							'Yes, you can download it and use it as you need. Quality depends on your microphone and browser format; for maximum compatibility, Safari’s MP4 or Chrome’s WebM usually plays in most players.',
					},
					{
						question: 'Can I hear my voice while recording?',
						answer:
							'Not through the speakers: playing your input live causes feedback. You can follow the level on the meter and listen to the whole take as soon as you stop recording.',
					},
					{
						question: 'Will I lose the recording if I close the tab?',
						answer:
							'Yes, if you have not downloaded it yet. Recordings are not saved in the browser or in the cloud. Download the file before closing or reloading the page.',
					},
				],
			},
			related: {
				eyebrow: 'Keep testing',
				title: 'Related tools',
			},
		},
		video: {
			seo: {
				title: 'Record Video Online with Your Camera — Free | MicCamTest',
				description:
					'Record video with your camera and microphone right in the browser. Live preview, pause and local download. Nothing is uploaded to the internet.',
				ogAlt: 'MicCamTest: record video online with your camera, live preview and local download',
			},
			card: {
				name: 'Record video with your camera',
				summary:
					'Record camera and microphone with live preview, pause and local download in your browser’s native format.',
				tags: ['Camera + mic', 'Pause & resume', 'Local download'],
				ctaLabel: 'Record video',
			},
			hero: {
				eyebrow: 'Tool 05 · Video',
				title: 'Record video with your camera online',
				lead: 'Open your camera, check the framing and record a take with sound. You can pause, review the result and download it, all without leaving your browser and without uploading the video to any server.',
			},
			guide: {
				eyebrow: 'How to use it',
				title: 'How to record a video with your camera',
				lead: 'Everything happens in your browser, with the camera and microphone you choose.',
				steps: [
					{
						title: 'Press “Start camera and microphone”',
						body: 'Your browser will ask for camera and microphone permission. Allow both to record picture and sound. If no microphone is available, the tool will tell you and let you record video only.',
					},
					{
						title: 'Check the framing and pick devices',
						body: 'Look at the preview and switch camera or microphone in the selectors if you have more than one. Available quality and format are shown below the panel.',
					},
					{
						title: 'Press “Record”',
						body: 'Recording starts straight away. The timer and red indicator remind you it is running. Use “Pause” and “Resume” without creating separate files.',
					},
					{
						title: 'Stop, review and download',
						body: 'Press “Stop”. The camera and microphone are released and a player with your video appears. If you like the take, press “Download video”; if not, press “Record again”.',
					},
				],
			},
			results: {
				eyebrow: 'Reading your result',
				title: 'What to expect from your video',
				lead: 'Final quality depends on your camera, the lighting and the format your browser chooses.',
				items: [
					{
						tone: 'good',
						title: 'Smooth picture and synced audio',
						body: 'If motion looks natural and the voice is heard in time with the lips, the recording is ready to use.',
					},
					{
						tone: 'info',
						title: 'The format depends on the browser',
						body: 'Chrome, Edge and Firefox record WebM (VP9/VP8 + Opus); Safari records MP4 (H.264 + AAC). MP4 offers the best compatibility with iPhone, iPad and older editors; WebM usually delivers good quality in smaller files.',
					},
					{
						tone: 'warn',
						title: 'The video stutters or runs slowly',
						body: 'This may be due to low light, a resolution that is too high for your computer or too many open tabs. Close other apps using the camera and improve the lighting.',
					},
					{
						tone: 'warn',
						title: 'It recorded without sound',
						body: 'If you see the notice that the microphone could not be accessed, the recording is video only. Check the microphone permission or input device and try again.',
					},
				],
			},
			troubleshooting: {
				eyebrow: 'Troubleshooting',
				title: 'The video will not record or has no sound',
				lead: 'Check permissions, devices and format compatibility before assuming the take is lost.',
				items: [
					{
						title: 'The camera or microphone will not start',
						body: 'Check camera and microphone permissions in the site settings icon and make sure no other program is using the camera. If the microphone fails but the camera works, the tool records video only and warns you.',
					},
					{
						title: 'The recorded video has no audio',
						body: 'The microphone was probably unavailable or its permission was denied. Start the preview again, allow microphone access and check that the “video only” notice is not showing before you record.',
					},
					{
						title: 'The WebM file will not open on mobile or in an editor',
						body: 'WebM does not play on some iPhone and iPad models or in older editing software. For maximum compatibility, record with Safari (MP4) or convert the file with a local converter. The extension always matches the real format.',
					},
					{
						title: 'The recording cuts off or is lost',
						body: 'If you switch apps on your phone, the system may suspend the camera. Keep the tab visible and do not lock the screen. If the device disconnects, the recording may end early.',
					},
					{
						title: 'The file is too large',
						body: 'Video is kept in memory while you record and downloaded as a single file. Long takes at high resolution create large files. Record in shorter clips and download each one before continuing.',
					},
				],
			},
			privacy: {
				title: 'Your video is not uploaded to the internet',
				body: 'Your camera and microphone are captured and encoded on your device with MediaRecorder. The file is created in memory and only copied to your device when you press download.',
			},
			faqs: {
				eyebrow: 'FAQ',
				title: 'Video recorder: frequently asked questions',
				items: [
					{
						question: 'Is the video uploaded to a server?',
						answer:
							'No. The whole process happens in your browser: capture, encoding, preview and download. There is no cloud storage and no file upload.',
					},
					{
						question: 'What format is the video saved in?',
						answer:
							'It depends on your browser. Chrome, Edge and Firefox use WebM with VP9 or VP8 and Opus. Safari uses MP4 with H.264 and AAC. The site detects the real format and names the file with the correct extension.',
					},
					{
						question: 'Can I record video only if I have no microphone?',
						answer:
							'Yes. If your browser cannot find a microphone or permission is not granted, the tool tries to open the camera only and lets you know the recording will have no audio.',
					},
					{
						question: 'Is there a recording time limit?',
						answer:
							'We do not impose a limit, but video stays in memory and long files use a lot of resources. For long recordings, record in parts and download each one.',
					},
					{
						question: 'Why won’t the video play on another device?',
						answer:
							'If you recorded in WebM, some iPhone, iPad or older players may not open it. Try playing it in an up-to-date browser or converting it; if you need full compatibility, record in MP4 from Safari.',
					},
					{
						question: 'Why can’t I record with the rear camera on my phone?',
						answer:
							'It depends on the browser and operating system. When the browser exposes several cameras after permission is granted, they appear in the picker and you can switch to the rear one. Some iOS Safari versions only offer the default active camera.',
					},
				],
			},
			related: {
				eyebrow: 'Keep testing',
				title: 'Related tools',
			},
		},
	},
};
