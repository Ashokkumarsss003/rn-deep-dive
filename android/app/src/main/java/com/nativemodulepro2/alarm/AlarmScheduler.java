
package com.nativemodulepro2.alarm;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import java.util.concurrent.TimeUnit;

public class AlarmScheduler {

    public static final String PREFS = "alarm_preferences";

    public static final int DEFAULT_ALARM_ID = 1001;

    public static final String EXTRA_ALARM_ID = "alarm_id";

    private static final String KEY_PREFIX = "alarm_";

    private static String getTimeKey(int alarmId) {
        return KEY_PREFIX + alarmId + "_time";
    }

    private static String getUriKey(int alarmId) {
        return KEY_PREFIX + alarmId + "_uri";
    }

    private static String getPendingKey(int alarmId) {
        return KEY_PREFIX + alarmId + "_pending";
    }

    private AlarmScheduler() {
        // Utility class
    }

    // Check exact alarm permission
    public static boolean canScheduleExact(Context context) {

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {

            AlarmManager manager = (AlarmManager) context.getSystemService(
                    Context.ALARM_SERVICE);

            return manager != null &&
                    manager.canScheduleExactAlarms();
        }

        return true;
    }

    // Open Android exact alarm settings
    public static void openExactAlarmSettings(Context context) {

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {

            Intent intent = new Intent(
                    Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                    Uri.parse("package:" + context.getPackageName()));

            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);

            context.startActivity(intent);
        }
    }

    // Schedule an alarm using the default ID
    public static void schedule(
            Context context,
            long timestamp,
            String musicUri) {
        schedule(
                context,
                DEFAULT_ALARM_ID,
                timestamp,
                musicUri);
    }

    // Schedule an alarm using a unique ID
    public static void schedule(
            Context context,
            int alarmId,
            long timestamp,
            String musicUri) {

        if (timestamp <= System.currentTimeMillis()) {
            throw new IllegalArgumentException(
                    "Alarm time must be in the future");
        }

        if (musicUri == null || musicUri.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Music URI cannot be empty");
        }

        if (!canScheduleExact(context)) {
            throw new SecurityException(
                    "Exact alarm permission is required");
        }

        AlarmManager manager = (AlarmManager) context.getSystemService(
                Context.ALARM_SERVICE);

        if (manager == null) {
            throw new IllegalStateException(
                    "AlarmManager is unavailable");
        }

        Intent receiverIntent = new Intent(
                context,
                AlarmReceiver.class);

        receiverIntent.setAction("com.nativemodulepro2.ALARM_TRIGGER");

        receiverIntent.setData(
                Uri.parse("customalarm://alarm/" + alarmId));

        receiverIntent.putExtra(EXTRA_ALARM_ID, alarmId);

        PendingIntent alarmPendingIntent = PendingIntent.getBroadcast(
                context,
                alarmId,
                receiverIntent,
                PendingIntent.FLAG_UPDATE_CURRENT |
                        PendingIntent.FLAG_IMMUTABLE);

        Intent launchIntent = context.getPackageManager()
                .getLaunchIntentForPackage(
                        context.getPackageName());

        if (launchIntent == null) {
            throw new IllegalStateException(
                    "Application launch activity not found");
        }

        launchIntent.setData(
                Uri.parse("customalarm://open/" + alarmId));

        PendingIntent showPendingIntent = PendingIntent.getActivity(
                context,
                alarmId,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT |
                        PendingIntent.FLAG_IMMUTABLE);

        // Save alarm information
        context.getSharedPreferences(
                PREFS,
                Context.MODE_PRIVATE)
                .edit()
                .putLong(getTimeKey(alarmId), timestamp)
                .putString(getUriKey(alarmId), musicUri)
                .putBoolean(getPendingKey(alarmId), true)
                .apply();

        try {

            AlarmManager.AlarmClockInfo alarmClockInfo = new AlarmManager.AlarmClockInfo(
                    timestamp,
                    showPendingIntent);

            manager.setAlarmClock(
                    alarmClockInfo,
                    alarmPendingIntent);

        } catch (RuntimeException exception) {

            context.getSharedPreferences(
                    PREFS,
                    Context.MODE_PRIVATE)
                    .edit()
                    .putBoolean(getPendingKey(alarmId), false)
                    .apply();

            throw exception;
        }
    }

    // Cancel a specific alarm
    public static void cancel(Context context, int alarmId) {

        AlarmManager manager = (AlarmManager) context.getSystemService(
                Context.ALARM_SERVICE);

        if (manager != null) {

            Intent intent = new Intent(
                    context,
                    AlarmReceiver.class);

            intent.setAction("com.nativemodulepro2.ALARM_TRIGGER");

            intent.setData(
                    Uri.parse("customalarm://alarm/" + alarmId));

            PendingIntent pendingIntent = PendingIntent.getBroadcast(
                    context,
                    alarmId,
                    intent,
                    PendingIntent.FLAG_UPDATE_CURRENT |
                            PendingIntent.FLAG_IMMUTABLE);

            manager.cancel(pendingIntent);
            pendingIntent.cancel();
        }

        context.getSharedPreferences(
                PREFS,
                Context.MODE_PRIVATE)
                .edit()
                .putBoolean(getPendingKey(alarmId), false)
                .apply();
    }

    // Cancel the default alarm
    public static void cancel(Context context) {
        cancel(context, DEFAULT_ALARM_ID);
    }

    // Read saved alarm details
    public static long getAlarmTime(
            Context context,
            int alarmId) {
        return context.getSharedPreferences(
                PREFS,
                Context.MODE_PRIVATE).getLong(getTimeKey(alarmId), 0);
    }

    public static String getMusicUri(
            Context context,
            int alarmId) {
        return context.getSharedPreferences(
                PREFS,
                Context.MODE_PRIVATE).getString(getUriKey(alarmId), null);
    }

    public static boolean isPending(
            Context context,
            int alarmId) {
        return context.getSharedPreferences(
                PREFS,
                Context.MODE_PRIVATE).getBoolean(getPendingKey(alarmId), false);
    }

    public static void markTriggered(
            Context context,
            int alarmId) {
        context.getSharedPreferences(
                PREFS,
                Context.MODE_PRIVATE)
                .edit()
                .putBoolean(getPendingKey(alarmId), false)
                .apply();
    }
}