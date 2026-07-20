import './style.css';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { AudioEngine } from './audio.js';
import { GlitchEngine } from './engine.js';
import { MidiController } from './midi.js';
import { MidiMapping, midiNoteName } from './midi-map.js';
import { PresetLibrary } from './presets.js';

const DisplayOutput = registerPlugin('DisplayOutput');

const canvas = document.querySelector('#visual');
const dice = document.querySelector('#dice');
const sceneLabel = document.querySelector('#scene-label');
const sourceSheet = document.querySelector('#source-sheet');
const presetSheet = document.querySelector('#preset-sheet');
const sourceNote = document.querySelector('#source-note');
const closeSourceButton = document.querySelector('#close-source');
const micButton = document.querySelector('#mic-source');
const systemButton = document.querySelector('#system-source');
const fileButton = document.querySelector('#file-source');
const cameraButton = document.querySelector('#camera-source');
const demoButton = document.querySelector('#demo-source');
const fileInput = document.querySelector('#audio-file');
const symbolButton = document.querySelector('#symbol-source');
const symbolInput = document.querySelector('#symbol-file');
const symbolStatus = document.querySelector('#symbol-status');
const resetSymbolButton = document.querySelector('#reset-symbol');
const audioElement = document.querySelector('#playback');
const cameraElement = document.querySelector('#camera-feed');
const sensitivityInput = document.querySelector('#sensitivity');
const sensitivityValue = document.querySelector('#sensitivity-value');
const micGateInput = document.querySelector('#mic-gate');
const micGateValue = document.querySelector('#mic-gate-value');
const transientInput = document.querySelector('#transient');
const transientValue = document.querySelector('#transient-value');
const leadInput = document.querySelector('#lead');
const leadValue = document.querySelector('#lead-value');
const densityInput = document.querySelector('#density');
const densityValue = document.querySelector('#density-value');
const resolutionInput = document.querySelector('#resolution');
const colorsToggle = document.querySelector('#colors-toggle');
const colorsValue = document.querySelector('#colors-value');
const diceToggle = document.querySelector('#dice-toggle');
const diceValue = document.querySelector('#dice-value');
const displayOutputButton = document.querySelector('#display-output');
const displayOutputValue = document.querySelector('#display-output-value');
const creditButton = document.querySelector('#credit-button');
const settingsTab = document.querySelector('#settings-tab');
const archiveTab = document.querySelector('#archive-tab');
const settingsTabAlt = document.querySelector('#settings-tab-alt');
const archiveTabAlt = document.querySelector('#archive-tab-alt');
const midiLearnButton = document.querySelector('#midi-learn');
const midiChannelInput = document.querySelector('#midi-channel');
const midiNoteOutput = document.querySelector('#midi-note');
const midiStatus = document.querySelector('#midi-status');
const midiClearButton = document.querySelector('#midi-clear');
const closePresetsButton = document.querySelector('#close-presets');
const currentSeedOutput = document.querySelector('#current-seed');
const savePresetButton = document.querySelector('#save-preset');
const sharePresetButton = document.querySelector('#share-preset');
const importPresetButton = document.querySelector('#import-preset');
const presetFileInput = document.querySelector('#preset-file');
const presetList = document.querySelector('#preset-list');
const presetCount = document.querySelector('#preset-count');
const presetNote = document.querySelector('#preset-note');
const easterCredit = document.querySelector('#easter-credit');
const errorBox = document.querySelector('#error');

const DEFAULT_SETTINGS = {
  responseVersion: 9,
  sensitivity: 2.2,
  micGateDb: -50,
  transient: 1.9,
  lead: 1.5,
  density: 0.75,
  resolution: 'max',
  colors: false,
  showDice: true,
  midiChannel: 'any',
  midiNote: null
};

function loadSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem('gl1tch3r-settings') || '{}');
    const upgraded = { ...DEFAULT_SETTINGS, ...saved };
    if (saved.responseVersion !== DEFAULT_SETTINGS.responseVersion) {
      upgraded.responseVersion = DEFAULT_SETTINGS.responseVersion;
      if ((Number(saved.responseVersion) || 0) < 5) {
        upgraded.sensitivity = Math.max(Number(saved.sensitivity) || 0, DEFAULT_SETTINGS.sensitivity);
        upgraded.transient = DEFAULT_SETTINGS.transient;
        upgraded.lead = DEFAULT_SETTINGS.lead;
      }
      upgraded.colors = saved.colors ?? (saved.palette === 'vhs' || saved.palette === 'vintage');
    }
    return upgraded;
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

const settings = loadSettings();
const audio = new AudioEngine(audioElement);
const presetLibrary = new PresetLibrary();
const midiMapping = new MidiMapping({ channel: settings.midiChannel, note: settings.midiNote });
let engine;
let errorTimer;
let controlsTimer;
let pressTimer;
let canvasPressTimer;
let longPressed = false;
let activeSource = 'silent';
let midiConnection = 'idle';
let cameraStream = null;

function midiAssignmentText() {
  if (midiMapping.note === null) return 'AUCUNE NOTE ASSIGNÉE';
  const channel = midiMapping.channel === 'any' ? 'OMNI' : `CH ${String(midiMapping.channel).padStart(2, '0')}`;
  return `${channel} · ${midiNoteName(midiMapping.note)} / ${midiMapping.note}`;
}

function updateMidiUi() {
  midiChannelInput.value = String(midiMapping.channel);
  midiNoteOutput.value = midiMapping.note === null ? '—' : `${midiNoteName(midiMapping.note)} / ${midiMapping.note}`;
  midiClearButton.hidden = midiMapping.note === null;
  midiLearnButton.classList.toggle('is-learning', midiMapping.learning);
  midiLearnButton.textContent = midiMapping.learning ? 'ANNULER MIDI LEARN' : 'MIDI LEARN';
  if (midiMapping.learning) midiStatus.textContent = midiConnection === 'waiting' ? 'BRANCHEZ OU JOUEZ SUR VOTRE CONTRÔLEUR' : 'EN ATTENTE D’UNE NOTE ON';
  else midiStatus.textContent = midiConnection === 'error' ? 'MIDI INDISPONIBLE' : midiAssignmentText();
}

const midi = new MidiController(midiMapping, {
  onLearned: ({ channel, note }) => {
    settings.midiChannel = channel;
    settings.midiNote = note;
    persistSettings();
    updateMidiUi();
    randomize();
    if (navigator.vibrate) navigator.vibrate([14, 24, 14]);
  },
  onTrigger: () => randomize(),
  onStatus: ({ status, detail }) => {
    midiConnection = status;
    if (status === 'error' && detail) showError(detail);
    updateMidiUi();
  }
});

function persistSettings() {
  try { localStorage.setItem('gl1tch3r-settings', JSON.stringify(settings)); } catch { /* optional persistence */ }
}

function applySettings() {
  audio.setSensitivity(settings.sensitivity);
  audio.setMicrophoneGate(settings.micGateDb);
  audio.setResponse({ transient: settings.transient, lead: settings.lead });
  engine?.setOptions({
    density: settings.density,
    quality: settings.resolution,
    colors: settings.colors
  });
  sensitivityInput.value = settings.sensitivity;
  sensitivityValue.value = `${Number(settings.sensitivity).toFixed(1)}×`;
  micGateInput.value = settings.micGateDb;
  micGateValue.value = `${Math.round(Number(settings.micGateDb))} dB`;
  transientInput.value = settings.transient;
  transientValue.value = `${Number(settings.transient).toFixed(1)}×`;
  leadInput.value = settings.lead;
  leadValue.value = `${Number(settings.lead).toFixed(1)}×`;
  densityInput.value = settings.density;
  densityValue.value = `${Number(settings.density).toFixed(2)}×`;
  resolutionInput.value = settings.resolution;
  colorsToggle.setAttribute('aria-checked', String(Boolean(settings.colors)));
  colorsToggle.classList.toggle('is-active', Boolean(settings.colors));
  colorsValue.value = settings.colors ? 'ON' : 'OFF';
  diceToggle.setAttribute('aria-checked', String(Boolean(settings.showDice)));
  diceToggle.classList.toggle('is-active', Boolean(settings.showDice));
  diceValue.value = settings.showDice ? 'SHOW' : 'HIDE';
  syncDiceVisibility();
  midiMapping.setChannel(settings.midiChannel);
  midiMapping.setNote(settings.midiNote);
  updateMidiUi();
}

function syncDiceVisibility() {
  const visible = Boolean(settings.showDice);
  dice.classList.toggle('is-hidden', !visible);
  dice.setAttribute('aria-hidden', String(!visible));
  dice.tabIndex = visible ? 0 : -1;
}

function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.add('is-visible');
  clearTimeout(errorTimer);
  errorTimer = setTimeout(() => errorBox.classList.remove('is-visible'), 6200);
}

function scheduleControlsHide() {
  clearTimeout(controlsTimer);
  if (!sourceSheet.hidden || !presetSheet.hidden) return;
  controlsTimer = setTimeout(() => {
    sceneLabel.classList.remove('is-visible');
  }, 5000);
}

function revealControls() {
  syncDiceVisibility();
  if (sceneLabel.textContent) sceneLabel.classList.add('is-visible');
  scheduleControlsHide();
}

function hideSourceSheet() {
  sourceSheet.hidden = true;
  engine?.start();
  revealControls();
  if (settings.showDice) setTimeout(() => dice.focus({ preventScroll: true }), 280);
}

function showSourceSheet(message) {
  clearTimeout(controlsTimer);
  engine?.stop();
  presetSheet.hidden = true;
  syncDiceVisibility();
  if (message) sourceNote.textContent = message;
  sourceSheet.hidden = false;
  refreshDisplayOutput();
}

async function refreshDisplayOutput() {
  if (!displayOutputButton || !displayOutputValue) return;
  if (Capacitor.getPlatform() !== 'android') {
    const extended = Boolean(window.screen?.isExtended);
    displayOutputValue.value = extended ? 'ÉTENDU' : 'MIROIR OS';
    displayOutputButton.classList.toggle('is-active', extended);
    return;
  }
  try {
    const status = await DisplayOutput.getStatus();
    const count = Math.max(0, Number(status.externalDisplays) || 0);
    displayOutputValue.value = count > 0 ? `CONNECTÉ · ${count}` : 'WI-FI DISPLAY';
    displayOutputButton.classList.toggle('is-active', count > 0);
  } catch {
    displayOutputValue.value = 'WI-FI DISPLAY';
    displayOutputButton.classList.remove('is-active');
  }
}

function currentPresetRecord() {
  if (!engine) throw new Error('Le moteur graphique n’est pas prêt.');
  return presetLibrary.create(engine.exportPreset(), settings, engine.exportInputSnapshot());
}

function loadSnapshot(dataUrl) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Matière visuelle du seed illisible.'));
    image.src = dataUrl;
  });
}

function renderPresetLibrary() {
  const records = presetLibrary.list();
  presetCount.value = `${records.length} SEED${records.length > 1 ? 'S' : ''}`;
  presetList.replaceChildren();
  if (!records.length) {
    const empty = document.createElement('p');
    empty.className = 'preset-empty';
    empty.textContent = 'AUCUN SEED SAUVEGARDÉ';
    presetList.append(empty);
    return;
  }
  records.forEach((record) => {
    const row = document.createElement('div');
    row.className = 'preset-row';
    const load = document.createElement('button');
    load.type = 'button';
    load.className = 'preset-load';
    const id = document.createElement('span');
    id.textContent = record.id;
    const date = document.createElement('small');
    date.textContent = new Date(record.savedAt).toLocaleString('fr-FR', {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    });
    load.append(id, date);
    load.setAttribute('aria-label', `Charger le seed ${record.id}`);
    load.addEventListener('click', () => {
      loadPresetRecord(record).catch((error) => showError(error?.message || 'Chargement impossible.'));
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'preset-delete';
    remove.textContent = 'DELETE';
    remove.setAttribute('aria-label', `Supprimer le seed ${record.id}`);
    remove.addEventListener('click', () => {
      presetLibrary.remove(record.id);
      renderPresetLibrary();
      presetNote.textContent = `${record.id} SUPPRIMÉ`;
    });
    row.append(load, remove);
    presetList.append(row);
  });
}

function showPresetSheet() {
  if (!engine) return;
  clearTimeout(controlsTimer);
  engine.stop();
  sourceSheet.hidden = true;
  currentSeedOutput.value = engine.describe().id;
  presetNote.textContent = 'LOAD REPRODUIT LE SEED, SES RÉGLAGES ET SA MATIÈRE VISUELLE';
  renderPresetLibrary();
  presetSheet.hidden = false;
}

function hidePresetSheet() {
  presetSheet.hidden = true;
  engine?.start();
  revealControls();
  if (settings.showDice) setTimeout(() => dice.focus({ preventScroll: true }), 280);
}

async function loadPresetRecord(record) {
  const presetSettings = record.settings || {};
  ['sensitivity', 'micGateDb', 'transient', 'lead', 'density', 'resolution', 'colors'].forEach((key) => {
    if (presetSettings[key] !== undefined) settings[key] = presetSettings[key];
  });
  applySettings();
  stopCamera();
  if (record.inputSnapshot) {
    engine.setSymbolSources([await loadSnapshot(record.inputSnapshot)]);
    symbolStatus.textContent = 'MATIÈRE DU SEED / NIVEAUX DE GRIS';
    resetSymbolButton.hidden = false;
  } else {
    engine.resetSymbolSource();
    symbolStatus.textContent = 'MOTIF PROCÉDURAL / DÉFAUT';
    resetSymbolButton.hidden = true;
  }
  const info = engine.loadPreset(record.engine);
  persistSettings();
  easterCredit.hidden = !info.easterEgg;
  currentSeedOutput.value = info.id;
  hidePresetSheet();
  revealLabel(info);
  if (navigator.vibrate) navigator.vibrate([18, 22, 18]);
}

function labelFor(info) {
  if (info.easterEgg) return '07 / SEVENTH MOON';
  return `ID / ${info.id}`;
}

function revealLabel(info) {
  sceneLabel.textContent = labelFor(info);
  revealControls();
}

function randomize() {
  if (!engine) return;
  easterCredit.hidden = true;
  revealControls();
  dice.classList.add('is-rolling');
  const info = engine.randomize();
  currentSeedOutput.value = info.id;
  revealLabel(info);
  if (navigator.vibrate) navigator.vibrate(14);
  setTimeout(() => dice.classList.remove('is-rolling'), 170);
}

function rollDice() {
  randomize();
}

function activateCredits() {
  if (!engine) return;
  sourceSheet.hidden = true;
  presetSheet.hidden = true;
  engine.start();
  easterCredit.hidden = false;
  const info = engine.activateEasterEgg();
  currentSeedOutput.value = info.id;
  revealLabel(info);
  if (navigator.vibrate) navigator.vibrate([18, 22, 18, 22, 36]);
}

function currentInfo() {
  return engine.describe();
}

function setActiveSource(source) {
  activeSource = source;
  [micButton, systemButton, fileButton, demoButton].forEach((button) => button.classList.remove('is-active'));
  if (source === 'microphone') micButton.classList.add('is-active');
  if (source === 'system') systemButton.classList.add('is-active');
  if (source === 'file') fileButton.classList.add('is-active');
  if (source === 'silent') demoButton.classList.add('is-active');
}

async function selectMicrophone() {
  micButton.disabled = true;
  sourceNote.textContent = 'OUVERTURE DU MICROPHONE…';
  try {
    await audio.useMicrophone();
    setActiveSource('microphone');
    hideSourceSheet();
    revealLabel(currentInfo());
  } catch (error) {
    const reason = error?.name === 'NotAllowedError'
      ? 'Autorisation microphone refusée par Android.'
      : 'Microphone indisponible. Vérifiez qu’aucune autre app ne le monopolise.';
    sourceNote.textContent = reason;
    showError(`${reason}${error?.message ? ` — ${error.message}` : ''}`);
  } finally {
    micButton.disabled = false;
  }
}

async function selectSystemPlayback() {
  systemButton.disabled = true;
  sourceNote.textContent = audio.isAndroid
    ? 'Android va demander de partager l’écran. GL1TCH3R ne conserve aucune image : seul le son autorisé est analysé.'
    : 'Choisissez un onglet ou un écran et activez « partager l’audio ».';
  try {
    await audio.useSystemPlayback();
    setActiveSource('system');
    hideSourceSheet();
    revealLabel(currentInfo());
  } catch (error) {
    const message = error?.message || 'La capture du son système a été annulée.';
    sourceNote.textContent = message;
    showError(message);
  } finally {
    systemButton.disabled = false;
  }
}

async function selectFile(files) {
  sourceNote.textContent = 'CHARGEMENT DU FICHIER OU DE LA PLAYLIST HLS…';
  try {
    const info = await audio.useFiles(files);
    setActiveSource('file');
    hideSourceSheet();
    revealLabel(currentInfo());
    sourceNote.textContent = info.hls ? `${info.name} · PLAYLIST HLS ACTIVE` : `${info.name} · LECTURE EN BOUCLE`;
  } catch (error) {
    sourceNote.textContent = 'Ce fichier ou cette playlist ne peut pas être lu sur cet appareil.';
    showError(error?.message || 'Impossible de lire ce fichier.');
  }
}

function stopCamera() {
  cameraStream?.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  cameraElement.pause();
  cameraElement.srcObject = null;
  engine?.clearCameraSource();
  cameraButton.classList.remove('is-active');
  cameraButton.querySelector('small').textContent = 'IMAGE LIVE / SON CONSERVÉ';
}

async function selectCamera() {
  if (cameraStream) {
    stopCamera();
    sourceNote.textContent = 'Caméra arrêtée. Les visuels restent pilotés par la source audio active.';
    hideSourceSheet();
    revealLabel(currentInfo());
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    showError('Caméra indisponible sur cet appareil.');
    return;
  }
  cameraButton.disabled = true;
  sourceNote.textContent = 'OUVERTURE DE LA CAMÉRA ARRIÈRE…';
  try {
    const constraints = {
      audio: false,
      video: {
        facingMode: { ideal: 'environment' },
        width: { ideal: 640, max: 960 },
        height: { ideal: 480, max: 720 },
        frameRate: { ideal: 24, max: 30 }
      }
    };
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia(constraints);
    } catch (error) {
      if (error?.name !== 'OverconstrainedError') throw error;
      cameraStream = await navigator.mediaDevices.getUserMedia({ audio: false, video: true });
    }
    cameraElement.srcObject = cameraStream;
    await cameraElement.play();
    engine?.setCameraSource(cameraElement);
    cameraButton.classList.add('is-active');
    cameraButton.querySelector('small').textContent = 'ACTIVE · TOUCHER POUR COUPER';
    hideSourceSheet();
    easterCredit.hidden = true;
    revealLabel(engine.randomize());
  } catch (error) {
    stopCamera();
    const reason = error?.name === 'NotAllowedError'
      ? 'Autorisation caméra refusée par Android.'
      : 'Impossible d’ouvrir la caméra.';
    sourceNote.textContent = reason;
    showError(`${reason}${error?.message ? ` — ${error.message}` : ''}`);
  } finally {
    cameraButton.disabled = false;
  }
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Image illisible : ${file.name}`));
    };
    image.src = url;
  });
}

async function selectSymbols(files) {
  const selected = [...files].slice(0, 8);
  if (!selected.length || !engine) return;
  symbolButton.disabled = true;
  symbolStatus.textContent = 'CONVERSION N&B…';
  try {
    const images = await Promise.all(selected.map(loadImage));
    const count = engine.setSymbolSources(images);
    symbolStatus.textContent = `${count} MOTIF${count > 1 ? 'S' : ''} / NIVEAUX DE GRIS`;
    resetSymbolButton.hidden = false;
    easterCredit.hidden = true;
    const info = engine.randomize();
    revealLabel(info);
  } catch (error) {
    symbolStatus.textContent = 'IMPORT IMPOSSIBLE';
    showError(error?.message || 'Impossible de convertir cette image.');
  } finally {
    symbolButton.disabled = false;
  }
}

audio.onNativeState = ({ state, message, source }) => {
  if (state === 'error') {
    audio.useSilent();
    setActiveSource('silent');
    const fallback = source === 'microphone' ? 'La capture du microphone a échoué.' : 'La capture du son système a échoué.';
    showSourceSheet(message || fallback);
    showError(message || fallback);
  }
  if (state === 'stopped' && activeSource === source) {
    setActiveSource('silent');
    sourceNote.textContent = message || 'Capture du son système arrêtée.';
  }
};

micButton.addEventListener('click', selectMicrophone);
systemButton.addEventListener('click', selectSystemPlayback);
fileButton.addEventListener('click', () => fileInput.click());
cameraButton.addEventListener('click', selectCamera);
fileInput.addEventListener('change', () => {
  const files = Array.from(fileInput.files || []);
  if (files.length) selectFile(files);
  fileInput.value = '';
});
symbolButton.addEventListener('click', () => symbolInput.click());
symbolInput.addEventListener('change', () => {
  selectSymbols(symbolInput.files);
  symbolInput.value = '';
});
resetSymbolButton.addEventListener('click', () => {
  engine?.resetSymbolSource();
  symbolStatus.textContent = 'MOTIF PROCÉDURAL / DÉFAUT';
  resetSymbolButton.hidden = true;
});
demoButton.addEventListener('click', () => {
  audio.useSilent();
  setActiveSource('silent');
  sourceNote.textContent = 'Image fixe. Choisissez une source pour piloter le mouvement et la lumière.';
  hideSourceSheet();
  revealLabel(currentInfo());
});
closeSourceButton.addEventListener('click', hideSourceSheet);
closePresetsButton.addEventListener('click', hidePresetSheet);
settingsTab.addEventListener('click', () => showSourceSheet());
archiveTab.addEventListener('click', showPresetSheet);
settingsTabAlt.addEventListener('click', () => showSourceSheet());
archiveTabAlt.addEventListener('click', showPresetSheet);
creditButton.addEventListener('click', activateCredits);
savePresetButton.addEventListener('click', () => {
  try {
    const record = presetLibrary.save(currentPresetRecord());
    renderPresetLibrary();
    presetNote.textContent = `${record.id} SAUVEGARDÉ`;
    if (navigator.vibrate) navigator.vibrate(16);
  } catch (error) {
    showError(error?.message || 'Sauvegarde impossible.');
  }
});
sharePresetButton.addEventListener('click', async () => {
  sharePresetButton.disabled = true;
  try {
    const record = presetLibrary.save(currentPresetRecord());
    renderPresetLibrary();
    await presetLibrary.share(record);
    presetNote.textContent = `${record.id} PRÊT À PARTAGER`;
  } catch (error) {
    if (error?.name !== 'AbortError') showError(error?.message || 'Partage impossible.');
  } finally {
    sharePresetButton.disabled = false;
  }
});
importPresetButton.addEventListener('click', () => presetFileInput.click());
presetFileInput.addEventListener('change', async () => {
  const [file] = presetFileInput.files;
  presetFileInput.value = '';
  if (!file) return;
  try {
    const record = presetLibrary.import(await file.text());
    renderPresetLibrary();
    presetNote.textContent = `${record.id} IMPORTÉ`;
    await loadPresetRecord(record);
  } catch (error) {
    showError(error?.message || 'Import impossible.');
  }
});

sensitivityInput.addEventListener('input', () => {
  settings.sensitivity = Number(sensitivityInput.value);
  sensitivityValue.value = `${settings.sensitivity.toFixed(1)}×`;
  audio.setSensitivity(settings.sensitivity);
  persistSettings();
});

micGateInput.addEventListener('input', () => {
  settings.micGateDb = Number(micGateInput.value);
  micGateValue.value = `${Math.round(settings.micGateDb)} dB`;
  audio.setMicrophoneGate(settings.micGateDb);
  persistSettings();
});

transientInput.addEventListener('input', () => {
  settings.transient = Number(transientInput.value);
  transientValue.value = `${settings.transient.toFixed(1)}×`;
  audio.setResponse({ transient: settings.transient });
  persistSettings();
});

leadInput.addEventListener('input', () => {
  settings.lead = Number(leadInput.value);
  leadValue.value = `${settings.lead.toFixed(1)}×`;
  audio.setResponse({ lead: settings.lead });
  persistSettings();
});

densityInput.addEventListener('input', () => {
  settings.density = Number(densityInput.value);
  densityValue.value = `${settings.density.toFixed(2)}×`;
  engine?.setOptions({ density: settings.density });
  persistSettings();
});

resolutionInput.addEventListener('change', () => {
  settings.resolution = resolutionInput.value;
  engine?.setOptions({ quality: settings.resolution });
  persistSettings();
});

colorsToggle.addEventListener('click', () => {
  settings.colors = !settings.colors;
  colorsToggle.setAttribute('aria-checked', String(settings.colors));
  colorsToggle.classList.toggle('is-active', settings.colors);
  colorsValue.value = settings.colors ? 'ON' : 'OFF';
  engine?.setOptions({ colors: settings.colors });
  persistSettings();
});

diceToggle.addEventListener('click', () => {
  settings.showDice = !settings.showDice;
  diceToggle.setAttribute('aria-checked', String(settings.showDice));
  diceToggle.classList.toggle('is-active', settings.showDice);
  diceValue.value = settings.showDice ? 'SHOW' : 'HIDE';
  syncDiceVisibility();
  persistSettings();
});

displayOutputButton.addEventListener('click', async () => {
  if (Capacitor.getPlatform() === 'android') {
    sourceNote.textContent = 'Choisissez un écran sans fil. Une sortie filaire ne fonctionne que sur les appareils Android qui la prennent matériellement en charge.';
    try {
      await DisplayOutput.openSettings();
    } catch (error) {
      showError(error?.message || 'Réglages de diffusion indisponibles sur cet appareil.');
    }
    return;
  }
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    sourceNote.textContent = 'Placez cette fenêtre sur l’écran ou le vidéoprojecteur, puis utilisez le mode plein écran.';
  } catch {
    showError('Le plein écran est indisponible. Utilisez le mirroring ou l’écran étendu du système.');
  }
  refreshDisplayOutput();
});

midiLearnButton.addEventListener('click', async () => {
  if (midiMapping.learning) {
    midi.cancelLearn();
    updateMidiUi();
    return;
  }
  try {
    await midi.learn();
    updateMidiUi();
  } catch (error) {
    showError(error?.message || 'Impossible d’ouvrir l’entrée MIDI.');
  }
});

midiChannelInput.addEventListener('change', () => {
  const channel = midiChannelInput.value === 'any' ? 'any' : Number(midiChannelInput.value);
  midiMapping.setChannel(channel);
  settings.midiChannel = midiMapping.channel;
  persistSettings();
  updateMidiUi();
});

midiClearButton.addEventListener('click', () => {
  midiMapping.clear();
  settings.midiNote = null;
  persistSettings();
  updateMidiUi();
});

dice.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  revealControls();
  longPressed = false;
  dice.setPointerCapture?.(event.pointerId);
  pressTimer = setTimeout(() => {
    longPressed = true;
    if (navigator.vibrate) navigator.vibrate([18, 35, 18]);
    showSourceSheet('Réglez la source, les impacts, la voix/lead, la densité ou la résolution.');
  }, 650);
});

dice.addEventListener('pointerup', () => {
  clearTimeout(pressTimer);
  if (!longPressed) rollDice();
});

dice.addEventListener('pointercancel', () => clearTimeout(pressTimer));
dice.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  showSourceSheet('Réglez la source, les impacts, la voix/lead, la densité ou la résolution.');
});

canvas.addEventListener('pointerdown', () => {
  revealControls();
  clearTimeout(canvasPressTimer);
  canvasPressTimer = setTimeout(() => {
    if (navigator.vibrate) navigator.vibrate([18, 35, 18]);
    showSourceSheet('Appui long sur l’écran : accès aux réglages, même lorsque le dé est masqué.');
  }, 750);
});
canvas.addEventListener('pointerup', () => clearTimeout(canvasPressTimer));
canvas.addEventListener('pointercancel', () => clearTimeout(canvasPressTimer));

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' && sourceSheet.hidden) {
    event.preventDefault();
    randomize();
  } else if (event.key.toLowerCase() === 's') {
    showSourceSheet('Réglez la source, les impacts, la voix/lead, la densité ou la résolution.');
  } else if (event.key.toLowerCase() === 'f') {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  } else if (event.key === 'Escape' && (!sourceSheet.hidden || !presetSheet.hidden)) {
    if (!presetSheet.hidden) hidePresetSheet();
    else hideSourceSheet();
  }
});

canvas.addEventListener('dblclick', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
});

document.addEventListener('visibilitychange', () => {
  if (!engine) return;
  if (document.hidden) {
    engine.stop();
    cameraStream?.getVideoTracks().forEach((track) => { track.enabled = false; });
    cameraElement.pause();
  } else {
    cameraStream?.getVideoTracks().forEach((track) => { track.enabled = true; });
    if (cameraStream) cameraElement.play().catch(() => {});
    if (sourceSheet.hidden && presetSheet.hidden) engine.start();
    refreshDisplayOutput();
  }
});

window.addEventListener('pagehide', stopCamera);

systemButton.hidden = !audio.canCaptureSystem();
if (!audio.isAndroid) {
  systemButton.querySelector('small').textContent = 'ONGLET / ÉCRAN PARTAGÉ';
}

try {
  engine = new GlitchEngine(canvas, audio);
  const easterLogo = new Image();
  easterLogo.onload = () => engine?.setEasterEggLogo(easterLogo);
  easterLogo.src = '/logo.png';
  applySettings();
  persistSettings();
  currentSeedOutput.value = engine.describe().id;
  if (sourceSheet.hidden && presetSheet.hidden) engine.start();
  if (audio.isAndroid || midiMapping.note !== null) midi.start().catch(() => {});
  if (import.meta.env.DEV || location.hostname === 'localhost') {
    window.__GL1TCH3R_TEST__ = { audio, engine, midi, midiMapping };
  }
  refreshDisplayOutput();
} catch (error) {
  sourceSheet.hidden = true;
  dice.hidden = true;
  showError(error?.message || 'Le moteur graphique ne peut pas démarrer.');
}

if (import.meta.env.PROD && 'serviceWorker' in navigator && !window.Capacitor?.isNativePlatform?.()) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
