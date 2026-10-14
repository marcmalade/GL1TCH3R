package art.gl1tch3r.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.media.projection.MediaProjectionManager;
import android.os.Build;

import androidx.activity.result.ActivityResult;
import androidx.core.content.ContextCompat;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "PlaybackCapture")
public class PlaybackCapturePlugin extends Plugin implements PlaybackCaptureService.Listener {
    @Override
    public void load() {
        PlaybackCaptureService.setListener(this);
    }

    @PluginMethod
    public void isSupported(PluginCall call) {
        JSObject result = new JSObject();
        result.put("supported", Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q);
        call.resolve(result);
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) {
            call.reject("La capture du son système nécessite Android 10 ou plus récent.");
            return;
        }

        MediaProjectionManager manager = (MediaProjectionManager) getContext().getSystemService(Context.MEDIA_PROJECTION_SERVICE);
        if (manager == null) {
            call.reject("Le service de capture Android est indisponible.");
            return;
        }

        startActivityForResult(call, manager.createScreenCaptureIntent(), "projectionResult");
    }

    @ActivityCallback
    private void projectionResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("Capture du son système annulée.");
            return;
        }

        Intent serviceIntent = new Intent(getContext(), PlaybackCaptureService.class);
        serviceIntent.setAction(PlaybackCaptureService.ACTION_START);
        serviceIntent.putExtra(PlaybackCaptureService.EXTRA_RESULT_CODE, result.getResultCode());
        serviceIntent.putExtra(PlaybackCaptureService.EXTRA_RESULT_DATA, result.getData());
        ContextCompat.startForegroundService(getContext(), serviceIntent);

        JSObject response = new JSObject();
        response.put("started", true);
        call.resolve(response);
    }

    @PluginMethod
    public void stop(PluginCall call) {
        Intent serviceIntent = new Intent(getContext(), PlaybackCaptureService.class);
        getContext().stopService(serviceIntent);
        call.resolve();
    }

    @Override
    public void onAudioFrame(int[] spectrum, int[] waveform, float level) {
        Activity activity = getActivity();
        if (activity == null) return;
        // Materialise the payload on the capture thread so the service can
        // safely reuse its FFT buffers while the bridge dispatch is queued.
        JSObject data = new JSObject();
        data.put("spectrum", JSArray.from(spectrum));
        data.put("waveform", JSArray.from(waveform));
        data.put("level", level);
        activity.runOnUiThread(() -> {
            notifyListeners("audioFrame", data);
        });
    }

    @Override
    public void onStateChanged(String state, String message) {
        Activity activity = getActivity();
        if (activity == null) return;
        activity.runOnUiThread(() -> {
            JSObject data = new JSObject();
            data.put("state", state);
            data.put("message", message == null ? "" : message);
            notifyListeners("stateChange", data, true);
        });
    }

    @Override
    protected void handleOnDestroy() {
        PlaybackCaptureService.clearListener(this);
    }
}
