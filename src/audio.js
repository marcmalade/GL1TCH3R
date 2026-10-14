import { Capacitor, registerPlugin } from '@capacitor/core';
import { createLocalHlsBundle, isHlsManifest } from './hls-files.js';

const FFT_SIZE = 512;
const PlaybackCapture = registerPlugin('PlaybackCapture');
const MicrophoneCapture = registerPlugin('MicrophoneCapture');

function clamp(value, minimum = 0, maximum = 1) {
  return Math.max(minimum, Math.min(maximum, value));
}

function smoothstep(edge0, edge1, value) {
  const x = clamp((value - edge0) / Math.max(0.00001, edge1 - edge0));
  return x * x * (3 - 2 * x);
}

export function controlResponseGain(value, minimum, neutral, maximum, minimumGain, maximumGain) {
  const safe = clamp(Number(value) || neutral, minimum, maximum);
  if (safe <= neutral) {
    const mix = (safe - minimum) / Math.max(0.00001, neutral - minimum);
    return minimumGain + (1 - minimumGain) * mix;
  }
  const mix = (safe - neutral) / Math.max(0.00001, maximum - neutral);
  return 1 + (maximumGain - 1) * mix;
}

export function frequencyToPitchControl(frequency, minimum = 50, maximum = 10000) {
  const safeFrequency = clamp(Number(frequency) || minimum, minimum, maximum);
  return clamp(Math.log(safeFrequency / minimum) / Math.log(maximum / minimum));
}

export function releaseCoefficient(milliseconds, frameMilliseconds = 1000 / 60) {
  const duration = clamp(Number(milliseconds) || 160, 40, 800);
  const frame = clamp(Number(frameMilliseconds) || (1000 / 60), 1, 50);
  // `duration` is the perceptual time to reach 2% of the starting value.
  return clamp(1 - Math.pow(0.02, frame / duration), 0.01, 1);
}

export class AudioEngine {
  constructor(audioElement) {
    this.audioElement = audioElement;
    this.context = null;
    this.analyser = null;
    this.source = null;
    this.mediaElementSource = null;
    this.stream = null;
    this.objectUrl = null;
    this.hls = null;
    this.hlsBundle = null;
    this.frequencyData = new Uint8Array(FFT_SIZE / 2);
    this.waveformData = new Uint8Array(FFT_SIZE / 2);
    this.waveformData.fill(128);
    this.previousFrequencyData = new Uint8Array(FFT_SIZE / 2);
    this.smoothed = new Float32Array(8);
    this.previousBands = new Float32Array(5);
    this.musicMean = new Float32Array(6);
    this.musicDeviation = new Float32Array(6);
    this.musicReady = false;
    this.micNoiseFloor = 0.0025;
    this.micGate = 0;
    this.micGateHoldFrames = 0;
    this.micLevelStability = 0;
    this.micSustain = 0;
    this.previousMicRms = 0;
    this.previousPitch = 0.5;
    this.analysisSampleRate = 48000;
    this.sensitivity = 2.2;
    this.microphoneGateDb = -50;
    this.releaseMs = 160;
    this.transientBoost = 1.9;
    this.leadBoost = 1.5;
    this.nativeLevel = 0;
    this.nativeFrameAt = 0;
    this.nativeFrameSequence = 0;
    this.processedNativeSequence = 0;
    this.mode = 'silent';
    this.onNativeState = null;
    this.isAndroid = Capacitor.getPlatform() === 'android';
    this.nativeReady = this.isAndroid ? this.setupNativeListeners() : Promise.resolve();
  }

  async setupNativeListeners() {
    await PlaybackCapture.addListener('audioFrame', (frame) => {
      if (this.mode !== 'system') return;
      if (Array.isArray(frame.spectrum)) {
        const length = Math.min(this.frequencyData.length, frame.spectrum.length);
        for (let i = 0; i < length; i += 1) this.frequencyData[i] = frame.spectrum[i];
      }
      if (Array.isArray(frame.waveform)) {
        const length = Math.min(this.waveformData.length, frame.waveform.length);
        for (let i = 0; i < length; i += 1) this.waveformData[i] = frame.waveform[i];
      }
      this.nativeLevel = clamp(Number(frame.level) || 0);
      this.nativeFrameAt = performance.now();
      this.nativeFrameSequence += 1;
    });
    await PlaybackCapture.addListener('stateChange', (event) => {
      if (typeof this.onNativeState === 'function') this.onNativeState({ ...event, source: 'system' });
    });
    await MicrophoneCapture.addListener('audioFrame', (frame) => {
      if (this.mode !== 'microphone') return;
      if (Array.isArray(frame.spectrum)) {
        const length = Math.min(this.frequencyData.length, frame.spectrum.length);
        for (let i = 0; i < length; i += 1) this.frequencyData[i] = frame.spectrum[i];
      }
      if (Array.isArray(frame.waveform)) {
        const length = Math.min(this.waveformData.length, frame.waveform.length);
        for (let i = 0; i < length; i += 1) this.waveformData[i] = frame.waveform[i];
      }
      this.nativeLevel = clamp(Number(frame.level) || 0);
      this.nativeFrameAt = performance.now();
      this.nativeFrameSequence += 1;
    });
    await MicrophoneCapture.addListener('stateChange', (event) => {
      if (typeof this.onNativeState === 'function') this.onNativeState({ ...event, source: 'microphone' });
    });
  }

  setSensitivity(value) {
    this.sensitivity = clamp(Number(value) || 2.2, 0.5, 3);
  }

  setMicrophoneGate(value) {
    const numeric = Number(value);
    this.microphoneGateDb = clamp(Number.isFinite(numeric) ? numeric : -50, -72, -24);
  }

  setRelease(value) {
    const numeric = Number(value);
    this.releaseMs = clamp(Number.isFinite(numeric) ? numeric : 160, 40, 800);
  }

  setResponse({ transient, lead } = {}) {
    if (transient !== undefined) this.transientBoost = clamp(Number(transient) || 1.9, 0.5, 3);
    if (lead !== undefined) this.leadBoost = clamp(Number(lead) || 1.5, 0.5, 2.5);
  }

  sensitivityGain() {
    return controlResponseGain(this.sensitivity, 0.5, 2.2, 3, 0.08, 1.8);
  }

  transientGain() {
    return controlResponseGain(this.transientBoost, 0.5, 1.9, 3, 0.035, 2.35);
  }

  leadGain() {
    return controlResponseGain(this.leadBoost, 0.5, 1.5, 2.5, 0.06, 2.1);
  }

  canCaptureSystem() {
    return this.isAndroid || Boolean(navigator.mediaDevices?.getDisplayMedia);
  }

  async ensureContext() {
    if (!this.context) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) throw new Error("L’analyse audio n’est pas disponible sur cet appareil.");
      try {
        this.context = new AudioContext({ latencyHint: 'interactive', sampleRate: 48000 });
      } catch {
        this.context = new AudioContext({ latencyHint: 'interactive' });
      }
      this.analyser = this.context.createAnalyser();
      this.analyser.fftSize = FFT_SIZE;
      this.analyser.smoothingTimeConstant = 0.06;
      this.analyser.minDecibels = -88;
      this.analyser.maxDecibels = -16;
      this.analysisSampleRate = this.context.sampleRate || 48000;
    }
    if (this.context.state === 'suspended') await this.context.resume();
  }

  resetAnalysis() {
    this.frequencyData.fill(0);
    this.waveformData.fill(128);
    this.previousFrequencyData.fill(0);
    this.smoothed.fill(0);
    this.previousBands.fill(0);
    this.musicMean.fill(0);
    this.musicDeviation.fill(0.025);
    this.musicReady = false;
    this.micNoiseFloor = 0.0025;
    this.micGate = 0;
    this.micGateHoldFrames = 0;
    this.micLevelStability = 0;
    this.micSustain = 0;
    this.previousMicRms = 0;
    this.previousPitch = 0.5;
    this.nativeLevel = 0;
    this.nativeFrameAt = 0;
    this.nativeFrameSequence = 0;
    this.processedNativeSequence = 0;
  }

  stopSystemCapture() {
    if (this.isAndroid && this.mode === 'system') PlaybackCapture.stop().catch(() => {});
  }

  stopMicrophoneCapture() {
    if (this.isAndroid && this.mode === 'microphone') MicrophoneCapture.stop().catch(() => {});
  }

  disconnectSource() {
    this.stopSystemCapture();
    this.stopMicrophoneCapture();
    if (this.source) {
      try { this.source.disconnect(); } catch { /* already disconnected */ }
      this.source = null;
    }
    if (this.analyser) {
      try { this.analyser.disconnect(); } catch { /* no output connection */ }
    }
    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }
    this.audioElement.pause();
    this.releaseFileResources();
    this.resetAnalysis();
    this.mode = 'silent';
  }

  releaseFileResources() {
    if (this.hls) {
      this.hls.destroy();
      this.hls = null;
    }
    if (this.hlsBundle) {
      this.hlsBundle.revoke();
      this.hlsBundle = null;
    }
    if (this.objectUrl) {
      URL.revokeObjectURL(this.objectUrl);
      this.objectUrl = null;
    }
    this.audioElement.removeAttribute('src');
    this.audioElement.load();
  }

  async useMicrophone() {
    if (this.isAndroid) {
      await this.nativeReady;
      this.disconnectSource();
      this.mode = 'microphone';
      try {
        const capture = await MicrophoneCapture.start();
        this.analysisSampleRate = Number(capture?.sampleRate) || 48000;
      } catch (error) {
        this.mode = 'silent';
        throw error;
      }
      return;
    }
    await this.ensureContext();
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("L’accès microphone n’est pas disponible dans ce contexte.");
    }
    this.disconnectSource();
    const preciseConstraints = {
      audio: {
        autoGainControl: false,
        echoCancellation: false,
        noiseSuppression: false,
        channelCount: 1,
        latency: { ideal: 0, max: 0.02 },
        sampleRate: { ideal: 48000 },
        sampleSize: { ideal: 16 }
      },
      video: false
    };
    try {
      this.stream = await navigator.mediaDevices.getUserMedia(preciseConstraints);
    } catch (initialError) {
      if (initialError?.name === 'NotAllowedError' || initialError?.name === 'SecurityError') throw initialError;
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    }
    this.source = this.context.createMediaStreamSource(this.stream);
    this.source.connect(this.analyser);
    this.mode = 'microphone';
  }

  async useSystemPlayback() {
    this.disconnectSource();
    if (this.isAndroid) {
      await this.nativeReady;
      await PlaybackCapture.start();
      this.mode = 'system';
      return;
    }
    await this.ensureContext();
    if (!navigator.mediaDevices?.getDisplayMedia) {
      throw new Error("La capture du son système n’est pas disponible dans ce navigateur.");
    }
    this.stream = await navigator.mediaDevices.getDisplayMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
      video: true
    });
    if (!this.stream.getAudioTracks().length) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
      throw new Error("Aucune piste audio partagée. Activez « partager l’audio » dans la fenêtre système.");
    }
    this.source = this.context.createMediaStreamSource(this.stream);
    this.source.connect(this.analyser);
    this.mode = 'system';
  }

  connectFileAnalysis() {
    if (!this.mediaElementSource) this.mediaElementSource = this.context.createMediaElementSource(this.audioElement);
    this.source = this.mediaElementSource;
    this.source.connect(this.analyser);
    this.analyser.connect(this.context.destination);
  }

  async loadHls(url) {
    const { default: Hls } = await import('hls.js');
    if (!Hls.isSupported()) {
      if (!this.audioElement.canPlayType('application/vnd.apple.mpegurl')) {
        throw new Error('Les playlists HLS ne sont pas prises en charge sur cet appareil.');
      }
      this.audioElement.src = url;
      await this.audioElement.play();
      return;
    }

    this.hls = new Hls({
      enableWorker: false,
      lowLatencyMode: true,
      backBufferLength: 20,
      maxBufferLength: 20
    });
    await new Promise((resolve, reject) => {
      let settled = false;
      const finish = (callback, value) => {
        if (settled) return;
        settled = true;
        this.hls?.off(Hls.Events.MANIFEST_PARSED, onManifest);
        this.hls?.off(Hls.Events.ERROR, onError);
        callback(value);
      };
      const onManifest = async () => {
        try {
          await this.audioElement.play();
          finish(resolve);
        } catch (error) {
          finish(reject, error);
        }
      };
      const onError = (_event, data) => {
        if (!data?.fatal) return;
        finish(reject, new Error(`Playlist HLS illisible (${data.details || 'erreur de flux'}).`));
      };
      this.hls.on(Hls.Events.MANIFEST_PARSED, onManifest);
      this.hls.on(Hls.Events.ERROR, onError);
      this.hls.loadSource(url);
      this.hls.attachMedia(this.audioElement);
    });
  }

  async useFiles(filesLike) {
    const files = Array.from(filesLike || []);
    if (!files.length) throw new Error('Aucun fichier audio sélectionné.');
    await this.ensureContext();
    this.disconnectSource();
    const manifest = files.find(isHlsManifest);
    const selected = manifest || files[0];
    this.connectFileAnalysis();
    try {
      if (manifest) {
        this.hlsBundle = await createLocalHlsBundle(files);
        await this.loadHls(this.hlsBundle.url);
      } else {
        this.objectUrl = URL.createObjectURL(selected);
        this.audioElement.src = this.objectUrl;
        await this.audioElement.play();
      }
      this.mode = 'file';
      return { hls: Boolean(manifest), name: selected.name || 'AUDIO' };
    } catch (error) {
      this.disconnectSource();
      throw error;
    }
  }

  async useFile(file) {
    return this.useFiles([file]);
  }

  useSilent() {
    this.disconnectSource();
  }

  averageRange(start, end) {
    let sum = 0;
    const safeEnd = Math.min(end, this.frequencyData.length);
    for (let i = start; i < safeEnd; i += 1) sum += this.frequencyData[i];
    return sum / Math.max(1, safeEnd - start) / 255;
  }

  waveformRms() {
    let sum = 0;
    for (let i = 0; i < this.waveformData.length; i += 1) {
      const sample = (this.waveformData[i] - 128) / 128;
      sum += sample * sample;
    }
    return Math.sqrt(sum / this.waveformData.length);
  }

  positiveFlux(start, end) {
    let flux = 0;
    const safeEnd = Math.min(end, this.frequencyData.length);
    for (let i = start; i < safeEnd; i += 1) {
      flux += Math.max(0, this.frequencyData[i] - this.previousFrequencyData[i]);
      this.previousFrequencyData[i] = this.frequencyData[i];
    }
    return flux / Math.max(1, safeEnd - start) / 255;
  }

  spectralCentroid(start = 1, end = 96) {
    let weighted = 0;
    let total = 0;
    const safeEnd = Math.min(end, this.frequencyData.length);
    for (let i = start; i < safeEnd; i += 1) {
      const magnitude = Math.pow(this.frequencyData[i] / 255, 1.35);
      weighted += i * magnitude;
      total += magnitude;
    }
    if (total < 0.001) return 0.5;
    return clamp((weighted / total - start) / Math.max(1, safeEnd - start - 1));
  }

  dominantPitch(minimumHz = 50, maximumHz = 10000) {
    const binWidth = this.analysisSampleRate / FFT_SIZE;
    const firstBin = Math.max(1, Math.floor(minimumHz / binWidth));
    const lastBin = Math.min(this.frequencyData.length - 1, Math.ceil(maximumHz / binWidth));
    let meanMagnitude = 0;
    for (let bin = firstBin; bin <= lastBin; bin += 1) meanMagnitude += this.frequencyData[bin] / 255;
    meanMagnitude /= Math.max(1, lastBin - firstBin + 1);

    let total = 0;
    let logWeighted = 0;
    let strongestWeight = 0;
    let strongestBin = firstBin;
    for (let bin = firstBin; bin <= lastBin; bin += 1) {
      const magnitude = Math.max(0, this.frequencyData[bin] / 255 - meanMagnitude * 0.18);
      const weight = Math.pow(magnitude, 2.15);
      const frequency = clamp(bin * binWidth, minimumHz, maximumHz);
      total += weight;
      logWeighted += Math.log(frequency) * weight;
      if (weight > strongestWeight) {
        strongestWeight = weight;
        strongestBin = bin;
      }
    }
    if (total < 0.0008 || strongestWeight < 0.00004) return this.previousPitch;

    const centroidHz = Math.exp(logWeighted / total);
    const peakHz = clamp(strongestBin * binWidth, minimumHz, maximumHz);
    const concentration = clamp(strongestWeight / Math.max(total * 0.18, 0.00001));
    const peakMix = 0.58 + concentration * 0.24;
    const detectedHz = Math.exp(Math.log(peakHz) * peakMix + Math.log(centroidHz) * (1 - peakMix));
    return frequencyToPitchControl(detectedHz, minimumHz, maximumHz);
  }

  rawFeatures() {
    const bass = this.averageRange(1, 9);
    const mid = this.averageRange(9, 42);
    const high = this.averageRange(42, 160);
    const lead = this.averageRange(3, 15) * 0.28
      + this.averageRange(15, 42) * 0.5
      + this.averageRange(42, 62) * 0.22;
    return [bass, mid, high, lead];
  }

  shapeEnergy(value, multiplier = 1) {
    return clamp(Math.pow(Math.max(0, value - 0.002) * 2.2 * multiplier, 0.74) * this.sensitivityGain());
  }

  analyseMicrophone(rms, detectChange = true) {
    const [rawBass, rawMid, rawHigh, rawLead] = this.rawFeatures();
    const manualGateFloor = Math.pow(10, this.microphoneGateDb / 20);
    const previousRms = this.previousMicRms;
    if (detectChange) {
      const quiet = rms < Math.max(manualGateFloor * 2.1, this.micNoiseFloor * 1.6);
      const floorRate = quiet ? 0.05 : 0.00035;
      this.micNoiseFloor += (Math.min(rms, 0.018) - this.micNoiseFloor) * floorRate;
    }
    // The user's dB threshold remains authoritative. Adaptive tracking can add
    // at most ~5 dB, enough to calm a steady room bed without defeating the slider.
    const adaptiveGateFloor = Math.min(this.micNoiseFloor * 1.32, manualGateFloor * 1.8);
    const gateFloor = Math.max(manualGateFloor, adaptiveGateFloor);
    const gateWidth = Math.max(0.0012, gateFloor * 1.8);
    const targetGate = smoothstep(gateFloor, gateFloor + gateWidth, rms);
    if (detectChange) {
      const relativeDelta = Math.abs(rms - previousRms) / Math.max(rms, previousRms, gateFloor);
      const instantStability = 1 - clamp(relativeDelta * 1.8);
      this.micLevelStability += (instantStability - this.micLevelStability) * 0.32;

      // Standard gate hysteresis: once a note is open, its close threshold is
      // lower than its open threshold. Stable held tones therefore do not chatter.
      const aboveCloseThreshold = this.micGate > 0.08 && rms > gateFloor * 0.72;
      if (targetGate > 0.12 || aboveCloseThreshold) {
        const strength = smoothstep(gateFloor, gateFloor + gateWidth * 1.6, rms);
        const holdShape = 0.5 + this.micLevelStability * 0.7 + strength * 0.3;
        this.micGateHoldFrames = Math.round(4 + (this.releaseMs / 28) * holdShape);
      } else if (this.micGateHoldFrames > 0) {
        this.micGateHoldFrames -= 1;
      }

      const heldGate = this.micGateHoldFrames > 0
        ? Math.max(targetGate, 0.72 + this.micLevelStability * 0.2)
        : targetGate;
      const silenceDepth = clamp((gateFloor - rms) / Math.max(gateFloor, 0.00001));
      const releaseDuration = this.releaseMs * (0.78 + this.micLevelStability * 0.42);
      const dynamicRelease = clamp(
        releaseCoefficient(releaseDuration, 14) * (1 + silenceDepth * 0.7),
        0.02,
        0.94
      );
      const gateSpeed = heldGate > this.micGate ? 0.96 : dynamicRelease;
      this.micGate += (heldGate - this.micGate) * gateSpeed;
    }
    const gate = this.micGate < 0.018 ? 0 : 0.32 + this.micGate * 0.68;
    if (gate === 0) {
      this.micSustain = 0;
      if (detectChange) {
        this.previousMicRms = rms;
        this.previousFrequencyData.set(this.frequencyData);
      }
      return [0, 0, 0, 0, 0, 0, 0, 0];
    }

    // Upward compression stabilises the body of a held note. The raw deltas and
    // spectral flux below stay uncompressed, preserving sharp attacks.
    const sensitivityGain = this.sensitivityGain();
    const impactGain = this.transientGain();
    const voiceGain = this.leadGain();
    const linearIntensity = clamp(Math.max(0, rms - gateFloor) * 2.2 * 18.0);
    const compressedIntensity = clamp(Math.pow(linearIntensity, 0.48) * 1.1 * sensitivityGain);
    if (detectChange) {
      const sustainTarget = compressedIntensity * gate;
      const sustainRelease = releaseCoefficient(
        this.releaseMs * (this.micGateHoldFrames > 0 ? 1.25 : 0.72),
        14
      );
      const sustainSpeed = sustainTarget > this.micSustain ? 0.72 : sustainRelease;
      this.micSustain += (sustainTarget - this.micSustain) * sustainSpeed;
    }
    const intensity = clamp(Math.max(compressedIntensity * gate, this.micSustain * 0.92));
    const bass = Math.max(this.shapeEnergy(rawBass, 1.0) * gate, intensity * 0.42);
    const mid = Math.max(this.shapeEnergy(rawMid, 1.35) * gate, intensity * 0.64);
    const high = this.shapeEnergy(rawHigh, 1.6) * gate;
    // Log-frequency pitch covers the useful microphone sweep (50 Hz–10 kHz).
    // It follows the dominant partial rather than the overall spectral mass, so
    // a vowel or whistle can bend the image even at a steady vocal amplitude.
    const pitch = this.dominantPitch(50, 10000);
    const pitchJump = detectChange ? Math.abs(pitch - this.previousPitch) : 0;
    const intensityJump = detectChange ? Math.abs(rms - previousRms) : 0;
    let flux = 0;
    if (detectChange) {
      flux = Math.max(this.positiveFlux(1, 12) * 4.0, this.positiveFlux(12, 72) * 5.5);
      this.previousPitch = pitch;
      this.previousMicRms = rms;
    }
    const spasm = clamp(Math.max(intensityJump * 28.0, pitchJump * 4.2, flux * 1.9) * gate);
    const transient = clamp(Math.pow(spasm * 2.2 * 1.9, 0.62) * impactGain * Math.sqrt(sensitivityGain));
    const lead = clamp(Math.max(intensity * 0.86, this.shapeEnergy(rawLead, 1.7) * gate)
      * 1.5 * voiceGain * Math.sqrt(sensitivityGain));
    const extremeGain = Math.sqrt(sensitivityGain * impactGain);
    const extreme = clamp(Math.max(transient, pitchJump * 4.8, intensityJump * 32.0) * gate * extremeGain);
    const energy = clamp(Math.max(intensity, bass * 0.55, mid * 0.62));
    return [bass, mid, high, energy, transient, lead, pitch, extreme];
  }

  expandedMusicFeature(index, value, updateStats) {
    if (!this.musicReady) return value * 0.28;
    const mean = this.musicMean[index];
    const deviation = Math.max(0.008, this.musicDeviation[index]);
    // Music/file/system stays uncompressed. The raw signal is preserved and a
    // positive-deviation expander reveals peaks above a dense mastered bed.
    const positiveDeviation = Math.max(0, value - mean);
    const expanded = clamp(value * 0.28 + positiveDeviation / (deviation * 2.6 + 0.018) * 0.72);
    if (updateStats) {
      const meanRate = value > mean ? 0.012 : 0.024;
      this.musicMean[index] += (value - mean) * meanRate;
      this.musicDeviation[index] += (Math.abs(value - mean) - deviation) * 0.038;
    }
    return expanded;
  }

  analyseMusic(rms, detectChange = true) {
    const raw = this.rawFeatures();
    const audible = rms > 0.008 || Math.max(...raw) > 0.024;
    if (!audible) {
      if (detectChange) this.previousFrequencyData.set(this.frequencyData);
      return [0, 0, 0, 0, 0, 0, 0, 0];
    }

    let flux = 0;
    if (detectChange) {
      flux = Math.max(
        this.positiveFlux(1, 9) * 4.2,
        this.positiveFlux(9, 42) * 5.5,
        this.positiveFlux(42, 160) * 6.8
      );
    }
    const values = [...raw, rms, flux];
    if (!this.musicReady && detectChange) {
      this.musicMean.set(values);
      for (let i = 0; i < values.length; i += 1) this.musicDeviation[i] = Math.max(0.018, values[i] * 0.1);
      this.musicReady = true;
    }

    const expanded = values.map((value, index) => this.expandedMusicFeature(index, value, detectChange));
    let stepPeak = 0;
    if (detectChange) {
      for (let i = 0; i < 4; i += 1) {
        const positiveStep = Math.max(0, raw[i] - this.previousBands[i]);
        stepPeak = Math.max(stepPeak, positiveStep / (this.musicDeviation[i] * 2.5 + 0.025));
        this.previousBands[i] = raw[i];
      }
      this.previousBands[4] = rms;
    }

    const sensitivityGain = this.sensitivityGain();
    const impactGain = this.transientGain();
    const voiceGain = this.leadGain();
    const bass = clamp(expanded[0] * 0.82 * sensitivityGain);
    const mid = clamp(expanded[1] * 0.86 * sensitivityGain);
    const high = clamp(expanded[2] * 0.9 * sensitivityGain);
    const level = clamp(expanded[4] * sensitivityGain);
    const transientCore = Math.max(expanded[5], clamp(stepPeak));
    const transient = detectChange
      ? clamp(Math.pow(smoothstep(0.5, 0.96, transientCore), 0.68)
        * impactGain * Math.sqrt(sensitivityGain))
      : 0;
    const spectralExtreme = smoothstep(0.48, 0.98, Math.max(expanded[0], expanded[1], expanded[2], expanded[3]));
    const extreme = clamp(Math.max(transient,
      spectralExtreme * 0.82 * Math.sqrt(sensitivityGain * impactGain)));
    const leadCore = expanded[3] * 0.72 + Math.max(0, expanded[3] - expanded[0]) * 0.32;
    const lead = clamp(leadCore * voiceGain * Math.sqrt(sensitivityGain));
    const energy = clamp(level * 0.54 + Math.max(bass, mid) * 0.28 + extreme * 0.18);
    const pitch = this.spectralCentroid(1, 128);
    return [bass, mid, high, energy, transient, lead, pitch, extreme];
  }

  update() {
    const nativeCapture = this.isAndroid && (this.mode === 'system' || this.mode === 'microphone');
    let freshFrame = false;
    if (this.analyser && !nativeCapture && this.mode !== 'silent') {
      this.analyser.getByteFrequencyData(this.frequencyData);
      this.analyser.getByteTimeDomainData(this.waveformData);
      freshFrame = true;
    } else if (nativeCapture && performance.now() - this.nativeFrameAt > 900) {
      this.frequencyData.fill(0);
      this.waveformData.fill(128);
      this.nativeLevel = 0;
      if (this.mode === 'microphone') {
        this.micGate = 0;
        this.micGateHoldFrames = 0;
        this.micSustain = 0;
      }
    } else if (nativeCapture && this.nativeFrameSequence !== this.processedNativeSequence) {
      this.processedNativeSequence = this.nativeFrameSequence;
      freshFrame = true;
    }

    let target = [0, 0, 0, 0, 0, 0, 0, 0];
    if (this.mode !== 'silent') {
      const rms = nativeCapture ? this.nativeLevel : this.waveformRms();
      target = this.mode === 'microphone'
        ? this.analyseMicrophone(rms, freshFrame)
        : this.analyseMusic(rms, freshFrame);
    }

    const mic = this.mode === 'microphone';
    const attack = mic
      ? [0.94, 0.94, 0.95, 0.91, 1, 0.97, 0.9, 1]
      : [0.82, 0.8, 0.84, 0.76, 0.98, 0.88, 0.74, 0.96];
    const releaseDurations = mic
      ? [0.82, 0.82, 0.7, 1, 0.45, 0.76, 1.08, 0.5]
      : [1.08, 1.2, 1, 1.3, 0.56, 1.08, 1.38, 0.66];
    const release = releaseDurations.map((durationScale) => (
      releaseCoefficient(this.releaseMs * durationScale)
    ));
    for (let i = 0; i < this.smoothed.length; i += 1) {
      const speed = target[i] > this.smoothed[i] ? attack[i] : release[i];
      this.smoothed[i] += (target[i] - this.smoothed[i]) * speed;
      if (this.smoothed[i] < 0.001) this.smoothed[i] = 0;
    }
    return this.smoothed;
  }
}
