
package com.nativemodulepro2.alarm;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.util.Log;

import java.util.Map;

public class BootReceiver extends BroadcastReceiver {

    private static final String TAG = "BootReceiver";

    @Override
    public void onReceive(Context context, Intent intent) {

        if (!Intent.ACTION_BOOT_COMPLETED.equals(
            intent.getAction()
        )) {
            return;
        }

        SharedPreferences preferences =
            context.getSharedPreferences(
                AlarmScheduler.PREFS,
                Context.MODE_PRIVATE
            );

        if (!AlarmScheduler.canScheduleExact(context)) {
            Log.w(TAG, "Exact alarm access is not available");
            return;
        }

        long currentTime = System.currentTimeMillis();

        for (Map.Entry<String, ?> entry :
            preferences.getAll().entrySet()) {

            String key = entry.getKey();

            if (!key.startsWith("alarm_") ||
                !key.endsWith("_pending")) {
                continue;
            }

            if (!(entry.getValue() instanceof Boolean) ||
                !((Boolean) entry.getValue())) {
                continue;
            }

            try {

                String idString = key.substring(
                    "alarm_".length(),
                    key.length() - "_pending".length()
                );

                int alarmId = Integer.parseInt(idString);

                long alarmTime = AlarmScheduler.getAlarmTime(
                    context,
                    alarmId
                );

                String musicUri = AlarmScheduler.getMusicUri(
                    context,
                    alarmId
                );

                if (alarmTime <= currentTime ||
                    musicUri == null) {
                    AlarmScheduler.cancel(context, alarmId);
                    continue;
                }

                AlarmScheduler.schedule(
                    context,
                    alarmId,
                    alarmTime,
                    musicUri
                );

                Log.d(
                    TAG,
                    "Restored alarm: " + alarmId
                );

            } catch (Exception exception) {

                Log.e(
                    TAG,
                    "Unable to restore alarm",
                    exception
                );
            }
        }
    }
}
