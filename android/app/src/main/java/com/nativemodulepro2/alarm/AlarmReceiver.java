
package com.nativemodulepro2.alarm;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.util.Log;

public class AlarmReceiver extends BroadcastReceiver {

    private static final String TAG = "AlarmReceiver";

    @Override
    public void onReceive(Context context, Intent intent) {

        int alarmId = intent.getIntExtra(
            AlarmScheduler.EXTRA_ALARM_ID,
            -1
        );

        if (alarmId == -1) {
            Log.e(TAG, "Invalid alarm ID");
            return;
        }

        // Check whether this alarm is still pending
        if (!AlarmScheduler.isPending(context, alarmId)) {
            Log.w(TAG, "Alarm is no longer pending: " + alarmId);
            return;
        }

        // Retrieve the selected music URI
        String musicUri = AlarmScheduler.getMusicUri(
            context,
            alarmId
        );

        if (musicUri == null || musicUri.isEmpty()) {
            Log.e(TAG, "Music URI not found for alarm: " + alarmId);
            AlarmScheduler.markTriggered(context, alarmId);
            return;
        }

        // Mark alarm as triggered
        AlarmScheduler.markTriggered(context, alarmId);

        // Start native playback service
        Intent serviceIntent = new Intent(
            context,
            AlarmPlaybackService.class
        );

        serviceIntent.setAction(
            AlarmPlaybackService.ACTION_START
        );

        serviceIntent.putExtra(
            AlarmPlaybackService.EXTRA_MUSIC_URI,
            musicUri
        );

        serviceIntent.putExtra(
            AlarmScheduler.EXTRA_ALARM_ID,
            alarmId
        );

        try {

            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                context.startForegroundService(serviceIntent);
            } else {
                context.startService(serviceIntent);
            }

            Log.d(TAG, "Alarm triggered: " + alarmId);

        } catch (Exception exception) {

            Log.e(
                TAG,
                "Unable to start alarm playback service",
                exception
            );
        }
    }
}
