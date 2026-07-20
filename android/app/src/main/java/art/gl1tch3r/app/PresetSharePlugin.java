package art.gl1tch3r.app;

import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "PresetShare")
public class PresetSharePlugin extends Plugin {
    @PluginMethod
    public void share(PluginCall call) {
        String content = call.getString("content", "");
        String requestedName = call.getString("filename", "GL1TCH3R.gl1tch3r");
        if (content.isEmpty() || content.length() > 250_000) {
            call.reject("Preset vide ou trop volumineux.");
            return;
        }
        String filename = requestedName.replaceAll("[^A-Za-z0-9._-]", "_");
        if (!filename.endsWith(".gl1tch3r")) filename += ".gl1tch3r";
        try {
            File shareDirectory = new File(getContext().getCacheDir(), "preset-share");
            if (!shareDirectory.exists() && !shareDirectory.mkdirs()) {
                throw new IllegalStateException("Dossier de partage indisponible.");
            }
            File output = new File(shareDirectory, filename);
            try (FileOutputStream stream = new FileOutputStream(output, false)) {
                stream.write(content.getBytes(StandardCharsets.UTF_8));
            }
            Uri uri = FileProvider.getUriForFile(
                getContext(),
                getContext().getPackageName() + ".fileprovider",
                output
            );
            Intent intent = new Intent(Intent.ACTION_SEND);
            intent.setType("application/json");
            intent.putExtra(Intent.EXTRA_STREAM, uri);
            intent.putExtra(Intent.EXTRA_TEXT, "GL1TCH3R · " + filename.replace(".gl1tch3r", ""));
            intent.setClipData(ClipData.newRawUri("GL1TCH3R preset", uri));
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            getActivity().startActivity(Intent.createChooser(intent, "Partager le seed GL1TCH3R"));
            JSObject result = new JSObject();
            result.put("shared", true);
            call.resolve(result);
        } catch (Exception error) {
            call.reject(error.getMessage() == null ? "Partage impossible." : error.getMessage());
        }
    }
}
