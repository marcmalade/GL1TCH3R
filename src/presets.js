import { Capacitor, registerPlugin } from '@capacitor/core';

const STORAGE_KEY = 'gl1tch3r-seed-archive-v1';
const FORMAT = 'GL1TCH3R_PRESET';
const PresetShare = registerPlugin('PresetShare');

function safeClone(value) {
  return JSON.parse(JSON.stringify(value));
}

function validateRecord(record) {
  if (!record || record.format !== FORMAT || record.version !== 1) throw new Error('Fichier GL1TCH3R invalide.');
  if (typeof record.id !== 'string' || !record.id || record.id.length > 64) throw new Error('Seed ID invalide.');
  if (!record.engine || typeof record.engine !== 'object') throw new Error('État graphique absent.');
  if (!record.settings || typeof record.settings !== 'object') throw new Error('Réglages absents.');
  if (record.inputSnapshot !== undefined && record.inputSnapshot !== null) {
    if (typeof record.inputSnapshot !== 'string'
      || !record.inputSnapshot.startsWith('data:image/')
      || record.inputSnapshot.length > 220_000) throw new Error('Matière visuelle invalide.');
  }
  return safeClone(record);
}

export class PresetLibrary {
  constructor() {
    this.records = this.read();
  }

  read() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(parsed) ? parsed.map(validateRecord).slice(0, 64) : [];
    } catch {
      return [];
    }
  }

  persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.records.slice(0, 64)));
  }

  list() {
    return [...this.records].sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt)));
  }

  create(engine, settings, inputSnapshot = null) {
    const id = engine.id;
    return validateRecord({
      format: FORMAT,
      version: 1,
      id,
      savedAt: new Date().toISOString(),
      engine: safeClone(engine),
      inputSnapshot,
      settings: {
        sensitivity: Number(settings.sensitivity),
        micGateDb: Number(settings.micGateDb),
        releaseMs: Number(settings.releaseMs),
        transient: Number(settings.transient),
        lead: Number(settings.lead),
        density: Number(settings.density),
        resolution: settings.resolution === 'balanced' ? 'balanced' : 'max',
        colors: Boolean(settings.colors)
      }
    });
  }

  save(record) {
    const safe = validateRecord(record);
    this.records = [safe, ...this.records.filter((item) => item.id !== safe.id)].slice(0, 64);
    this.persist();
    return safe;
  }

  remove(id) {
    this.records = this.records.filter((item) => item.id !== id);
    this.persist();
  }

  import(text) {
    if (typeof text !== 'string' || text.length > 250_000) throw new Error('Fichier trop volumineux.');
    return this.save(validateRecord(JSON.parse(text)));
  }

  serialize(record) {
    return JSON.stringify(validateRecord(record), null, 2);
  }

  async share(record) {
    const content = this.serialize(record);
    const filename = `${record.id}.gl1tch3r`;
    if (Capacitor.getPlatform() === 'android') {
      await PresetShare.share({ filename, content });
      return 'native';
    }
    const file = new File([content], filename, { type: 'application/json' });
    if (navigator.share && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
      await navigator.share({ title: `GL1TCH3R ${record.id}`, text: `Seed ${record.id}`, files: [file] });
      return 'native';
    }
    const url = URL.createObjectURL(file);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    return 'download';
  }
}
