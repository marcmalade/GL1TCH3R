import './style.css';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { AudioEngine } from './audio.js';
import { GlitchEngine } from './engine.js';
import { MidiController } from './midi.js';
import { MidiMapping, midiNoteName } from './midi-map.js';
import { PresetLibrary } from './presets.js';
import { applyStaticTranslations, languageMeta, normalizeLanguage, translate } from './i18n.js';

const DisplayOutput = registerPlugin('DisplayOutput');

const canvas = document.querySelector('#visual');
const dice = document.querySelector('#dice');
const sceneLabel = document.querySelector('#scene-label');
const sourceSheet = document.querySelector('#source-sheet');
const presetSheet = document.querySelector('#preset-sheet');
const helpSheet = document.querySelector('#help-sheet');
const sourceNote = document.querySelector('#source-note');
const closeSourceButton = document.querySelector('#close-source');
const closeHelpButton = document.querySelector('#close-help');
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
const releaseInput = document.querySelector('#release');
const releaseValue = document.querySelector('#release-value');
const micGateInput = document.querySelector('#mic-gate');
const micGateValue = document.querySelector('#mic-gate-value');
const transientInput = document.querySelector('#transient');
const transientValue = document.querySelector('#transient-value');
const leadInput = document.querySelector('#lead');
const leadValue = document.querySelector('#lead-value');
const densityInput = document.querySelector('#density');
const densityValue = document.querySelector('#density-value');
const resolutionInput = document.querySelector('#resolution');
const languageInput = document.querySelector('#language');
const colorsToggle = document.querySelector('#colors-toggle');
const colorsValue = document.querySelector('#colors-value');
const diceToggle = document.querySelector('#dice-toggle');
const diceValue = document.querySelector('#dice-value');
const displayOutputButton = document.querySelector('#display-output');
const displayOutputValue = document.querySelector('#display-output-value');
const creditButton = document.querySelector('#credit-button');
const settingsTab = document.querySelector('#settings-tab');
const archiveTab = document.querySelector('#archive-tab');
const helpTab = document.querySelector('#help-tab');
const settingsTabAlt = document.querySelector('#settings-tab-alt');
const archiveTabAlt = document.querySelector('#archive-tab-alt');
const helpTabAlt = document.querySelector('#help-tab-alt');
const settingsTabHelp = document.querySelector('#settings-tab-help');
const archiveTabHelp = document.querySelector('#archive-tab-help');
const helpTabHelp = document.querySelector('#help-tab-help');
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
  responseVersion: 11,
  sensitivity: 2.2,
  micGateDb: -50,
  releaseMs: 160,
  transient: 1.9,
  lead: 1.5,
  density: 0.75,
  resolution: 'max',
  language: normalizeLanguage(globalThis.navigator?.language),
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

function tr(key, variables) {
  return translate(settings.language, key, variables);
}

function applyLanguage() {
  const meta = languageMeta(settings.language);
  settings.language = meta.code;
  document.documentElement.lang = meta.code;
  document.documentElement.dir = meta.direction;
  applyStaticTranslations(document, meta.code);
  languageInput.value = meta.code;
  cameraButton.querySelector('small').textContent = tr(cameraStream ? 'source.cameraActive' : 'source.cameraHint');
  if (engine?.customSymbols) {
    const count = engine.symbolPatterns.length;
    symbolStatus.textContent = tr('status.symbolCount', { count, plural: count > 1 ? 'S' : '' });
  } else {
    symbolStatus.textContent = tr('symbol.procedural');
  }
}

function midiAssignmentText() {
  if (midiMapping.note === null) return tr('midi.none');
  const channel = midiMapping.channel === 'any' ? tr('midi.omni') : `CH ${String(midiMapping.channel).padStart(2, '0')}`;
  return `${channel} · ${midiNoteName(midiMapping.note)} / ${midiMapping.note}`;
}

function updateMidiUi() {
  midiChannelInput.value = String(midiMapping.channel);
  midiNoteOutput.value = midiMapping.note === null ? '—' : `${midiNoteName(midiMapping.note)} / ${midiMapping.note}`;
  midiClearButton.hidden = midiMapping.note === null;
  midiLearnButton.classList.toggle('is-learning', midiMapping.learning);
  midiLearnButton.textContent = tr(midiMapping.learning ? 'midi.cancel' : 'midi.learn');
  if (midiMapping.learning) midiStatus.textContent = tr(midiConnection === 'waiting' ? 'midi.connect' : 'midi.waiting');
  else midiStatus.textContent = midiConnection === 'error' ? tr('midi.unavailable') : midiAssignmentText();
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
  applyLanguage();
  audio.setSensitivity(settings.sensitivity);
  audio.setMicrophoneGate(settings.micGateDb);
  audio.setRelease(settings.releaseMs);
  audio.setResponse({ transient: settings.transient, lead: settings.lead });
  engine?.setOptions({
    density: settings.density,
    quality: settings.resolution,
    colors: settings.colors
  });
  sensitivityInput.value = settings.sensitivity;
  sensitivityValue.value = `${Number(settings.sensitivity).toFixed(1)}×`;
  releaseInput.value = settings.releaseMs;
  releaseValue.value = `${Math.round(Number(settings.releaseMs))} ms`;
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
  colorsValue.value = tr(settings.colors ? 'toggle.on' : 'toggle.off');
  diceToggle.setAttribute('aria-checked', String(Boolean(settings.showDice)));
  diceToggle.classList.toggle('is-active', Boolean(settings.showDice));
  diceValue.value = tr(settings.showDice ? 'toggle.show' : 'toggle.hide');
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
  if (!sourceSheet.hidden || !presetSheet.hidden || !helpSheet.hidden) return;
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
  helpSheet.hidden = true;
  syncDiceVisibility();
  if (message) sourceNote.textContent = message;
  sourceSheet.hidden = false;
  refreshDisplayOutput();
}

async function refreshDisplayOutput() {
  if (!displayOutputButton || !displayOutputValue) return;
  if (Capacitor.getPlatform() !== 'android') {
    const extended = Boolean(window.screen?.isExtended);
    displayOutputValue.value = extended ? 'EXTENDED' : 'OS MIRROR';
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
  presetCount.value = tr('status.noSavedSeeds', { count: records.length, plural: records.length > 1 ? 'S' : '' });
  presetList.replaceChildren();
  if (!records.length) {
    const empty = document.createElement('p');
    empty.className = 'preset-empty';
    empty.textContent = tr('library.empty');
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
    date.textContent = new Date(record.savedAt).toLocaleString(languageMeta(settings.language).locale, {
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit'
    });
    load.append(id, date);
    load.setAttribute('aria-label', tr('status.loadSeed', { id: record.id }));
    load.addEventListener('click', () => {
      loadPresetRecord(record).catch((error) => showError(error?.message || tr('status.loadError')));
    });
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'preset-delete';
    remove.textContent = tr('library.delete');
    remove.setAttribute('aria-label', tr('status.deleteSeed', { id: record.id }));
    remove.addEventListener('click', () => {
      presetLibrary.remove(record.id);
      renderPresetLibrary();
      presetNote.textContent = tr('status.deleted', { id: record.id });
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
  helpSheet.hidden = true;
  currentSeedOutput.value = engine.describe().id;
  presetNote.textContent = tr('library.reproduce');
  renderPresetLibrary();
  presetSheet.hidden = false;
}

function hidePresetSheet() {
  presetSheet.hidden = true;
  engine?.start();
  revealControls();
  if (settings.showDice) setTimeout(() => dice.focus({ preventScroll: true }), 280);
}

function showHelpSheet() {
  clearTimeout(controlsTimer);
  engine?.stop();
  sourceSheet.hidden = true;
  presetSheet.hidden = true;
  helpSheet.hidden = false;
}

function hideHelpSheet() {
  helpSheet.hidden = true;
  engine?.start();
  revealControls();
  if (settings.showDice) setTimeout(() => dice.focus({ preventScroll: true }), 280);
}

async function loadPresetRecord(record) {
  const presetSettings = record.settings || {};
  ['sensitivity', 'micGateDb', 'releaseMs', 'transient', 'lead', 'density', 'resolution', 'colors'].forEach((key) => {
    if (presetSettings[key] !== undefined) settings[key] = presetSettings[key];
  });
  applySettings();
  stopCamera();
  if (record.inputSnapshot) {
    engine.setSymbolSources([await loadSnapshot(record.inputSnapshot)]);
    symbolStatus.textContent = tr('status.seedMaterial');
    resetSymbolButton.hidden = false;
  } else {
    engine.resetSymbolSource();
    symbolStatus.textContent = tr('symbol.procedural');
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
  helpSheet.hidden = true;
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
  sourceNote.textContent = tr('status.openMicrophone');
  try {
    await audio.useMicrophone();
    setActiveSource('microphone');
    hideSourceSheet();
    revealLabel(currentInfo());
  } catch (error) {
    const reason = error?.name === 'NotAllowedError'
      ? tr('status.micDenied')
      : tr('status.micUnavailable');
    sourceNote.textContent = reason;
    showError(`${reason}${error?.message ? ` — ${error.message}` : ''}`);
  } finally {
    micButton.disabled = false;
  }
}

async function selectSystemPlayback() {
  systemButton.disabled = true;
  sourceNote.textContent = audio.isAndroid
    ? tr('status.systemAndroid')
    : tr('status.systemDesktop');
  try {
    await audio.useSystemPlayback();
    setActiveSource('system');
    hideSourceSheet();
    revealLabel(currentInfo());
  } catch (error) {
    const message = error?.message || tr('status.systemCancelled');
    sourceNote.textContent = message;
    showError(message);
  } finally {
    systemButton.disabled = false;
  }
}

async function selectFile(files) {
  sourceNote.textContent = tr('status.fileLoading');
  try {
    const info = await audio.useFiles(files);
    setActiveSource('file');
    hideSourceSheet();
    revealLabel(currentInfo());
    sourceNote.textContent = tr(info.hls ? 'status.hlsActive' : 'status.loopPlayback', { name: info.name });
  } catch (error) {
    sourceNote.textContent = tr('status.fileUnreadable');
    showError(error?.message || tr('status.fileReadError'));
  }
}

function stopCamera() {
  cameraStream?.getTracks().forEach((track) => track.stop());
  cameraStream = null;
  cameraElement.pause();
  cameraElement.srcObject = null;
  engine?.clearCameraSource();
  cameraButton.classList.remove('is-active');
  cameraButton.querySelector('small').textContent = tr('source.cameraHint');
}

async function selectCamera() {
  if (cameraStream) {
    stopCamera();
    sourceNote.textContent = tr('status.cameraStopped');
    hideSourceSheet();
    revealLabel(currentInfo());
    return;
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    showError(tr('status.cameraUnavailable'));
    return;
  }
  cameraButton.disabled = true;
  sourceNote.textContent = tr('status.cameraOpening');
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
    cameraButton.querySelector('small').textContent = tr('source.cameraActive');
    hideSourceSheet();
    easterCredit.hidden = true;
    revealLabel(engine.randomize());
  } catch (error) {
    stopCamera();
    const reason = error?.name === 'NotAllowedError'
      ? tr('status.cameraDenied')
      : tr('status.cameraError');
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
  symbolStatus.textContent = tr('status.symbolConversion');
  try {
    const images = await Promise.all(selected.map(loadImage));
    const count = engine.setSymbolSources(images);
    symbolStatus.textContent = tr('status.symbolCount', { count, plural: count > 1 ? 'S' : '' });
    resetSymbolButton.hidden = false;
    easterCredit.hidden = true;
    const info = engine.randomize();
    revealLabel(info);
  } catch (error) {
    symbolStatus.textContent = tr('status.importFailed');
    showError(error?.message || tr('status.imageConvertError'));
  } finally {
    symbolButton.disabled = false;
  }
}

audio.onNativeState = ({ state, message, source }) => {
  if (state === 'error') {
    audio.useSilent();
    setActiveSource('silent');
    const fallback = source === 'microphone' ? tr('status.micUnavailable') : tr('status.systemCancelled');
    showSourceSheet(message || fallback);
    showError(message || fallback);
  }
  if (state === 'stopped' && activeSource === source) {
    setActiveSource('silent');
    sourceNote.textContent = message || tr('status.systemCancelled');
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
  symbolStatus.textContent = tr('symbol.procedural');
  resetSymbolButton.hidden = true;
});
demoButton.addEventListener('click', () => {
  audio.useSilent();
  setActiveSource('silent');
  sourceNote.textContent = tr('status.fixedImage');
  hideSourceSheet();
  revealLabel(currentInfo());
});
closeSourceButton.addEventListener('click', hideSourceSheet);
closePresetsButton.addEventListener('click', hidePresetSheet);
closeHelpButton.addEventListener('click', hideHelpSheet);
settingsTab.addEventListener('click', () => showSourceSheet());
archiveTab.addEventListener('click', showPresetSheet);
helpTab.addEventListener('click', showHelpSheet);
settingsTabAlt.addEventListener('click', () => showSourceSheet());
archiveTabAlt.addEventListener('click', showPresetSheet);
helpTabAlt.addEventListener('click', showHelpSheet);
settingsTabHelp.addEventListener('click', () => showSourceSheet());
archiveTabHelp.addEventListener('click', showPresetSheet);
helpTabHelp.addEventListener('click', showHelpSheet);
creditButton.addEventListener('click', activateCredits);
savePresetButton.addEventListener('click', () => {
  try {
    const record = presetLibrary.save(currentPresetRecord());
    renderPresetLibrary();
    presetNote.textContent = tr('status.saved', { id: record.id });
    if (navigator.vibrate) navigator.vibrate(16);
  } catch (error) {
    showError(error?.message || tr('status.saveError'));
  }
});
sharePresetButton.addEventListener('click', async () => {
  sharePresetButton.disabled = true;
  try {
    const record = presetLibrary.save(currentPresetRecord());
    renderPresetLibrary();
    await presetLibrary.share(record);
    presetNote.textContent = tr('status.shared', { id: record.id });
  } catch (error) {
    if (error?.name !== 'AbortError') showError(error?.message || tr('status.shareError'));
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
    presetNote.textContent = tr('status.imported', { id: record.id });
    await loadPresetRecord(record);
  } catch (error) {
    showError(error?.message || tr('status.importError'));
  }
});

sensitivityInput.addEventListener('input', () => {
  settings.sensitivity = Number(sensitivityInput.value);
  sensitivityValue.value = `${settings.sensitivity.toFixed(1)}×`;
  audio.setSensitivity(settings.sensitivity);
  persistSettings();
});

releaseInput.addEventListener('input', () => {
  settings.releaseMs = Number(releaseInput.value);
  releaseValue.value = `${Math.round(settings.releaseMs)} ms`;
  audio.setRelease(settings.releaseMs);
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
  colorsValue.value = tr(settings.colors ? 'toggle.on' : 'toggle.off');
  engine?.setOptions({ colors: settings.colors });
  persistSettings();
});

diceToggle.addEventListener('click', () => {
  settings.showDice = !settings.showDice;
  diceToggle.setAttribute('aria-checked', String(settings.showDice));
  diceToggle.classList.toggle('is-active', settings.showDice);
  diceValue.value = tr(settings.showDice ? 'toggle.show' : 'toggle.hide');
  syncDiceVisibility();
  persistSettings();
});

languageInput.addEventListener('change', () => {
  settings.language = normalizeLanguage(languageInput.value);
  applyLanguage();
  colorsValue.value = tr(settings.colors ? 'toggle.on' : 'toggle.off');
  diceValue.value = tr(settings.showDice ? 'toggle.show' : 'toggle.hide');
  sourceNote.textContent = tr('source.profileHint');
  presetNote.textContent = tr('library.reproduce');
  updateMidiUi();
  renderPresetLibrary();
  refreshDisplayOutput();
  persistSettings();
});

displayOutputButton.addEventListener('click', async () => {
  if (Capacitor.getPlatform() === 'android') {
    sourceNote.textContent = tr('status.displayAndroid');
    try {
      await DisplayOutput.openSettings();
    } catch (error) {
      showError(error?.message || tr('status.displayUnavailable'));
    }
    return;
  }
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.();
    sourceNote.textContent = tr('status.displayDesktop');
  } catch {
    showError(tr('status.fullscreenUnavailable'));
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
    showError(error?.message || tr('status.midiError'));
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
    showSourceSheet(tr('status.settingsHint'));
  }, 650);
});

dice.addEventListener('pointerup', () => {
  clearTimeout(pressTimer);
  if (!longPressed) rollDice();
});

dice.addEventListener('pointercancel', () => clearTimeout(pressTimer));
dice.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  showSourceSheet(tr('status.settingsHint'));
});

canvas.addEventListener('pointerdown', () => {
  revealControls();
  clearTimeout(canvasPressTimer);
  canvasPressTimer = setTimeout(() => {
    if (navigator.vibrate) navigator.vibrate([18, 35, 18]);
    showSourceSheet(tr('status.longPressHint'));
  }, 750);
});
canvas.addEventListener('pointerup', () => clearTimeout(canvasPressTimer));
canvas.addEventListener('pointercancel', () => clearTimeout(canvasPressTimer));

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' && sourceSheet.hidden && presetSheet.hidden && helpSheet.hidden) {
    event.preventDefault();
    randomize();
  } else if (event.key.toLowerCase() === 's') {
    showSourceSheet(tr('status.settingsHint'));
  } else if (event.key.toLowerCase() === 'f') {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  } else if (event.key === 'Escape' && (!sourceSheet.hidden || !presetSheet.hidden || !helpSheet.hidden)) {
    if (!presetSheet.hidden) hidePresetSheet();
    else if (!helpSheet.hidden) hideHelpSheet();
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
    if (sourceSheet.hidden && presetSheet.hidden && helpSheet.hidden) engine.start();
    refreshDisplayOutput();
  }
});

window.addEventListener('pagehide', stopCamera);

canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  engine?.stop();
  showError(tr('status.engineError'));
});
canvas.addEventListener('webglcontextrestored', () => window.location.reload());

systemButton.hidden = !audio.canCaptureSystem();
if (!audio.isAndroid) {
  systemButton.querySelector('small').textContent = tr('source.systemDesktopHint');
}

try {
  engine = new GlitchEngine(canvas, audio);
  const easterLogo = new Image();
  easterLogo.onload = () => engine?.setEasterEggLogo(easterLogo);
  easterLogo.src = '/logo.png';
  applySettings();
  persistSettings();
  currentSeedOutput.value = engine.describe().id;
  if (sourceSheet.hidden && presetSheet.hidden && helpSheet.hidden) engine.start();
  if (audio.isAndroid || midiMapping.note !== null) midi.start().catch(() => {});
  if (import.meta.env.DEV || location.hostname === 'localhost') {
    window.__GL1TCH3R_TEST__ = { audio, engine, midi, midiMapping };
  }
  refreshDisplayOutput();
} catch (error) {
  sourceSheet.hidden = true;
  dice.hidden = true;
  showError(error?.message || tr('status.engineError'));
}

if (import.meta.env.PROD && 'serviceWorker' in navigator && !window.Capacitor?.isNativePlatform?.()) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
