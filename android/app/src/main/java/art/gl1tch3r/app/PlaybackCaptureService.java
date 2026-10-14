package art.gl1tch3r.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.SurfaceTexture;
import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioPlaybackCaptureConfiguration;
import android.media.AudioRecord;
import android.media.projection.MediaProjection;
import android.media.projection.MediaProjectionManager;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.Process;
import android.os.SystemClock;
import android.view.Surface;

import androidx.annotation.Nullable;
import androidx.core.app.NotificationCompat;

import java.lang.ref.WeakReference;
public class PlaybackCaptureService extends Service {
    public static final String ACTION_START = "art.gl1tch3r.app.START_PLAYBACK_CAPTURE";
    public static final String ACTION_STOP = "art.gl1tch3r.app.STOP_PLAYBACK_CAPTURE";
    public static final String EXTRA_RESULT_CODE = "projection_result_code";
    public static final String EXTRA_RESULT_DATA = "projection_result_data";

    private static final String CHANNEL_ID = "gl1tch3r_audio_capture";
    private static final int NOTIFICATION_ID = 31;
    private static final int SAMPLE_RATE = 48000;
    private static final int FFT_SIZE = 512;
    private static final double[] HANN_WINDOW = createHannWindow();
    private static WeakReference<Listener> listener = new WeakReference<>(null);

    public interface Listener {
        void onAudioFrame(int[] spectrum, int[] waveform, float level);
        void onStateChanged(String state, String message);
    }

    public static void setListener(Listener value) {
        listener = new WeakReference<>(value);
    }

    public static void clearListener(Listener value) {
        if (listener.get() == value) listener.clear();
    }

    private MediaProjection projection;
    private AudioRecord audioRecord;
    private VirtualDisplay virtualDisplay;
    private SurfaceTexture surfaceTexture;
    private Surface surface;
    private Thread captureThread;
    private volatile boolean capturing;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    @Override
    public void onCreate() {
        super.onCreate();
        createNotificationChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent == null) return START_NOT_STICKY;
        if (ACTION_STOP.equals(intent.getAction())) {
            stopCapture();
            stopSelf();
            return START_NOT_STICKY;
        }
        if (!ACTION_START.equals(intent.getAction())) return START_NOT_STICKY;

        startCaptureForeground();
        int resultCode = intent.getIntExtra(EXTRA_RESULT_CODE, 0);
        Intent resultData;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            resultData = intent.getParcelableExtra(EXTRA_RESULT_DATA, Intent.class);
        } else {
            resultData = intent.getParcelableExtra(EXTRA_RESULT_DATA);
        }
        if (resultData == null) {
            reportState("error", "Autorisation de capture Android absente.");
            stopSelf();
            return START_NOT_STICKY;
        }

        beginCapture(resultCode, resultData);
        return START_NOT_STICKY;
    }

    private void startCaptureForeground() {
        Notification notification = buildNotification("Activation du son système…");
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            startForeground(NOTIFICATION_ID, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PROJECTION);
        } else {
            startForeground(NOTIFICATION_ID, notification);
        }
    }

    private void beginCapture(int resultCode, Intent resultData) {
        releaseCapture(true);
        try {
            MediaProjectionManager manager = (MediaProjectionManager) getSystemService(Context.MEDIA_PROJECTION_SERVICE);
            projection = manager.getMediaProjection(resultCode, resultData);
            if (projection == null) throw new IllegalStateException("Jeton MediaProjection absent.");

            projection.registerCallback(new MediaProjection.Callback() {
                @Override
                public void onStop() {
                    reportState("stopped", "Capture du son système arrêtée.");
                    releaseCapture(false);
                    stopSelf();
                }
            }, mainHandler);

            surfaceTexture = new SurfaceTexture(0);
            surfaceTexture.setDefaultBufferSize(1, 1);
            surface = new Surface(surfaceTexture);
            virtualDisplay = projection.createVirtualDisplay(
                "GL1TCH3R audio",
                1,
                1,
                1,
                DisplayManager.VIRTUAL_DISPLAY_FLAG_AUTO_MIRROR,
                surface,
                null,
                mainHandler
            );

            AudioPlaybackCaptureConfiguration configuration = new AudioPlaybackCaptureConfiguration.Builder(projection)
                .addMatchingUsage(AudioAttributes.USAGE_MEDIA)
                .addMatchingUsage(AudioAttributes.USAGE_GAME)
                .addMatchingUsage(AudioAttributes.USAGE_UNKNOWN)
                .build();

            AudioFormat format = new AudioFormat.Builder()
                .setEncoding(AudioFormat.ENCODING_PCM_16BIT)
                .setSampleRate(SAMPLE_RATE)
                .setChannelMask(AudioFormat.CHANNEL_IN_MONO)
                .build();
            int minimum = AudioRecord.getMinBufferSize(SAMPLE_RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT);
            int bufferSize = Math.max(minimum, FFT_SIZE * 4);
            AudioRecord.Builder recordBuilder = new AudioRecord.Builder()
                .setAudioFormat(format)
                .setBufferSizeInBytes(bufferSize)
                .setAudioPlaybackCaptureConfig(configuration);
            audioRecord = recordBuilder.build();

            audioRecord.startRecording();
            capturing = true;
            captureThread = new Thread(this::captureLoop, "GL1TCH3R-SystemAudio");
            captureThread.start();
            updateNotification("Son système actif");
            reportState("active", "Le son système est analysé.");
        } catch (Exception error) {
            reportState("error", error.getMessage() == null ? "Impossible de capturer le son système." : error.getMessage());
            releaseCapture(true);
            stopSelf();
        }
    }

    private void captureLoop() {
        Process.setThreadPriority(Process.THREAD_PRIORITY_AUDIO);
        short[] readBuffer = new short[256];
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
            if (samplesAvailable < FFT_SIZE || now - lastFrameAt < 16_000_000L) continue;
            for (int i = 0; i < FFT_SIZE; i++) {
                frame[i] = analysisWindow[(writeIndex + i) % FFT_SIZE];
            }
            lastFrameAt = now;
            emitFrame(frame, FFT_SIZE, waveform, spectrum, real, imaginary);
        }
    }

    private void emitFrame(
        short[] buffer,
        int count,
        int[] waveform,
        int[] spectrum,
        double[] real,
        double[] imaginary
    ) {
        int offset = Math.max(0, count - FFT_SIZE);
        for (int i = 0; i < waveform.length; i++) {
            int sampleIndex = Math.min(count - 1, offset + i * 2);
            waveform[i] = clamp(Math.round(128f + buffer[sampleIndex] / 256f), 0, 255);
        }

        double sumSquares = 0.0;
        for (int i = 0; i < FFT_SIZE; i++) {
            int sampleIndex = Math.min(count - 1, offset + i);
            double sample = buffer[sampleIndex] / 32768.0;
            real[i] = sample * HANN_WINDOW[i];
            imaginary[i] = 0.0;
            sumSquares += sample * sample;
        }
        fft(real, imaginary);

        for (int i = 0; i < spectrum.length; i++) {
            double magnitude = Math.hypot(real[i], imaginary[i]) / (FFT_SIZE * 0.5);
            double decibels = 20.0 * Math.log10(Math.max(1e-8, magnitude));
            spectrum[i] = clamp((int) Math.round((decibels + 78.0) / 66.0 * 255.0), 0, 255);
        }
        float level = (float) Math.min(1.0, Math.sqrt(sumSquares / FFT_SIZE) * 3.6);

        Listener current = listener.get();
        if (current != null) current.onAudioFrame(spectrum, waveform, level);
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
                double temp = real[i];
                real[i] = real[j];
                real[j] = temp;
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

    private static int clamp(int value, int minimum, int maximum) {
        return Math.max(minimum, Math.min(maximum, value));
    }

    private void stopCapture() {
        releaseCapture(true);
        reportState("stopped", "Capture du son système arrêtée.");
    }

    private synchronized void releaseCapture(boolean stopProjection) {
        capturing = false;
        if (audioRecord != null) {
            try { audioRecord.stop(); } catch (Exception ignored) {}
            audioRecord.release();
            audioRecord = null;
        }
        if (virtualDisplay != null) {
            virtualDisplay.release();
            virtualDisplay = null;
        }
        if (surface != null) {
            surface.release();
            surface = null;
        }
        if (surfaceTexture != null) {
            surfaceTexture.release();
            surfaceTexture = null;
        }
        if (stopProjection && projection != null) {
            MediaProjection current = projection;
            projection = null;
            try { current.stop(); } catch (Exception ignored) {}
        } else {
            projection = null;
        }
        captureThread = null;
    }

    private void reportState(String state, String message) {
        Listener current = listener.get();
        if (current != null) current.onStateChanged(state, message);
    }

    private void createNotificationChannel() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return;
        NotificationChannel channel = new NotificationChannel(
            CHANNEL_ID,
            "Capture audio GL1TCH3R",
            NotificationManager.IMPORTANCE_LOW
        );
        channel.setDescription("Indique quand GL1TCH3R analyse le son du système.");
        getSystemService(NotificationManager.class).createNotificationChannel(channel);
    }

    private Notification buildNotification(String text) {
        return new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(R.mipmap.ic_launcher)
            .setContentTitle("GL1TCH3R")
            .setContentText(text)
            .setOngoing(true)
            .setSilent(true)
            .setCategory(NotificationCompat.CATEGORY_SERVICE)
            .build();
    }

    private void updateNotification(String text) {
        getSystemService(NotificationManager.class).notify(NOTIFICATION_ID, buildNotification(text));
    }

    @Override
    public void onDestroy() {
        releaseCapture(true);
        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
