export const LANGUAGE_OPTIONS = [
  { code: 'fr', label: 'FRANÇAIS', locale: 'fr-FR', direction: 'ltr' },
  { code: 'en', label: 'ENGLISH', locale: 'en-US', direction: 'ltr' },
  { code: 'de', label: 'DEUTSCH', locale: 'de-DE', direction: 'ltr' },
  { code: 'es', label: 'ESPAÑOL', locale: 'es-ES', direction: 'ltr' },
  { code: 'zh', label: '中文', locale: 'zh-CN', direction: 'ltr' },
  { code: 'ja', label: '日本語', locale: 'ja-JP', direction: 'ltr' },
  { code: 'ar', label: 'العربية', locale: 'ar', direction: 'rtl' }
];

const MESSAGES = {
  fr: {
    'aria.visual': 'Visuel glitch audio-réactif',
    'aria.randomize': 'Générer un nouveau visuel',
    'aria.closeSettings': 'Fermer les réglages',
    'aria.closeLibrary': 'Fermer la bibliothèque',
    'aria.menuSections': 'Sections du menu',
    'menu.close': 'FERMER',
    'menu.settings': 'RÉGLAGES',
    'menu.library': 'LOAD / SAVE',
    'settings.title': 'Entrée → signal.',
    'source.microphone': 'MICROPHONE',
    'source.microphoneHint': 'SON AMBIANT / LIVE',
    'source.system': 'SON SYSTÈME',
    'source.systemHint': 'SPOTIFY / YOUTUBE',
    'source.systemDesktopHint': 'ONGLET / ÉCRAN PARTAGÉ',
    'source.file': 'FICHIER / PLAYLIST',
    'source.fileHint': 'AUDIO · M3U8 + SEGMENTS',
    'source.camera': 'CAMÉRA',
    'source.cameraHint': 'IMAGE LIVE / SON CONSERVÉ',
    'source.cameraActive': 'ACTIVE · TOUCHER POUR COUPER',
    'symbol.title': 'IMAGES / SYMBOLES',
    'symbol.hint': '1 À 8 MOTIFS · NIVEAUX DE GRIS',
    'symbol.procedural': 'MOTIF PROCÉDURAL / DÉFAUT',
    'symbol.remove': 'RETIRER LES IMAGES',
    'settings.sensitivity': 'SENSIBILITÉ',
    'settings.micGate': 'GATE MICRO',
    'settings.release': 'RELEASE',
    'settings.impacts': 'IMPACTS',
    'settings.lead': 'VOIX / LEAD',
    'settings.density': 'DENSITÉ',
    'settings.resolution': 'RÉSOLUTION',
    'settings.maximum': 'MAXIMALE',
    'settings.balanced': 'ÉQUILIBRÉE',
    'settings.palette': 'PALETTE',
    'settings.colors': 'COULEURS',
    'settings.interface': 'INTERFACE',
    'settings.showDice': 'DÉ À L’ÉCRAN',
    'settings.videoOutput': 'SORTIE VIDÉO',
    'settings.display': 'ÉCRAN / PROJECTEUR',
    'settings.language': 'LANGUE',
    'toggle.on': 'ON',
    'toggle.off': 'OFF',
    'toggle.show': 'SHOW',
    'toggle.hide': 'HIDE',
    'midi.title': 'MIDI MAP / DÉ',
    'midi.none': 'AUCUNE NOTE ASSIGNÉE',
    'midi.learn': 'MIDI LEARN',
    'midi.cancel': 'ANNULER MIDI LEARN',
    'midi.connect': 'BRANCHEZ OU JOUEZ SUR VOTRE CONTRÔLEUR',
    'midi.waiting': 'EN ATTENTE D’UNE NOTE ON',
    'midi.unavailable': 'MIDI INDISPONIBLE',
    'midi.channel': 'CANAL',
    'midi.omni': 'OMNI',
    'midi.note': 'NOTE',
    'midi.clear': 'EFFACER',
    'source.none': 'AUCUNE SOURCE / IMAGE FIXE',
    'source.credit': 'CRÉDIT / SEVENTH MOON',
    'source.profileHint': 'Micro : gate et sustain dédiés. Musique : dynamique brute et transients, sans compression.',
    'library.title': 'Charger / sauver / partager.',
    'library.currentSeed': 'SEED ACTUEL',
    'library.save': 'SAVE',
    'library.saveHint': 'MÉMORISER CET ÉTAT',
    'library.share': 'SHARE',
    'library.shareHint': 'FICHIER REPRODUCTIBLE',
    'library.import': 'IMPORT',
    'library.importHint': 'OUVRIR UN .GL1TCH3R',
    'library.load': 'LOAD',
    'library.reproduce': 'LOAD REPRODUIT LE SEED, SES RÉGLAGES ET SA MATIÈRE VISUELLE',
    'library.empty': 'AUCUN SEED SAUVEGARDÉ',
    'library.delete': 'DELETE',
    'status.openMicrophone': 'OUVERTURE DU MICROPHONE…',
    'status.micDenied': 'Autorisation microphone refusée par Android.',
    'status.micUnavailable': 'Microphone indisponible. Vérifiez qu’aucune autre app ne le monopolise.',
    'status.systemAndroid': 'Android va demander de partager l’écran. GL1TCH3R ne conserve aucune image : seul le son autorisé est analysé.',
    'status.systemDesktop': 'Choisissez un onglet ou un écran et activez « partager l’audio ».',
    'status.systemCancelled': 'La capture du son système a été annulée.',
    'status.fileLoading': 'CHARGEMENT DU FICHIER OU DE LA PLAYLIST HLS…',
    'status.hlsActive': '{name} · PLAYLIST HLS ACTIVE',
    'status.loopPlayback': '{name} · LECTURE EN BOUCLE',
    'status.fileUnreadable': 'Ce fichier ou cette playlist ne peut pas être lu sur cet appareil.',
    'status.fileReadError': 'Impossible de lire ce fichier.',
    'status.cameraStopped': 'Caméra arrêtée. Les visuels restent pilotés par la source audio active.',
    'status.cameraUnavailable': 'Caméra indisponible sur cet appareil.',
    'status.cameraOpening': 'OUVERTURE DE LA CAMÉRA ARRIÈRE…',
    'status.cameraDenied': 'Autorisation caméra refusée par Android.',
    'status.cameraError': 'Impossible d’ouvrir la caméra.',
    'status.symbolConversion': 'CONVERSION EN NIVEAUX DE GRIS…',
    'status.symbolCount': '{count} MOTIF{plural} / NIVEAUX DE GRIS',
    'status.importFailed': 'IMPORT IMPOSSIBLE',
    'status.imageConvertError': 'Impossible de convertir cette image.',
    'status.seedMaterial': 'MATIÈRE DU SEED / NIVEAUX DE GRIS',
    'status.fixedImage': 'Image fixe. Choisissez une source pour piloter le mouvement et la lumière.',
    'status.settingsHint': 'Réglez la source, la sensibilité, les impacts, la voix/lead, la densité ou la résolution.',
    'status.longPressHint': 'Appui long sur l’écran : accès aux réglages, même lorsque le dé est masqué.',
    'status.saved': '{id} SAUVEGARDÉ',
    'status.shared': '{id} PRÊT À PARTAGER',
    'status.imported': '{id} IMPORTÉ',
    'status.deleted': '{id} SUPPRIMÉ',
    'status.noSavedSeeds': '{count} SEED{plural}',
    'status.loadSeed': 'Charger le seed {id}',
    'status.deleteSeed': 'Supprimer le seed {id}',
    'status.displayAndroid': 'Choisissez un écran sans fil. Une sortie filaire exige une sortie vidéo matérielle compatible.',
    'status.displayDesktop': 'Placez cette fenêtre sur l’écran ou le vidéoprojecteur, puis utilisez le mode plein écran.',
    'status.displayUnavailable': 'Réglages de diffusion indisponibles sur cet appareil.',
    'status.fullscreenUnavailable': 'Le plein écran est indisponible. Utilisez le mirroring ou l’écran étendu du système.',
    'status.loadError': 'Chargement impossible.', 'status.saveError': 'Sauvegarde impossible.', 'status.shareError': 'Partage impossible.', 'status.importError': 'Import impossible.', 'status.midiError': 'Impossible d’ouvrir l’entrée MIDI.', 'status.engineError': 'Le moteur graphique ne peut pas démarrer.'
  },
  en: {
    'aria.visual': 'Audio-reactive glitch visual', 'aria.randomize': 'Generate a new visual', 'aria.closeSettings': 'Close settings', 'aria.closeLibrary': 'Close library', 'aria.menuSections': 'Menu sections',
    'menu.close': 'CLOSE', 'menu.settings': 'SETTINGS', 'menu.library': 'LOAD / SAVE', 'settings.title': 'Input → signal.',
    'source.microphone': 'MICROPHONE', 'source.microphoneHint': 'AMBIENT SOUND / LIVE', 'source.system': 'SYSTEM AUDIO', 'source.systemHint': 'SPOTIFY / YOUTUBE', 'source.systemDesktopHint': 'SHARED TAB / SCREEN', 'source.file': 'FILE / PLAYLIST', 'source.fileHint': 'AUDIO · M3U8 + SEGMENTS', 'source.camera': 'CAMERA', 'source.cameraHint': 'LIVE IMAGE / AUDIO KEPT', 'source.cameraActive': 'ACTIVE · TAP TO STOP',
    'symbol.title': 'IMAGES / SYMBOLS', 'symbol.hint': '1 TO 8 MOTIFS · GRAYSCALE', 'symbol.procedural': 'PROCEDURAL MOTIF / DEFAULT', 'symbol.remove': 'REMOVE IMAGES',
    'settings.sensitivity': 'SENSITIVITY', 'settings.micGate': 'MIC GATE', 'settings.release': 'RELEASE', 'settings.impacts': 'IMPACTS', 'settings.lead': 'VOICE / LEAD', 'settings.density': 'DENSITY', 'settings.resolution': 'RESOLUTION', 'settings.maximum': 'MAXIMUM', 'settings.balanced': 'BALANCED', 'settings.palette': 'PALETTE', 'settings.colors': 'COLORS', 'settings.interface': 'INTERFACE', 'settings.showDice': 'ON-SCREEN DICE', 'settings.videoOutput': 'VIDEO OUTPUT', 'settings.display': 'SCREEN / PROJECTOR', 'settings.language': 'LANGUAGE',
    'toggle.on': 'ON', 'toggle.off': 'OFF', 'toggle.show': 'SHOW', 'toggle.hide': 'HIDE',
    'midi.title': 'MIDI MAP / DICE', 'midi.none': 'NO NOTE ASSIGNED', 'midi.learn': 'MIDI LEARN', 'midi.cancel': 'CANCEL MIDI LEARN', 'midi.connect': 'CONNECT OR PLAY YOUR CONTROLLER', 'midi.waiting': 'WAITING FOR NOTE ON', 'midi.unavailable': 'MIDI UNAVAILABLE', 'midi.channel': 'CHANNEL', 'midi.omni': 'OMNI', 'midi.note': 'NOTE', 'midi.clear': 'CLEAR',
    'source.none': 'NO SOURCE / STILL IMAGE', 'source.credit': 'CREDITS / SEVENTH MOON', 'source.profileHint': 'Mic: dedicated gate and sustain. Music: raw dynamics and transients, no compression.',
    'library.title': 'Load / save / share.', 'library.currentSeed': 'CURRENT SEED', 'library.save': 'SAVE', 'library.saveHint': 'STORE THIS STATE', 'library.share': 'SHARE', 'library.shareHint': 'REPRODUCIBLE FILE', 'library.import': 'IMPORT', 'library.importHint': 'OPEN A .GL1TCH3R', 'library.load': 'LOAD', 'library.reproduce': 'LOAD RESTORES THE SEED, ITS SETTINGS AND VISUAL MATERIAL', 'library.empty': 'NO SAVED SEED', 'library.delete': 'DELETE',
    'status.openMicrophone': 'OPENING MICROPHONE…', 'status.micDenied': 'Android denied microphone permission.', 'status.micUnavailable': 'Microphone unavailable. Check that another app is not using it.', 'status.systemAndroid': 'Android will ask to share the screen. GL1TCH3R stores no image; only authorized audio is analysed.', 'status.systemDesktop': 'Choose a tab or screen and enable “share audio”.', 'status.systemCancelled': 'System audio capture was cancelled.', 'status.fileLoading': 'LOADING FILE OR HLS PLAYLIST…', 'status.hlsActive': '{name} · HLS PLAYLIST ACTIVE', 'status.loopPlayback': '{name} · LOOP PLAYBACK', 'status.fileUnreadable': 'This file or playlist cannot be played on this device.', 'status.fileReadError': 'Unable to play this file.', 'status.cameraStopped': 'Camera stopped. Visuals still follow the active audio source.', 'status.cameraUnavailable': 'Camera unavailable on this device.', 'status.cameraOpening': 'OPENING REAR CAMERA…', 'status.cameraDenied': 'Android denied camera permission.', 'status.cameraError': 'Unable to open the camera.', 'status.symbolConversion': 'CONVERTING TO GRAYSCALE…', 'status.symbolCount': '{count} MOTIF{plural} / GRAYSCALE', 'status.importFailed': 'IMPORT FAILED', 'status.imageConvertError': 'Unable to convert this image.', 'status.seedMaterial': 'SEED MATERIAL / GRAYSCALE', 'status.fixedImage': 'Still image. Choose a source to drive movement and light.', 'status.settingsHint': 'Adjust source, sensitivity, impacts, voice/lead, density or resolution.', 'status.longPressHint': 'Long press the screen to open settings, even when the dice is hidden.', 'status.saved': '{id} SAVED', 'status.shared': '{id} READY TO SHARE', 'status.imported': '{id} IMPORTED', 'status.deleted': '{id} DELETED', 'status.noSavedSeeds': '{count} SEED{plural}', 'status.loadSeed': 'Load seed {id}', 'status.deleteSeed': 'Delete seed {id}', 'status.displayAndroid': 'Choose a wireless display. Wired output requires compatible video hardware.', 'status.displayDesktop': 'Move this window to the screen or projector, then use fullscreen.', 'status.displayUnavailable': 'Display settings are unavailable on this device.', 'status.fullscreenUnavailable': 'Fullscreen is unavailable. Use mirroring or an extended desktop.', 'status.loadError': 'Unable to load.', 'status.saveError': 'Unable to save.', 'status.shareError': 'Unable to share.', 'status.importError': 'Unable to import.', 'status.midiError': 'Unable to open MIDI input.', 'status.engineError': 'The graphics engine cannot start.'
  },
  de: {
    'aria.visual': 'Audioreaktives Glitch-Visual', 'aria.randomize': 'Neues Visual erzeugen', 'aria.closeSettings': 'Einstellungen schließen', 'aria.closeLibrary': 'Bibliothek schließen', 'aria.menuSections': 'Menübereiche',
    'menu.close': 'SCHLIESSEN', 'menu.settings': 'EINSTELLUNGEN', 'menu.library': 'LADEN / SPEICHERN', 'settings.title': 'Eingang → Signal.',
    'source.microphone': 'MIKROFON', 'source.microphoneHint': 'UMGEBUNG / LIVE', 'source.system': 'SYSTEMAUDIO', 'source.systemHint': 'SPOTIFY / YOUTUBE', 'source.systemDesktopHint': 'GETEILTER TAB / BILDSCHIRM', 'source.file': 'DATEI / PLAYLIST', 'source.fileHint': 'AUDIO · M3U8 + SEGMENTE', 'source.camera': 'KAMERA', 'source.cameraHint': 'LIVEBILD / AUDIO BLEIBT', 'source.cameraActive': 'AKTIV · ZUM STOPPEN TIPPEN',
    'symbol.title': 'BILDER / SYMBOLE', 'symbol.hint': '1 BIS 8 MOTIVE · GRAUSTUFEN', 'symbol.procedural': 'PROZEDURALES MOTIV / STANDARD', 'symbol.remove': 'BILDER ENTFERNEN',
    'settings.sensitivity': 'EMPFINDLICHKEIT', 'settings.micGate': 'MIKRO-GATE', 'settings.release': 'AUSKLANG', 'settings.impacts': 'IMPULSE', 'settings.lead': 'STIMME / LEAD', 'settings.density': 'DICHTE', 'settings.resolution': 'AUFLÖSUNG', 'settings.maximum': 'MAXIMAL', 'settings.balanced': 'AUSGEWOGEN', 'settings.palette': 'PALETTE', 'settings.colors': 'FARBEN', 'settings.interface': 'OBERFLÄCHE', 'settings.showDice': 'WÜRFEL ANZEIGEN', 'settings.videoOutput': 'VIDEOAUSGANG', 'settings.display': 'BILDSCHIRM / PROJEKTOR', 'settings.language': 'SPRACHE',
    'toggle.on': 'AN', 'toggle.off': 'AUS', 'toggle.show': 'ZEIGEN', 'toggle.hide': 'AUSBLENDEN',
    'midi.title': 'MIDI-MAP / WÜRFEL', 'midi.none': 'KEINE NOTE ZUGEWIESEN', 'midi.learn': 'MIDI LERNEN', 'midi.cancel': 'MIDI-LERNEN ABBRECHEN', 'midi.connect': 'CONTROLLER VERBINDEN ODER SPIELEN', 'midi.waiting': 'WARTE AUF NOTE-ON', 'midi.unavailable': 'MIDI NICHT VERFÜGBAR', 'midi.channel': 'KANAL', 'midi.omni': 'OMNI', 'midi.note': 'NOTE', 'midi.clear': 'LÖSCHEN',
    'source.none': 'KEINE QUELLE / STANDBILD', 'source.credit': 'CREDITS / SEVENTH MOON', 'source.profileHint': 'Mikro: eigenes Gate und Sustain. Musik: rohe Dynamik und Transienten, ohne Kompression.',
    'library.title': 'Laden / speichern / teilen.', 'library.currentSeed': 'AKTUELLER SEED', 'library.save': 'SPEICHERN', 'library.saveHint': 'DIESEN ZUSTAND MERKEN', 'library.share': 'TEILEN', 'library.shareHint': 'REPRODUZIERBARE DATEI', 'library.import': 'IMPORT', 'library.importHint': '.GL1TCH3R ÖFFNEN', 'library.load': 'LADEN', 'library.reproduce': 'LADEN STELLT SEED, EINSTELLUNGEN UND VISUELLES MATERIAL WIEDER HER', 'library.empty': 'KEIN SEED GESPEICHERT', 'library.delete': 'LÖSCHEN',
    'status.openMicrophone': 'MIKROFON WIRD GEÖFFNET…', 'status.micDenied': 'Android hat den Mikrofonzugriff verweigert.', 'status.micUnavailable': 'Mikrofon nicht verfügbar. Prüfe, ob eine andere App es verwendet.', 'status.systemAndroid': 'Android fragt nach Bildschirmfreigabe. GL1TCH3R speichert kein Bild; nur erlaubtes Audio wird analysiert.', 'status.systemDesktop': 'Tab oder Bildschirm wählen und „Audio teilen“ aktivieren.', 'status.systemCancelled': 'Systemaudio-Aufnahme wurde abgebrochen.', 'status.fileLoading': 'DATEI ODER HLS-PLAYLIST WIRD GELADEN…', 'status.hlsActive': '{name} · HLS-PLAYLIST AKTIV', 'status.loopPlayback': '{name} · ENDLOSSCHLEIFE', 'status.fileUnreadable': 'Diese Datei oder Playlist kann auf diesem Gerät nicht abgespielt werden.', 'status.fileReadError': 'Datei kann nicht abgespielt werden.', 'status.cameraStopped': 'Kamera gestoppt. Visuals folgen weiter der aktiven Audioquelle.', 'status.cameraUnavailable': 'Kamera auf diesem Gerät nicht verfügbar.', 'status.cameraOpening': 'RÜCKKAMERA WIRD GEÖFFNET…', 'status.cameraDenied': 'Android hat den Kamerazugriff verweigert.', 'status.cameraError': 'Kamera kann nicht geöffnet werden.', 'status.symbolConversion': 'UMWANDLUNG IN GRAUSTUFEN…', 'status.symbolCount': '{count} MOTIV{plural} / GRAUSTUFEN', 'status.importFailed': 'IMPORT FEHLGESCHLAGEN', 'status.imageConvertError': 'Bild kann nicht umgewandelt werden.', 'status.seedMaterial': 'SEED-MATERIAL / GRAUSTUFEN', 'status.fixedImage': 'Standbild. Quelle wählen, um Bewegung und Licht zu steuern.', 'status.settingsHint': 'Quelle, Empfindlichkeit, Impulse, Stimme/Lead, Dichte oder Auflösung einstellen.', 'status.longPressHint': 'Lange auf den Bildschirm drücken, um die Einstellungen zu öffnen.', 'status.saved': '{id} GESPEICHERT', 'status.shared': '{id} BEREIT ZUM TEILEN', 'status.imported': '{id} IMPORTIERT', 'status.deleted': '{id} GELÖSCHT', 'status.noSavedSeeds': '{count} SEED{plural}', 'status.loadSeed': 'Seed {id} laden', 'status.deleteSeed': 'Seed {id} löschen', 'status.displayAndroid': 'Drahtlosen Bildschirm wählen. Kabelausgabe benötigt kompatible Videohardware.', 'status.displayDesktop': 'Fenster auf Bildschirm oder Projektor verschieben und Vollbild aktivieren.', 'status.displayUnavailable': 'Anzeigeeinstellungen sind nicht verfügbar.', 'status.fullscreenUnavailable': 'Vollbild nicht verfügbar. Spiegelung oder erweiterten Desktop verwenden.', 'status.loadError': 'Laden nicht möglich.', 'status.saveError': 'Speichern nicht möglich.', 'status.shareError': 'Teilen nicht möglich.', 'status.importError': 'Import nicht möglich.', 'status.midiError': 'MIDI-Eingang kann nicht geöffnet werden.', 'status.engineError': 'Die Grafik-Engine kann nicht starten.'
  },
  es: {
    'aria.visual': 'Visual glitch reactivo al audio', 'aria.randomize': 'Generar un visual nuevo', 'aria.closeSettings': 'Cerrar ajustes', 'aria.closeLibrary': 'Cerrar biblioteca', 'aria.menuSections': 'Secciones del menú',
    'menu.close': 'CERRAR', 'menu.settings': 'AJUSTES', 'menu.library': 'CARGAR / GUARDAR', 'settings.title': 'Entrada → señal.',
    'source.microphone': 'MICRÓFONO', 'source.microphoneHint': 'SONIDO AMBIENTE / LIVE', 'source.system': 'SONIDO DEL SISTEMA', 'source.systemHint': 'SPOTIFY / YOUTUBE', 'source.systemDesktopHint': 'PESTAÑA / PANTALLA COMPARTIDA', 'source.file': 'ARCHIVO / PLAYLIST', 'source.fileHint': 'AUDIO · M3U8 + SEGMENTOS', 'source.camera': 'CÁMARA', 'source.cameraHint': 'IMAGEN LIVE / AUDIO ACTIVO', 'source.cameraActive': 'ACTIVA · TOCAR PARA PARAR',
    'symbol.title': 'IMÁGENES / SÍMBOLOS', 'symbol.hint': '1 A 8 MOTIVOS · ESCALA DE GRISES', 'symbol.procedural': 'MOTIVO PROCEDURAL / PREDETERMINADO', 'symbol.remove': 'QUITAR IMÁGENES',
    'settings.sensitivity': 'SENSIBILIDAD', 'settings.micGate': 'GATE DE MICRO', 'settings.release': 'RELEASE', 'settings.impacts': 'IMPACTOS', 'settings.lead': 'VOZ / LEAD', 'settings.density': 'DENSIDAD', 'settings.resolution': 'RESOLUCIÓN', 'settings.maximum': 'MÁXIMA', 'settings.balanced': 'EQUILIBRADA', 'settings.palette': 'PALETA', 'settings.colors': 'COLORES', 'settings.interface': 'INTERFAZ', 'settings.showDice': 'DADO EN PANTALLA', 'settings.videoOutput': 'SALIDA DE VÍDEO', 'settings.display': 'PANTALLA / PROYECTOR', 'settings.language': 'IDIOMA',
    'toggle.on': 'ON', 'toggle.off': 'OFF', 'toggle.show': 'MOSTRAR', 'toggle.hide': 'OCULTAR',
    'midi.title': 'MAPA MIDI / DADO', 'midi.none': 'SIN NOTA ASIGNADA', 'midi.learn': 'MIDI LEARN', 'midi.cancel': 'CANCELAR MIDI LEARN', 'midi.connect': 'CONECTA O TOCA TU CONTROLADOR', 'midi.waiting': 'ESPERANDO NOTE ON', 'midi.unavailable': 'MIDI NO DISPONIBLE', 'midi.channel': 'CANAL', 'midi.omni': 'OMNI', 'midi.note': 'NOTA', 'midi.clear': 'BORRAR',
    'source.none': 'SIN FUENTE / IMAGEN FIJA', 'source.credit': 'CRÉDITOS / SEVENTH MOON', 'source.profileHint': 'Micro: gate y sustain dedicados. Música: dinámica y transitorios reales, sin compresión.',
    'library.title': 'Cargar / guardar / compartir.', 'library.currentSeed': 'SEED ACTUAL', 'library.save': 'GUARDAR', 'library.saveHint': 'MEMORIZAR ESTE ESTADO', 'library.share': 'COMPARTIR', 'library.shareHint': 'ARCHIVO REPRODUCIBLE', 'library.import': 'IMPORTAR', 'library.importHint': 'ABRIR UN .GL1TCH3R', 'library.load': 'CARGAR', 'library.reproduce': 'CARGAR RESTAURA EL SEED, SUS AJUSTES Y SU MATERIAL VISUAL', 'library.empty': 'NINGÚN SEED GUARDADO', 'library.delete': 'BORRAR',
    'status.openMicrophone': 'ABRIENDO MICRÓFONO…', 'status.micDenied': 'Android rechazó el permiso del micrófono.', 'status.micUnavailable': 'Micrófono no disponible. Comprueba que otra app no lo esté usando.', 'status.systemAndroid': 'Android pedirá compartir la pantalla. GL1TCH3R no guarda imágenes; solo analiza el audio autorizado.', 'status.systemDesktop': 'Elige una pestaña o pantalla y activa «compartir audio».', 'status.systemCancelled': 'Se canceló la captura del sonido del sistema.', 'status.fileLoading': 'CARGANDO ARCHIVO O PLAYLIST HLS…', 'status.hlsActive': '{name} · PLAYLIST HLS ACTIVA', 'status.loopPlayback': '{name} · REPRODUCCIÓN EN BUCLE', 'status.fileUnreadable': 'Este archivo o playlist no puede reproducirse en este dispositivo.', 'status.fileReadError': 'No se puede reproducir este archivo.', 'status.cameraStopped': 'Cámara detenida. Los visuales siguen la fuente de audio activa.', 'status.cameraUnavailable': 'Cámara no disponible en este dispositivo.', 'status.cameraOpening': 'ABRIENDO CÁMARA TRASERA…', 'status.cameraDenied': 'Android rechazó el permiso de cámara.', 'status.cameraError': 'No se puede abrir la cámara.', 'status.symbolConversion': 'CONVIRTIENDO A ESCALA DE GRISES…', 'status.symbolCount': '{count} MOTIVO{plural} / ESCALA DE GRISES', 'status.importFailed': 'FALLO DE IMPORTACIÓN', 'status.imageConvertError': 'No se puede convertir esta imagen.', 'status.seedMaterial': 'MATERIAL DEL SEED / ESCALA DE GRISES', 'status.fixedImage': 'Imagen fija. Elige una fuente para controlar movimiento y luz.', 'status.settingsHint': 'Ajusta fuente, sensibilidad, impactos, voz/lead, densidad o resolución.', 'status.longPressHint': 'Mantén pulsada la pantalla para abrir los ajustes.', 'status.saved': '{id} GUARDADO', 'status.shared': '{id} LISTO PARA COMPARTIR', 'status.imported': '{id} IMPORTADO', 'status.deleted': '{id} BORRADO', 'status.noSavedSeeds': '{count} SEED{plural}', 'status.loadSeed': 'Cargar seed {id}', 'status.deleteSeed': 'Borrar seed {id}', 'status.displayAndroid': 'Elige una pantalla inalámbrica. La salida por cable requiere hardware de vídeo compatible.', 'status.displayDesktop': 'Mueve esta ventana a la pantalla o proyector y usa pantalla completa.', 'status.displayUnavailable': 'Los ajustes de pantalla no están disponibles.', 'status.fullscreenUnavailable': 'Pantalla completa no disponible. Usa espejo o escritorio extendido.', 'status.loadError': 'No se puede cargar.', 'status.saveError': 'No se puede guardar.', 'status.shareError': 'No se puede compartir.', 'status.importError': 'No se puede importar.', 'status.midiError': 'No se puede abrir la entrada MIDI.', 'status.engineError': 'El motor gráfico no puede arrancar.'
  },
  zh: {
    'aria.visual': '音频响应故障艺术视觉', 'aria.randomize': '生成新视觉', 'aria.closeSettings': '关闭设置', 'aria.closeLibrary': '关闭素材库', 'aria.menuSections': '菜单分区',
    'menu.close': '关闭', 'menu.settings': '设置', 'menu.library': '载入 / 保存', 'settings.title': '输入 → 信号。',
    'source.microphone': '麦克风', 'source.microphoneHint': '环境声 / 实时', 'source.system': '系统声音', 'source.systemHint': 'SPOTIFY / YOUTUBE', 'source.systemDesktopHint': '共享标签页 / 屏幕', 'source.file': '文件 / 播放列表', 'source.fileHint': '音频 · M3U8 + 分段', 'source.camera': '摄像头', 'source.cameraHint': '实时图像 / 保留声音', 'source.cameraActive': '已启用 · 点击停止',
    'symbol.title': '图像 / 符号', 'symbol.hint': '1 至 8 个图案 · 灰度', 'symbol.procedural': '程序化图案 / 默认', 'symbol.remove': '移除图像',
    'settings.sensitivity': '灵敏度', 'settings.micGate': '麦克风门限', 'settings.release': '释放', 'settings.impacts': '冲击', 'settings.lead': '人声 / 主奏', 'settings.density': '密度', 'settings.resolution': '分辨率', 'settings.maximum': '最高', 'settings.balanced': '均衡', 'settings.palette': '色板', 'settings.colors': '色彩', 'settings.interface': '界面', 'settings.showDice': '屏幕骰子', 'settings.videoOutput': '视频输出', 'settings.display': '屏幕 / 投影仪', 'settings.language': '语言',
    'toggle.on': '开', 'toggle.off': '关', 'toggle.show': '显示', 'toggle.hide': '隐藏',
    'midi.title': 'MIDI 映射 / 骰子', 'midi.none': '未分配音符', 'midi.learn': 'MIDI 学习', 'midi.cancel': '取消 MIDI 学习', 'midi.connect': '连接或演奏控制器', 'midi.waiting': '等待 NOTE ON', 'midi.unavailable': 'MIDI 不可用', 'midi.channel': '通道', 'midi.omni': '全通道', 'midi.note': '音符', 'midi.clear': '清除',
    'source.none': '无音源 / 静止图像', 'source.credit': '制作信息 / SEVENTH MOON', 'source.profileHint': '麦克风：独立门限与延音。音乐：保留原始动态与瞬态，不压缩。',
    'library.title': '载入 / 保存 / 分享。', 'library.currentSeed': '当前 SEED', 'library.save': '保存', 'library.saveHint': '保存当前状态', 'library.share': '分享', 'library.shareHint': '可重现文件', 'library.import': '导入', 'library.importHint': '打开 .GL1TCH3R', 'library.load': '载入', 'library.reproduce': '载入会恢复 SEED、设置和视觉素材', 'library.empty': '没有已保存的 SEED', 'library.delete': '删除',
    'status.openMicrophone': '正在打开麦克风…', 'status.micDenied': 'Android 拒绝了麦克风权限。', 'status.micUnavailable': '麦克风不可用，请确认没有其他应用占用。', 'status.systemAndroid': 'Android 将请求共享屏幕。GL1TCH3R 不保存图像，只分析获准的声音。', 'status.systemDesktop': '选择标签页或屏幕并启用“共享音频”。', 'status.systemCancelled': '已取消系统声音捕获。', 'status.fileLoading': '正在载入文件或 HLS 播放列表…', 'status.hlsActive': '{name} · HLS 播放列表已启用', 'status.loopPlayback': '{name} · 循环播放', 'status.fileUnreadable': '此设备无法播放该文件或列表。', 'status.fileReadError': '无法播放此文件。', 'status.cameraStopped': '摄像头已停止，视觉仍由当前音源驱动。', 'status.cameraUnavailable': '此设备无法使用摄像头。', 'status.cameraOpening': '正在打开后置摄像头…', 'status.cameraDenied': 'Android 拒绝了摄像头权限。', 'status.cameraError': '无法打开摄像头。', 'status.symbolConversion': '正在转换为灰度…', 'status.symbolCount': '{count} 个图案 / 灰度', 'status.importFailed': '导入失败', 'status.imageConvertError': '无法转换此图像。', 'status.seedMaterial': 'SEED 素材 / 灰度', 'status.fixedImage': '静止图像。请选择音源来驱动运动与光线。', 'status.settingsHint': '调整音源、灵敏度、冲击、人声/主奏、密度或分辨率。', 'status.longPressHint': '长按屏幕可打开设置，即使骰子已隐藏。', 'status.saved': '{id} 已保存', 'status.shared': '{id} 可分享', 'status.imported': '{id} 已导入', 'status.deleted': '{id} 已删除', 'status.noSavedSeeds': '{count} 个 SEED', 'status.loadSeed': '载入 SEED {id}', 'status.deleteSeed': '删除 SEED {id}', 'status.displayAndroid': '选择无线屏幕。有线输出需要兼容的视频硬件。', 'status.displayDesktop': '将窗口移到屏幕或投影仪，然后使用全屏。', 'status.displayUnavailable': '此设备无法打开显示设置。', 'status.fullscreenUnavailable': '无法全屏，请使用镜像或扩展桌面。', 'status.loadError': '无法载入。', 'status.saveError': '无法保存。', 'status.shareError': '无法分享。', 'status.importError': '无法导入。', 'status.midiError': '无法打开 MIDI 输入。', 'status.engineError': '图形引擎无法启动。'
  },
  ja: {
    'aria.visual': 'オーディオリアクティブ・グリッチ映像', 'aria.randomize': '新しい映像を生成', 'aria.closeSettings': '設定を閉じる', 'aria.closeLibrary': 'ライブラリを閉じる', 'aria.menuSections': 'メニューセクション',
    'menu.close': '閉じる', 'menu.settings': '設定', 'menu.library': 'ロード / セーブ', 'settings.title': '入力 → 信号。',
    'source.microphone': 'マイク', 'source.microphoneHint': '環境音 / ライブ', 'source.system': 'システム音声', 'source.systemHint': 'SPOTIFY / YOUTUBE', 'source.systemDesktopHint': '共有タブ / 画面', 'source.file': 'ファイル / プレイリスト', 'source.fileHint': '音声 · M3U8 + セグメント', 'source.camera': 'カメラ', 'source.cameraHint': 'ライブ映像 / 音声を維持', 'source.cameraActive': '有効 · タップで停止',
    'symbol.title': '画像 / シンボル', 'symbol.hint': '1〜8 モチーフ · グレースケール', 'symbol.procedural': 'プロシージャル・モチーフ / 既定', 'symbol.remove': '画像を削除',
    'settings.sensitivity': '感度', 'settings.micGate': 'マイクゲート', 'settings.release': 'リリース', 'settings.impacts': 'インパクト', 'settings.lead': 'ボイス / リード', 'settings.density': '密度', 'settings.resolution': '解像度', 'settings.maximum': '最高', 'settings.balanced': 'バランス', 'settings.palette': 'パレット', 'settings.colors': 'カラー', 'settings.interface': 'インターフェース', 'settings.showDice': '画面上のダイス', 'settings.videoOutput': '映像出力', 'settings.display': '画面 / プロジェクター', 'settings.language': '言語',
    'toggle.on': 'オン', 'toggle.off': 'オフ', 'toggle.show': '表示', 'toggle.hide': '非表示',
    'midi.title': 'MIDI マップ / ダイス', 'midi.none': 'ノート未割り当て', 'midi.learn': 'MIDI ラーン', 'midi.cancel': 'MIDI ラーンを中止', 'midi.connect': 'コントローラーを接続または演奏', 'midi.waiting': 'NOTE ON 待機中', 'midi.unavailable': 'MIDI 使用不可', 'midi.channel': 'チャンネル', 'midi.omni': 'オムニ', 'midi.note': 'ノート', 'midi.clear': '消去',
    'source.none': '音源なし / 静止画', 'source.credit': 'クレジット / SEVENTH MOON', 'source.profileHint': 'マイク：専用ゲートとサステイン。音楽：圧縮せず生のダイナミクスとトランジェントを使用。',
    'library.title': 'ロード / セーブ / 共有。', 'library.currentSeed': '現在の SEED', 'library.save': 'セーブ', 'library.saveHint': 'この状態を保存', 'library.share': '共有', 'library.shareHint': '再現可能なファイル', 'library.import': 'インポート', 'library.importHint': '.GL1TCH3R を開く', 'library.load': 'ロード', 'library.reproduce': 'ロードすると SEED・設定・映像素材を復元', 'library.empty': '保存済み SEED なし', 'library.delete': '削除',
    'status.openMicrophone': 'マイクを開いています…', 'status.micDenied': 'Android がマイク権限を拒否しました。', 'status.micUnavailable': 'マイクを使用できません。他のアプリが使用していないか確認してください。', 'status.systemAndroid': 'Android が画面共有を要求します。GL1TCH3R は画像を保存せず、許可された音声のみ解析します。', 'status.systemDesktop': 'タブまたは画面を選び「音声を共有」を有効にしてください。', 'status.systemCancelled': 'システム音声のキャプチャを中止しました。', 'status.fileLoading': 'ファイルまたは HLS プレイリストを読み込み中…', 'status.hlsActive': '{name} · HLS プレイリスト有効', 'status.loopPlayback': '{name} · ループ再生', 'status.fileUnreadable': 'この端末ではファイルまたはプレイリストを再生できません。', 'status.fileReadError': 'ファイルを再生できません。', 'status.cameraStopped': 'カメラ停止。映像は現在の音源に反応し続けます。', 'status.cameraUnavailable': 'この端末ではカメラを使用できません。', 'status.cameraOpening': '背面カメラを開いています…', 'status.cameraDenied': 'Android がカメラ権限を拒否しました。', 'status.cameraError': 'カメラを開けません。', 'status.symbolConversion': 'グレースケールに変換中…', 'status.symbolCount': '{count} モチーフ / グレースケール', 'status.importFailed': 'インポート失敗', 'status.imageConvertError': '画像を変換できません。', 'status.seedMaterial': 'SEED 素材 / グレースケール', 'status.fixedImage': '静止画。動きと光を駆動する音源を選んでください。', 'status.settingsHint': '音源、感度、インパクト、ボイス/リード、密度、解像度を調整。', 'status.longPressHint': 'ダイスが非表示でも、画面の長押しで設定を開けます。', 'status.saved': '{id} 保存済み', 'status.shared': '{id} 共有準備完了', 'status.imported': '{id} インポート済み', 'status.deleted': '{id} 削除済み', 'status.noSavedSeeds': '{count} SEED', 'status.loadSeed': 'SEED {id} をロード', 'status.deleteSeed': 'SEED {id} を削除', 'status.displayAndroid': 'ワイヤレス画面を選択。有線出力には対応する映像ハードウェアが必要です。', 'status.displayDesktop': 'このウィンドウを画面またはプロジェクターへ移動し、全画面表示にしてください。', 'status.displayUnavailable': 'この端末では表示設定を開けません。', 'status.fullscreenUnavailable': '全画面を使用できません。ミラーリングまたは拡張デスクトップを使用してください。', 'status.loadError': 'ロードできません。', 'status.saveError': '保存できません。', 'status.shareError': '共有できません。', 'status.importError': 'インポートできません。', 'status.midiError': 'MIDI 入力を開けません。', 'status.engineError': 'グラフィックエンジンを開始できません。'
  },
  ar: {
    'aria.visual': 'مرئيات غليتش تفاعلية مع الصوت', 'aria.randomize': 'إنشاء مشهد جديد', 'aria.closeSettings': 'إغلاق الإعدادات', 'aria.closeLibrary': 'إغلاق المكتبة', 'aria.menuSections': 'أقسام القائمة',
    'menu.close': 'إغلاق', 'menu.settings': 'الإعدادات', 'menu.library': 'تحميل / حفظ', 'settings.title': 'الإدخال ← الإشارة.',
    'source.microphone': 'الميكروفون', 'source.microphoneHint': 'صوت محيط / مباشر', 'source.system': 'صوت النظام', 'source.systemHint': 'SPOTIFY / YOUTUBE', 'source.systemDesktopHint': 'تبويب / شاشة مشتركة', 'source.file': 'ملف / قائمة تشغيل', 'source.fileHint': 'صوت · M3U8 + مقاطع', 'source.camera': 'الكاميرا', 'source.cameraHint': 'صورة مباشرة / الصوت مستمر', 'source.cameraActive': 'نشطة · اضغط للإيقاف',
    'symbol.title': 'صور / رموز', 'symbol.hint': 'من 1 إلى 8 أنماط · تدرج رمادي', 'symbol.procedural': 'نمط إجرائي / افتراضي', 'symbol.remove': 'إزالة الصور',
    'settings.sensitivity': 'الحساسية', 'settings.micGate': 'بوابة الميكروفون', 'settings.release': 'التحرير', 'settings.impacts': 'النبضات', 'settings.lead': 'الصوت / اللحن', 'settings.density': 'الكثافة', 'settings.resolution': 'الدقة', 'settings.maximum': 'قصوى', 'settings.balanced': 'متوازنة', 'settings.palette': 'لوحة الألوان', 'settings.colors': 'ألوان', 'settings.interface': 'الواجهة', 'settings.showDice': 'إظهار النرد', 'settings.videoOutput': 'خرج الفيديو', 'settings.display': 'شاشة / جهاز عرض', 'settings.language': 'اللغة',
    'toggle.on': 'تشغيل', 'toggle.off': 'إيقاف', 'toggle.show': 'إظهار', 'toggle.hide': 'إخفاء',
    'midi.title': 'ربط MIDI / النرد', 'midi.none': 'لا توجد نغمة معيّنة', 'midi.learn': 'تعلم MIDI', 'midi.cancel': 'إلغاء تعلم MIDI', 'midi.connect': 'صل أو اعزف على وحدة التحكم', 'midi.waiting': 'بانتظار NOTE ON', 'midi.unavailable': 'MIDI غير متاح', 'midi.channel': 'القناة', 'midi.omni': 'الكل', 'midi.note': 'النغمة', 'midi.clear': 'مسح',
    'source.none': 'بلا مصدر / صورة ثابتة', 'source.credit': 'الشكر / SEVENTH MOON', 'source.profileHint': 'الميكروفون: بوابة واستدامة مخصصتان. الموسيقى: ديناميكية ونبضات خام بلا ضغط.',
    'library.title': 'تحميل / حفظ / مشاركة.', 'library.currentSeed': 'SEED الحالي', 'library.save': 'حفظ', 'library.saveHint': 'حفظ هذه الحالة', 'library.share': 'مشاركة', 'library.shareHint': 'ملف قابل لإعادة الإنتاج', 'library.import': 'استيراد', 'library.importHint': 'فتح ملف .GL1TCH3R', 'library.load': 'تحميل', 'library.reproduce': 'التحميل يعيد SEED وإعداداته ومادته البصرية', 'library.empty': 'لا يوجد SEED محفوظ', 'library.delete': 'حذف',
    'status.openMicrophone': 'جارٍ فتح الميكروفون…', 'status.micDenied': 'رفض Android إذن الميكروفون.', 'status.micUnavailable': 'الميكروفون غير متاح. تأكد أن تطبيقاً آخر لا يستخدمه.', 'status.systemAndroid': 'سيطلب Android مشاركة الشاشة. لا يحفظ GL1TCH3R الصور؛ يُحلل الصوت المسموح فقط.', 'status.systemDesktop': 'اختر تبويباً أو شاشة وفعّل «مشاركة الصوت».', 'status.systemCancelled': 'أُلغي التقاط صوت النظام.', 'status.fileLoading': 'جارٍ تحميل الملف أو قائمة HLS…', 'status.hlsActive': '{name} · قائمة HLS نشطة', 'status.loopPlayback': '{name} · تشغيل متكرر', 'status.fileUnreadable': 'لا يمكن تشغيل هذا الملف أو القائمة على الجهاز.', 'status.fileReadError': 'تعذر تشغيل الملف.', 'status.cameraStopped': 'توقفت الكاميرا. ما زالت المرئيات تتبع مصدر الصوت النشط.', 'status.cameraUnavailable': 'الكاميرا غير متاحة على هذا الجهاز.', 'status.cameraOpening': 'جارٍ فتح الكاميرا الخلفية…', 'status.cameraDenied': 'رفض Android إذن الكاميرا.', 'status.cameraError': 'تعذر فتح الكاميرا.', 'status.symbolConversion': 'جارٍ التحويل إلى تدرج رمادي…', 'status.symbolCount': '{count} نمط / تدرج رمادي', 'status.importFailed': 'فشل الاستيراد', 'status.imageConvertError': 'تعذر تحويل الصورة.', 'status.seedMaterial': 'مادة SEED / تدرج رمادي', 'status.fixedImage': 'صورة ثابتة. اختر مصدراً لتحريك الضوء والحركة.', 'status.settingsHint': 'اضبط المصدر والحساسية والنبضات والصوت/اللحن والكثافة أو الدقة.', 'status.longPressHint': 'اضغط مطولاً على الشاشة لفتح الإعدادات حتى عند إخفاء النرد.', 'status.saved': 'تم حفظ {id}', 'status.shared': '{id} جاهز للمشاركة', 'status.imported': 'تم استيراد {id}', 'status.deleted': 'تم حذف {id}', 'status.noSavedSeeds': '{count} SEED', 'status.loadSeed': 'تحميل SEED {id}', 'status.deleteSeed': 'حذف SEED {id}', 'status.displayAndroid': 'اختر شاشة لاسلكية. الخرج السلكي يتطلب عتاد فيديو متوافقاً.', 'status.displayDesktop': 'انقل النافذة إلى الشاشة أو جهاز العرض ثم استخدم ملء الشاشة.', 'status.displayUnavailable': 'إعدادات العرض غير متاحة على هذا الجهاز.', 'status.fullscreenUnavailable': 'ملء الشاشة غير متاح. استخدم النسخ أو سطح مكتب موسع.', 'status.loadError': 'تعذر التحميل.', 'status.saveError': 'تعذر الحفظ.', 'status.shareError': 'تعذرت المشاركة.', 'status.importError': 'تعذر الاستيراد.', 'status.midiError': 'تعذر فتح مدخل MIDI.', 'status.engineError': 'تعذر تشغيل محرك الرسوميات.'
  }
};

const HELP_MESSAGES = {
  fr: {
    'aria.closeHelp': 'Fermer l’aide', 'menu.help': 'AIDE', 'section.audioInputs': 'ENTRÉES AUDIO', 'section.visualInputs': 'ENTRÉES VISUELLES',
    'help.title': 'Aide / langue / crédits.', 'help.intro': 'Un instrument visuel : choisissez une source, réglez sa réponse, puis jouez le dé.',
    'help.audioTitle': 'Choisir le son', 'help.audioBody': 'Micro pour le live ; Son système pour Spotify ou YouTube ; Fichier pour l’audio et les playlists HLS.',
    'help.visualTitle': 'Ajouter une image', 'help.visualBody': 'Caméra et Images/Symboles nourrissent la matière visuelle sans remplacer la source sonore.',
    'help.controlsTitle': 'Modeler la réponse', 'help.controlsBody': 'Sensibilité règle l’énergie ; Release le retour au repos ; Impacts cible les attaques ; Voix/Lead suit la présence ; Densité organise les détails.',
    'help.performTitle': 'Jouer', 'help.performBody': 'Touchez le dé ou envoyez la note MIDI apprise. Chaque tirage crée un seed reproductible.',
    'help.saveTitle': 'Sauver et projeter', 'help.saveBody': 'Load/Save mémorise ou partage un état. Écran/Projecteur ouvre la sortie adaptée ; passez ensuite en plein écran.',
    'help.tipTitle': 'Réglage rapide', 'help.tipBody': 'Partez du point neutre. Baissez Densité pour épurer ; montez Impacts pour la batterie ; ajustez Gate uniquement au micro.',
    'help.credits': 'CRÉDITS', 'help.launchCredits': 'LANCER SEVENTH MOON'
  },
  en: {
    'aria.closeHelp': 'Close help', 'menu.help': 'HELP', 'section.audioInputs': 'AUDIO INPUTS', 'section.visualInputs': 'VISUAL INPUTS',
    'help.title': 'Help / language / credits.', 'help.intro': 'A visual instrument: choose a source, shape its response, then play the dice.',
    'help.audioTitle': 'Choose the sound', 'help.audioBody': 'Mic for live sound; System Audio for Spotify or YouTube; File for audio and HLS playlists.',
    'help.visualTitle': 'Add an image', 'help.visualBody': 'Camera and Images/Symbols feed the visual material without replacing the audio source.',
    'help.controlsTitle': 'Shape the response', 'help.controlsBody': 'Sensitivity sets energy; Release sets the return to rest; Impacts targets attacks; Voice/Lead follows presence; Density controls detail.',
    'help.performTitle': 'Perform', 'help.performBody': 'Tap the dice or send the learned MIDI note. Every roll creates a reproducible seed.',
    'help.saveTitle': 'Save and project', 'help.saveBody': 'Load/Save stores or shares a state. Screen/Projector opens the suitable output; then use fullscreen.',
    'help.tipTitle': 'Quick setup', 'help.tipBody': 'Start from neutral. Lower Density for minimal forms; raise Impacts for drums; adjust Gate only for the mic.',
    'help.credits': 'CREDITS', 'help.launchCredits': 'LAUNCH SEVENTH MOON'
  },
  de: {
    'aria.closeHelp': 'Hilfe schließen', 'menu.help': 'HILFE', 'section.audioInputs': 'AUDIOEINGÄNGE', 'section.visualInputs': 'BILDEINGÄNGE',
    'help.title': 'Hilfe / Sprache / Credits.', 'help.intro': 'Ein visuelles Instrument: Quelle wählen, Reaktion formen und den Würfel spielen.',
    'help.audioTitle': 'Audio wählen', 'help.audioBody': 'Mikro für Live-Sound; Systemaudio für Spotify oder YouTube; Datei für Audio und HLS-Playlists.',
    'help.visualTitle': 'Bild hinzufügen', 'help.visualBody': 'Kamera und Bilder/Symbole speisen das Bildmaterial, ohne die Audioquelle zu ersetzen.',
    'help.controlsTitle': 'Reaktion formen', 'help.controlsBody': 'Empfindlichkeit steuert Energie; Ausklang die Rückkehr zur Ruhe; Impulse die Attacken; Stimme/Lead die Präsenz; Dichte die Details.',
    'help.performTitle': 'Spielen', 'help.performBody': 'Würfel antippen oder gelernte MIDI-Note senden. Jeder Wurf erzeugt einen reproduzierbaren Seed.',
    'help.saveTitle': 'Sichern und projizieren', 'help.saveBody': 'Laden/Speichern merkt oder teilt einen Zustand. Bildschirm/Projektor öffnet die Ausgabe; danach Vollbild nutzen.',
    'help.tipTitle': 'Schnellstart', 'help.tipBody': 'Neutral beginnen. Dichte für Minimalismus senken; Impulse für Drums erhöhen; Gate nur beim Mikro anpassen.',
    'help.credits': 'CREDITS', 'help.launchCredits': 'SEVENTH MOON STARTEN'
  },
  es: {
    'aria.closeHelp': 'Cerrar ayuda', 'menu.help': 'AYUDA', 'section.audioInputs': 'ENTRADAS DE AUDIO', 'section.visualInputs': 'ENTRADAS VISUALES',
    'help.title': 'Ayuda / idioma / créditos.', 'help.intro': 'Un instrumento visual: elige una fuente, modela su respuesta y toca el dado.',
    'help.audioTitle': 'Elegir el sonido', 'help.audioBody': 'Micro para directo; Sonido del sistema para Spotify o YouTube; Archivo para audio y playlists HLS.',
    'help.visualTitle': 'Añadir una imagen', 'help.visualBody': 'Cámara e Imágenes/Símbolos alimentan la materia visual sin sustituir la fuente de audio.',
    'help.controlsTitle': 'Modelar la respuesta', 'help.controlsBody': 'Sensibilidad regula energía; Release el retorno al reposo; Impactos los ataques; Voz/Lead la presencia; Densidad los detalles.',
    'help.performTitle': 'Tocar', 'help.performBody': 'Pulsa el dado o envía la nota MIDI aprendida. Cada tirada crea un seed reproducible.',
    'help.saveTitle': 'Guardar y proyectar', 'help.saveBody': 'Load/Save guarda o comparte un estado. Pantalla/Proyector abre la salida; después usa pantalla completa.',
    'help.tipTitle': 'Ajuste rápido', 'help.tipBody': 'Empieza en neutro. Baja Densidad para depurar; sube Impactos para batería; ajusta Gate solo con el micro.',
    'help.credits': 'CRÉDITOS', 'help.launchCredits': 'ABRIR SEVENTH MOON'
  },
  zh: {
    'aria.closeHelp': '关闭帮助', 'menu.help': '帮助', 'section.audioInputs': '音频输入', 'section.visualInputs': '视觉输入',
    'help.title': '帮助 / 语言 / 制作信息。', 'help.intro': '这是一件视觉乐器：选择输入，塑造响应，然后演奏骰子。',
    'help.audioTitle': '选择声音', 'help.audioBody': '麦克风用于现场；系统声音用于 Spotify 或 YouTube；文件用于音频和 HLS 播放列表。',
    'help.visualTitle': '加入图像', 'help.visualBody': '摄像头和图像/符号提供视觉素材，不会替换声音输入。',
    'help.controlsTitle': '塑造响应', 'help.controlsBody': '灵敏度控制能量；释放控制回落速度；冲击跟踪起音；人声/主奏跟踪存在感；密度控制细节量。',
    'help.performTitle': '演奏', 'help.performBody': '点击骰子或发送已学习的 MIDI 音符。每次生成都带有可复现的 seed。',
    'help.saveTitle': '保存与投影', 'help.saveBody': '载入/保存可记录或分享状态。屏幕/投影仪会打开合适的输出，然后使用全屏。',
    'help.tipTitle': '快速设置', 'help.tipBody': '从中性值开始。降低密度获得极简图形；提高冲击强化鼓点；门限只用于麦克风。',
    'help.credits': '制作信息', 'help.launchCredits': '启动 SEVENTH MOON'
  },
  ja: {
    'aria.closeHelp': 'ヘルプを閉じる', 'menu.help': 'ヘルプ', 'section.audioInputs': 'オーディオ入力', 'section.visualInputs': '映像入力',
    'help.title': 'ヘルプ / 言語 / クレジット。', 'help.intro': '音のための映像楽器です。入力を選び、反応を整え、ダイスを演奏します。',
    'help.audioTitle': '音を選ぶ', 'help.audioBody': 'ライブはマイク、Spotify・YouTube はシステム音声、音源と HLS はファイルを使います。',
    'help.visualTitle': '画像を加える', 'help.visualBody': 'カメラと画像/シンボルは、音声入力を保ったまま映像素材として使われます。',
    'help.controlsTitle': '反応を整える', 'help.controlsBody': '感度は全体、リリースは静止へ戻る速さ、インパクトはアタック、ボイス/リードは存在感、密度は細部を調整します。',
    'help.performTitle': '演奏する', 'help.performBody': 'ダイスをタップするか、学習した MIDI ノートを送信。各操作は再現可能な seed を作ります。',
    'help.saveTitle': '保存と投影', 'help.saveBody': 'ロード/セーブで状態を保存・共有。画面/プロジェクターで出力を開き、全画面にします。',
    'help.tipTitle': 'クイック設定', 'help.tipBody': '中立値から開始。密度を下げて簡潔に、インパクトを上げてドラムを強調。ゲートはマイク時のみ調整。',
    'help.credits': 'クレジット', 'help.launchCredits': 'SEVENTH MOON を起動'
  },
  ar: {
    'aria.closeHelp': 'إغلاق المساعدة', 'menu.help': 'المساعدة', 'section.audioInputs': 'مداخل الصوت', 'section.visualInputs': 'المداخل البصرية',
    'help.title': 'المساعدة / اللغة / الشكر.', 'help.intro': 'آلة بصرية: اختر مصدراً، شكّل استجابته، ثم اعزف بالنرد.',
    'help.audioTitle': 'اختر الصوت', 'help.audioBody': 'الميكروفون للبث المباشر؛ صوت النظام لـ Spotify أو YouTube؛ والملف للصوت وقوائم HLS.',
    'help.visualTitle': 'أضف صورة', 'help.visualBody': 'تغذي الكاميرا والصور/الرموز المادة البصرية من دون استبدال مصدر الصوت.',
    'help.controlsTitle': 'شكّل الاستجابة', 'help.controlsBody': 'الحساسية تضبط الطاقة؛ التحرير يضبط سرعة العودة للسكون؛ النبضات تلتقط الهجوم؛ الصوت/اللحن يتبع الحضور؛ والكثافة تنظم التفاصيل.',
    'help.performTitle': 'اعزف', 'help.performBody': 'المس النرد أو أرسل نغمة MIDI المتعلّمة. كل رمية تنشئ seed قابلاً للاستعادة.',
    'help.saveTitle': 'احفظ واعرض', 'help.saveBody': 'يحفظ Load/Save الحالة أو يشاركها. تفتح الشاشة/جهاز العرض الخرج المناسب؛ ثم استخدم ملء الشاشة.',
    'help.tipTitle': 'إعداد سريع', 'help.tipBody': 'ابدأ من الوضع المحايد. اخفض الكثافة للتبسيط؛ ارفع النبضات للطبول؛ واضبط البوابة مع الميكروفون فقط.',
    'help.credits': 'الشكر', 'help.launchCredits': 'تشغيل SEVENTH MOON'
  }
};

Object.entries(HELP_MESSAGES).forEach(([language, messages]) => {
  Object.assign(MESSAGES[language], messages);
});

export function normalizeLanguage(value) {
  const code = String(value || '').toLowerCase().split('-')[0];
  return LANGUAGE_OPTIONS.some((option) => option.code === code) ? code : 'fr';
}

export function languageMeta(value) {
  const code = normalizeLanguage(value);
  return LANGUAGE_OPTIONS.find((option) => option.code === code) || LANGUAGE_OPTIONS[0];
}

export function translate(language, key, variables = {}) {
  const code = normalizeLanguage(language);
  const template = MESSAGES[code]?.[key] ?? MESSAGES.fr[key] ?? key;
  return String(template).replace(/\{(\w+)\}/g, (_, name) => String(variables[name] ?? ''));
}

export function applyStaticTranslations(root, language) {
  root.querySelectorAll('[data-i18n]').forEach((element) => {
    element.textContent = translate(language, element.dataset.i18n);
  });
  root.querySelectorAll('[data-i18n-aria]').forEach((element) => {
    element.setAttribute('aria-label', translate(language, element.dataset.i18nAria));
  });
}

export function translationKeys(language) {
  return Object.keys(MESSAGES[normalizeLanguage(language)] || {});
}
