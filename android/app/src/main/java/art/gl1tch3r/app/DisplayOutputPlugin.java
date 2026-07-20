package art.gl1tch3r.app;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.hardware.display.DisplayManager;
import android.provider.Settings;
import android.view.Display;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "DisplayOutput")
public class DisplayOutputPlugin extends Plugin {
    @PluginMethod
    public void getStatus(PluginCall call) {
        DisplayManager manager = (DisplayManager) getContext().getSystemService(Context.DISPLAY_SERVICE);
        Display[] displays = manager == null
            ? new Display[0]
            : manager.getDisplays(DisplayManager.DISPLAY_CATEGORY_PRESENTATION);
        JSArray names = new JSArray();
        for (Display display : displays) names.put(display.getName());
        JSObject result = new JSObject();
        result.put("connected", displays.length > 0);
        result.put("externalDisplays", displays.length);
        result.put("names", names);
        call.resolve(result);
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        Activity activity = getActivity();
        if (activity == null) {
            call.reject("L’écran de réglages Android est indisponible.");
            return;
        }
        Intent intent = new Intent(Settings.ACTION_CAST_SETTINGS);
        if (intent.resolveActivity(activity.getPackageManager()) == null) {
            intent = new Intent(Settings.ACTION_WIRELESS_SETTINGS);
        }
        if (intent.resolveActivity(activity.getPackageManager()) == null) {
            intent = new Intent(Settings.ACTION_SETTINGS);
        }
        try {
            activity.startActivity(intent);
            call.resolve();
        } catch (Exception error) {
            call.reject("Impossible d’ouvrir les réglages de diffusion Android.", error);
        }
    }
}
