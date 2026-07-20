import { Capacitor, registerPlugin } from '@capacitor/core';

const NativeMidiInput = registerPlugin('MidiInput');

export class MidiController {
  constructor(mapping, { onLearned, onTrigger, onStatus } = {}) {
    this.mapping = mapping;
    this.onLearned = onLearned;
    this.onTrigger = onTrigger;
    this.onStatus = onStatus;
    this.started = false;
    this.startPromise = null;
    this.access = null;
    this.isAndroid = Capacitor.getPlatform() === 'android';
  }

  report(status, detail = '') {
    if (typeof this.onStatus === 'function') this.onStatus({ status, detail });
  }

  receive(message) {
    const result = this.mapping.process(message);
    if (result.type === 'learned' && typeof this.onLearned === 'function') this.onLearned(result);
    if (result.type === 'trigger' && typeof this.onTrigger === 'function') this.onTrigger(result);
  }

  async start() {
    if (this.started) return;
    if (this.startPromise) return this.startPromise;
    this.startPromise = this.isAndroid ? this.startNative() : this.startWeb();
    try {
      await this.startPromise;
      this.started = true;
    } finally {
      this.startPromise = null;
    }
  }

  async startNative() {
    await NativeMidiInput.addListener('noteOn', (event) => this.receive(event));
    await NativeMidiInput.addListener('deviceChange', (event) => {
      this.report(event.connected ? 'ready' : 'waiting', event.name || '');
    });
    const result = await NativeMidiInput.start();
    this.report(result.deviceCount > 0 ? 'ready' : 'waiting', result.deviceCount > 0 ? `${result.deviceCount} MIDI` : '');
  }

  bindWebInputs() {
    if (!this.access) return;
    for (const input of this.access.inputs.values()) {
      input.onmidimessage = ({ data }) => {
        const status = data[0] || 0;
        if ((status & 0xf0) !== 0x90) return;
        this.receive({ channel: (status & 0x0f) + 1, note: data[1], velocity: data[2] });
      };
    }
    this.report(this.access.inputs.size > 0 ? 'ready' : 'waiting', this.access.inputs.size > 0 ? `${this.access.inputs.size} MIDI` : '');
  }

  async startWeb() {
    if (!navigator.requestMIDIAccess) throw new Error('MIDI indisponible dans ce navigateur. Utilisez Chrome ou Edge.');
    this.access = await navigator.requestMIDIAccess({ sysex: false });
    this.access.onstatechange = () => this.bindWebInputs();
    this.bindWebInputs();
  }

  async learn() {
    this.mapping.beginLearn();
    this.report('learning');
    try {
      await this.start();
    } catch (error) {
      this.mapping.cancelLearn();
      this.report('error', error?.message || 'Entrée MIDI indisponible.');
      throw error;
    }
  }

  cancelLearn() {
    this.mapping.cancelLearn();
    this.report(this.started ? 'ready' : 'idle');
  }
}
