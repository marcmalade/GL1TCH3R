package art.gl1tch3r.app;

import android.app.Activity;
import android.content.Context;
import android.media.midi.MidiDevice;
import android.media.midi.MidiDeviceInfo;
import android.media.midi.MidiManager;
import android.media.midi.MidiOutputPort;
import android.media.midi.MidiReceiver;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@CapacitorPlugin(name = "MidiInput")
public class MidiInputPlugin extends Plugin {
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final Map<Integer, MidiDevice> devices = new ConcurrentHashMap<>();
    private final Map<Integer, ArrayList<MidiOutputPort>> ports = new ConcurrentHashMap<>();
    private MidiManager midiManager;
    private MidiManager.DeviceCallback deviceCallback;
    private boolean registered;
    private int runningStatus;

    private final MidiReceiver receiver = new MidiReceiver() {
        @Override
        public void onSend(byte[] data, int offset, int count, long timestamp) {
            parseMidi(data, offset, count);
        }
    };

    @Override
    public void load() {
        midiManager = (MidiManager) getContext().getSystemService(Context.MIDI_SERVICE);
    }

    @PluginMethod
    public void start(PluginCall call) {
        if (midiManager == null) {
            call.reject("Le service MIDI Android est indisponible.");
            return;
        }
        registerDeviceCallback();
        MidiDeviceInfo[] infos = midiManager.getDevices();
        int inputDeviceCount = 0;
        for (MidiDeviceInfo info : infos) {
            if (info.getOutputPortCount() == 0) continue;
            inputDeviceCount++;
            openDevice(info);
        }
        JSObject result = new JSObject();
        result.put("deviceCount", inputDeviceCount);
        call.resolve(result);
    }

    private void registerDeviceCallback() {
        if (registered) return;
        deviceCallback = new MidiManager.DeviceCallback() {
            @Override
            public void onDeviceAdded(MidiDeviceInfo info) {
                openDevice(info);
            }

            @Override
            public void onDeviceRemoved(MidiDeviceInfo info) {
                closeDevice(info.getId());
                emitDeviceChange(false, deviceName(info));
            }
        };
        midiManager.registerDeviceCallback(deviceCallback, mainHandler);
        registered = true;
    }

    private void openDevice(MidiDeviceInfo info) {
        if (devices.containsKey(info.getId()) || info.getOutputPortCount() == 0) return;
        midiManager.openDevice(info, device -> {
            if (device == null) return;
            devices.put(info.getId(), device);
            ArrayList<MidiOutputPort> openedPorts = new ArrayList<>();
            for (int index = 0; index < info.getOutputPortCount(); index++) {
                MidiOutputPort port = device.openOutputPort(index);
                if (port == null) continue;
                port.connect(receiver);
                openedPorts.add(port);
            }
            ports.put(info.getId(), openedPorts);
            emitDeviceChange(true, deviceName(info));
        }, mainHandler);
    }

    private String deviceName(MidiDeviceInfo info) {
        Bundle properties = info.getProperties();
        String name = properties.getString(MidiDeviceInfo.PROPERTY_NAME);
        if (name == null || name.isEmpty()) name = properties.getString(MidiDeviceInfo.PROPERTY_PRODUCT);
        if (name == null || name.isEmpty()) name = "MIDI " + info.getId();
        return name;
    }

    private void emitDeviceChange(boolean connected, String name) {
        Activity activity = getActivity();
        if (activity == null) return;
        activity.runOnUiThread(() -> {
            JSObject data = new JSObject();
            data.put("connected", connected);
            data.put("name", name);
            notifyListeners("deviceChange", data, true);
        });
    }

    private void emitNote(int channel, int note, int velocity) {
        Activity activity = getActivity();
        if (activity == null) return;
        activity.runOnUiThread(() -> {
            JSObject data = new JSObject();
            data.put("channel", channel);
            data.put("note", note);
            data.put("velocity", velocity);
            notifyListeners("noteOn", data, true);
        });
    }

    private void parseMidi(byte[] data, int offset, int count) {
        int index = offset;
        int end = Math.min(data.length, offset + count);
        while (index < end) {
            int value = data[index] & 0xff;
            if (value >= 0xf8) {
                index++;
                continue;
            }
            if (value >= 0x80) {
                runningStatus = value;
                index++;
            }
            if (runningStatus < 0x80 || runningStatus >= 0xf0) {
                index++;
                continue;
            }
            int command = runningStatus & 0xf0;
            int dataLength = command == 0xc0 || command == 0xd0 ? 1 : 2;
            if (index + dataLength > end) return;
            int first = data[index] & 0x7f;
            int second = dataLength == 2 ? data[index + 1] & 0x7f : 0;
            if (command == 0x90 && second > 0) emitNote((runningStatus & 0x0f) + 1, first, second);
            index += dataLength;
        }
    }

    private void closeDevice(int deviceId) {
        ArrayList<MidiOutputPort> openedPorts = ports.remove(deviceId);
        if (openedPorts != null) {
            for (MidiOutputPort port : openedPorts) {
                try { port.close(); } catch (IOException ignored) {}
            }
        }
        MidiDevice device = devices.remove(deviceId);
        if (device != null) {
            try { device.close(); } catch (IOException ignored) {}
        }
    }

    @Override
    protected void handleOnDestroy() {
        if (midiManager != null && registered && deviceCallback != null) {
            midiManager.unregisterDeviceCallback(deviceCallback);
        }
        for (Integer deviceId : new ArrayList<>(devices.keySet())) closeDevice(deviceId);
        registered = false;
    }
}
