
package com.nativemodulepro2.alarm;

import android.app.Activity;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;

import com.facebook.react.bridge.ActivityEventListener;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableMap;

public class AlarmModule extends ReactContextBaseJavaModule
    implements ActivityEventListener {

    private static final String TAG = "AlarmModule";

    private static final int PICK_MUSIC_REQUEST = 5001;

    private Promise pickerPromise;

    public AlarmModule(ReactApplicationContext context) {

        super(context);

        context.addActivityEventListener(this);
    }

    @Override
    public String getName() {
        return "AlarmModule";
    }

    // Open Android music picker
    @ReactMethod
    public void selectMusic(Promise promise) {

        Activity activity = getCurrentActivity();

        if (activity == null) {

            promise.reject(
                "NO_ACTIVITY",
                "Activity is not available"
            );

            return;
        }

        if (pickerPromise != null) {

            promise.reject(
                "PICKER_BUSY",
                "Music picker is already open"
            );

            return;
        }

        pickerPromise = promise;

        try {

            Intent intent = new Intent(
                Intent.ACTION_OPEN_DOCUMENT
            );

            intent.addCategory(
                Intent.CATEGORY_OPENABLE
            );

            intent.setType("audio/*");

            intent.addFlags(
                Intent.FLAG_GRANT_READ_URI_PERMISSION |
                Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION
            );

            activity.startActivityForResult(
                intent,
                PICK_MUSIC_REQUEST
            );

        } catch (Exception exception) {

            pickerPromise = null;

            promise.reject(
                "PICKER_ERROR",
                exception
            );
        }
    }

    // Check exact alarm permission
    @ReactMethod
    public void canScheduleExact(Promise promise) {

        promise.resolve(
            AlarmScheduler.canScheduleExact(
                getReactApplicationContext()
            )
        );
    }

    // Open exact alarm permission settings
    @ReactMethod
    public void requestExactAlarmAccess(Promise promise) {

        try {

            if (AlarmScheduler.canScheduleExact(
                getReactApplicationContext()
            )) {
                promise.resolve(true);
                return;
            }

            AlarmScheduler.openExactAlarmSettings(
                getReactApplicationContext()
            );

            // Permission must be checked again after returning.
            promise.resolve(true);

        } catch (Exception exception) {

            promise.reject(
                "ALARM_PERMISSION_ERROR",
                exception
            );
        }
    }

    // Schedule default alarm
    @ReactMethod
    public void scheduleAlarm(
        double timestamp,
        String musicUri,
        Promise promise
    ) {

        scheduleInternal(
            AlarmScheduler.DEFAULT_ALARM_ID,
            timestamp,
            musicUri,
            promise
        );
    }

    // Schedule alarm with unique ID
    @ReactMethod
    public void scheduleAlarmWithId(
        int alarmId,
        double timestamp,
        String musicUri,
        Promise promise
    ) {

        scheduleInternal(
            alarmId,
            timestamp,
            musicUri,
            promise
        );
    }

    private void scheduleInternal(
        int alarmId,
        double timestamp,
        String musicUri,
        Promise promise
    ) {

        try {

            AlarmScheduler.schedule(
                getReactApplicationContext(),
                alarmId,
                (long) timestamp,
                musicUri
            );

            promise.resolve(true);

        } catch (Exception exception) {

            promise.reject(
                "SCHEDULE_ERROR",
                exception
            );
        }
    }

    // Cancel default alarm
    @ReactMethod
    public void cancelAlarm(Promise promise) {

        cancelInternal(
            AlarmScheduler.DEFAULT_ALARM_ID,
            promise
        );
    }

    // Cancel alarm using unique ID
    @ReactMethod
    public void cancelAlarmById(
        int alarmId,
        Promise promise
    ) {

        cancelInternal(alarmId, promise);
    }

    private void cancelInternal(
        int alarmId,
        Promise promise
    ) {

        try {

            AlarmScheduler.cancel(
                getReactApplicationContext(),
                alarmId
            );

            promise.resolve(true);

        } catch (Exception exception) {

            promise.reject(
                "CANCEL_ERROR",
                exception
            );
        }
    }

    // Stop currently playing alarm
    @ReactMethod
    public void stopAlarm(Promise promise) {

        try {

            Intent intent = new Intent(
                getReactApplicationContext(),
                AlarmPlaybackService.class
            );

            intent.setAction(
                AlarmPlaybackService.ACTION_STOP
            );

            getReactApplicationContext().startService(intent);

            promise.resolve(true);

        } catch (Exception exception) {

            promise.reject(
                "STOP_ERROR",
                exception
            );
        }
    }

    // Handle music picker result
    @Override
    public void onActivityResult(
        Activity activity,
        int requestCode,
        int resultCode,
        Intent data
    ) {

        if (requestCode != PICK_MUSIC_REQUEST) {
            return;
        }

        if (pickerPromise == null) {
            return;
        }

        Promise promise = pickerPromise;

        pickerPromise = null;

        if (
            resultCode != Activity.RESULT_OK ||
            data == null
        ) {

            promise.reject(
                "PICK_CANCELLED",
                "Music selection cancelled"
            );

            return;
        }

        Uri uri = data.getData();

        if (uri == null) {

            promise.reject(
                "INVALID_URI",
                "Selected music URI is invalid"
            );

            return;
        }

        try {

            int readFlags = data.getFlags() &
                Intent.FLAG_GRANT_READ_URI_PERMISSION;

            // Persist permission for future alarm playback.
            getReactApplicationContext()
                .getContentResolver()
                .takePersistableUriPermission(
                    uri,
                    readFlags
                );

            String fileName = getFileName(uri);

            WritableMap result = Arguments.createMap();

            result.putString("uri", uri.toString());

            result.putString("name", fileName);

            promise.resolve(result);

        } catch (Exception exception) {

            promise.reject(
                "MUSIC_PERMISSION_ERROR",
                exception
            );
        }
    }

    // Get selected music file name
    private String getFileName(Uri uri) {

        String fileName = "Selected Music";

        Cursor cursor = getReactApplicationContext()
            .getContentResolver()
            .query(
                uri,
                null,
                null,
                null,
                null
            );

        if (cursor != null) {

            try {

                int columnIndex = cursor.getColumnIndex(
                    OpenableColumns.DISPLAY_NAME
                );

                if (
                    cursor.moveToFirst() &&
                    columnIndex >= 0
                ) {

                    String name = cursor.getString(
                        columnIndex
                    );

                    if (name != null && !name.isEmpty()) {
                        fileName = name;
                    }
                }

            } finally {

                cursor.close();
            }
        }

        return fileName;
    }

    @Override
    public void onNewIntent(Intent intent) {
        // No additional handling required.
    }
}
