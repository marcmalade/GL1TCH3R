package art.gl1tch3r.app;

import android.Manifest;
import android.app.Activity;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaRecorder;
import android.os.Build;
import android.os.Process;
import android.os.SystemClock;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

@CapacitorPlugin(
    name = "MicrophoneCapture",
    permissions = @Permission(alias = "microphone", strings = { Manifest.permission.RECORD_AUDIO })
)
public class MicrophoneCapturePlugin extends Plugin {
    private static final int SAMPLE_RATE = 48000;
    private static final int FFT_SIZE = 512;
    private static final double[] HANN_WINDOW = createHannWindow();
    private AudioRecord audioRecord;
    private Thread captureThread;
    private volatile boolean capturing;

    @PluginMethod
    public void start(PluginCall call) {
        if (getPermissionState("microphone") != PermissionState.GRANTED) {
            requestPermissionForAlias("microphone", call, "microphonePermissionCallback");
            return;
        }
        beginCapture(call);
    }

    @PermissionCallback
    private void microphonePermissionCallback(PluginCall call) {
        if (getPermissionState("microphone") == PermissionState.GRANTED) beginCapture(call);
        else call.reject("Autorisation microphone refusée par Android.");
    }

    private synchronized void beginCapture(PluginCall call) {
        stopCapture();
        try {
            audioRecord = buildRecorder(preferredAudioSource());
            if (audioRecord == null || audioRecord.getState() != AudioRecord.STATE_INITIALIZED) {
                if (audioRecord != null) audioRecord.release();
                audioRecord = buildRecorder(MediaRecorder.AudioSource.MIC);
            }
            if (audioRecord == null || audioRecord.getState() != AudioRecord.STATE_INITIALIZED) {
                throw new IllegalStateException("Entrée microphone Android indisponible.");
            }
            audioRecord.startRecording();
            capturing = true;
            captureThread = new Thread(this::captureLoop, "GL1TCH3R-LowLatencyMic");
            captureThread.start();
            emitState("active", "Microphone natif faible latence actif.");
            JSObject result = new JSObject();
            result.put("started", true);
            result.put("sampleRate", SAMPLE_RATE);
            call.resolve(result);
        } catch (Exception error) {
            stopCapture();
            String message = error.getMessage() == null ? "Impossible d’ouvrir le microphone." : error.getMessage();
            emitState("error", message);
            call.reject(message);
        }
    }

    private int preferredAudioSource() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) return MediaRecorder.AudioSource.VOICE_PERFORMANCE;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.N) return MediaRecorder.AudioSource.UNPROCESSED;
        return MediaRecorder.AudioSource.VOICE_RECOGNITION;
    }

    private AudioRecord buildRecorder(int source) {
        int minimum = AudioRecord.getMinBufferSize(
            SAMPLE_RATE,
            AudioFormat.CHANNEL_IN_MONO,
            AudioFormat.ENCODING_PCM_16BIT
        );
        int bufferBytes = Math.max(minimum, FFT_SIZE * 4);
        AudioFormat format = new AudioFormat.Builder()
            .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
            .setSampleRate(SAMPLE_RATE)
            .setChannelMask(AudioFormat.CHANNEL_IN_MONO)
            .build();
        return new AudioRecord.Builder()
            .setAudioSource(source)
            .setAudioFormat(format)
            .setBufferSizeInBytes(bufferBytes)
            .build();
    }

    private void captureLoop() {
        Process.setThreadPriority(Process.THREAD_PRIORITY_URGENT_AUDIO);
        short[] readBuffer = new short[128];
        short[] analysisWindow = new short[FFT_SIZE];
        short[] frame = new short[FFT_SIZE];
        int[] waveform = new int[FFT_SIZE / 2];
        int[] spectrum = new int[FFT_SIZE / 2];
        double[] real = new double[FFT_SIZE];
        double[] imaginary = new double[FFT_SIZE];
        AudioRecord recorder = audioRecord;
        int writeIndex = 0;
        int samplesAvailable = 0;
        long lastFrameAt = 0L;

        while (capturing && recorder != null) {
            int count = recorder.read(readBuffer, 0, readBuffer.length, AudioRecord.READ_BLOCKING);
            if (count <= 0) continue;
            for (int i = 0; i < count; i++) {
                analysisWindow[writeIndex] = readBuffer[i];
                writeIndex = (writeIndex + 1) % FFT_SIZE;
                samplesAvailable = Math.min(FFT_SIZE, samplesAvailable + 1);
            }
            long now = SystemClock.elapsedRealtimeNanos();
            if (samplesAvailable < FFT_SIZE || now - lastFrameAt < 14_000_000L) continue;
            for (int i = 0; i < FFT_SIZE; i++) frame[i] = analysisWindow[(writeIndex + i) % FFT_SIZE];
            lastFrameAt = now;
            emitFrame(frame, waveform, spectrum, real, imaginary);
        }
    }

    private void emitFrame(short[] buffer, int[] waveform, int[] spectrum, double[] real, double[] imaginary) {
        double sumSquares = 0.0;
        for (int i = 0; i < FFT_SIZE; i++) {
            double sample = buffer[i] / 32768.0;
            real[i] = sample * HANN_WINDOW[i];
            imaginary[i] = 0.0;
            sumSquares += sample * sample;
            if ((i & 1) == 0) waveform[i / 2] = clamp(Math.round(128f + buffer[i] / 256f), 0, 255);
        }
        fft(real, imaginary);
        for (int i = 0; i < spectrum.length; i++) {
            double magnitude = Math.hypot(real[i], imaginary[i]) / (FFT_SIZE * 0.5);
            double decibels = 20.0 * Math.log10(Math.max(1e-8, magnitude));
            spectrum[i] = clamp((int) Math.round((decibels + 88.0) / 72.0 * 255.0), 0, 255);
        }
        float level = (float) Math.min(1.0, Math.sqrt(sumSquares / FFT_SIZE));
        Activity activity = getActivity();
        if (activity == null) return;
        JSObject data = new JSObject();
        data.put("spectrum", JSArray.from(spectrum));
        data.put("waveform", JSArray.from(waveform));
        data.put("level", level);
        activity.runOnUiThread(() -> {
            if (!capturing) return;
            notifyListeners("audioFrame", data);
        });
    }

    private static double[] createHannWindow() {
        double[] window = new double[FFT_SIZE];
        for (int i = 0; i < FFT_SIZE; i++) {
            window[i] = 0.5 - 0.5 * Math.cos(2.0 * Math.PI * i / (FFT_SIZE - 1));
        }
        return window;
    }

    private static void fft(double[] real, double[] imaginary) {
        int n = real.length;
        for (int i = 1, j = 0; i < n; i++) {
            int bit = n >> 1;
            for (; (j & bit) != 0; bit >>= 1) j ^= bit;
            j ^= bit;
            if (i < j) {
                double temp = real[i]; real[i] = real[j]; real[j] = temp;
                temp = imaginary[i]; imaginary[i] = imaginary[j]; imaginary[j] = temp;
            }
        }
        for (int length = 2; length <= n; length <<= 1) {
            double angle = -2.0 * Math.PI / length;
            double wLengthReal = Math.cos(angle);
            double wLengthImaginary = Math.sin(angle);
            for (int i = 0; i < n; i += length) {
                double wReal = 1.0;
                double wImaginary = 0.0;
                for (int j = 0; j < length / 2; j++) {
                    int even = i + j;
                    int odd = even + length / 2;
                    double oddReal = real[odd] * wReal - imaginary[odd] * wImaginary;
                    double oddImaginary = real[odd] * wImaginary + imaginary[odd] * wReal;
                    real[odd] = real[even] - oddReal;
                    imaginary[odd] = imaginary[even] - oddImaginary;
                    real[even] += oddReal;
                    imaginary[even] += oddImaginary;
                    double nextReal = wReal * wLengthReal - wImaginary * wLengthImaginary;
                    wImaginary = wReal * wLengthImaginary + wImaginary * wLengthReal;
                    wReal = nextReal;
                }
            }
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stopCapture();
        call.resolve();
    }

    private synchronized void stopCapture() {
        capturing = false;
        AudioRecord current = audioRecord;
        audioRecord = null;
        if (current != null) {
            try { current.stop(); } catch (Exception ignored) {}
            current.release();
        }
        captureThread = null;
    }

    private void emitState(String state, String message) {
        Activity activity = getActivity();
        if (activity == null) return;
        activity.runOnUiThread(() -> {
            JSObject data = new JSObject();
            data.put("state", state);
            data.put("message", message);
            notifyListeners("stateChange", data, true);
        });
    }

    private static int clamp(int value, int minimum, int maximum) {
        return Math.max(minimum, Math.min(maximum, value));
    }

    @Override
    protected void handleOnDestroy() {
        stopCapture();
    }
}
