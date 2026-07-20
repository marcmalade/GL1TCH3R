export function midiNoteName(note) {
  if (!Number.isInteger(note) || note < 0 || note > 127) return '—';
  const names = ['C', 'C♯', 'D', 'D♯', 'E', 'F', 'F♯', 'G', 'G♯', 'A', 'A♯', 'B'];
  return `${names[note % 12]}${Math.floor(note / 12) - 1}`;
}

export class MidiMapping {
  constructor({ channel = 'any', note = null } = {}) {
    this.channel = channel === 'any' ? 'any' : Math.max(1, Math.min(16, Number(channel) || 1));
    this.note = Number.isInteger(note) && note >= 0 && note <= 127 ? note : null;
    this.learning = false;
  }

  beginLearn() {
    this.learning = true;
  }

  cancelLearn() {
    this.learning = false;
  }

  setChannel(channel) {
    this.channel = channel === 'any' ? 'any' : Math.max(1, Math.min(16, Number(channel) || 1));
  }

  setNote(note) {
    this.note = Number.isInteger(note) && note >= 0 && note <= 127 ? note : null;
  }

  clear() {
    this.note = null;
    this.learning = false;
  }

  process({ channel, note, velocity }) {
    const safeChannel = Math.max(1, Math.min(16, Number(channel) || 1));
    const safeNote = Math.max(0, Math.min(127, Number(note) || 0));
    const safeVelocity = Math.max(0, Math.min(127, Number(velocity) || 0));
    if (safeVelocity === 0) return { type: 'ignored' };

    if (this.learning) {
      this.learning = false;
      this.channel = safeChannel;
      this.note = safeNote;
      return { type: 'learned', channel: safeChannel, note: safeNote, velocity: safeVelocity };
    }

    const channelMatches = this.channel === 'any' || this.channel === safeChannel;
    if (this.note === safeNote && channelMatches) {
      return { type: 'trigger', channel: safeChannel, note: safeNote, velocity: safeVelocity };
    }
    return { type: 'ignored' };
  }
}
