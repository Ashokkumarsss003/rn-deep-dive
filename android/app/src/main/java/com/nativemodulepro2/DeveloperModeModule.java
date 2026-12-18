package com.nativemodulepro2; // Replace with your actual package name

import android.content.Context;
import android.provider.Settings;
import androidx.annotation.NonNull;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

public class DeveloperModeModule extends ReactContextBaseJavaModule {

    private final ReactApplicationContext reactContext;

    public DeveloperModeModule(ReactApplicationContext reactContext) {
        super(reactContext);
        this.reactContext = reactContext;
    }

    @NonNull
    @Override
    public String getName() {
        return "DeveloperMode"; // Name used to access the module in JS
    }

    @ReactMethod
    public void isDeveloperModeEnabled(Promise promise) {
        try {
            Context context = getReactApplicationContext();
            int devOptions = Settings.Global.getInt(
                    context.getContentResolver(),
                    Settings.Global.DEVELOPMENT_SETTINGS_ENABLED,
                    0);
            // Returns true if value is 1, false if 0
            promise.resolve(devOptions == 1);
        } catch (Exception e) {
            promise.reject("ERROR", e.getMessage());
        }
    }
}
