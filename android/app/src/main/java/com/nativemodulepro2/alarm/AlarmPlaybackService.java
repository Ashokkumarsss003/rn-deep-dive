
package com.nativemodulepro2.alarm;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.util.Log;

import androidx.annotation.Nullable;

public class AlarmPlaybackService extends Service {

    private static final String TAG = "AlarmPlaybackService";

    public static final String ACTION_START =
        "com.nativemodulepro2.alarm.START";

    public static final String ACTION_STOP =
        "com.nativemodulepro2.alarm.STOP";

    public static final String EXTRA_MUSIC_URI = "music_uri";

    private static final String CHANNEL_ID = "alarm_playback_channel";

    private static final int NOTIFICATION_ID = 2001;

    private MediaPlayer mediaPlayer;

    private VolumeController volumeController;

    private boolean isPreparing = false;

    @Override
    public void onCreate() {
        super.onCreate();

        volumeController = new VolumeController();

        createNotificationChannel();

        Log.d(TAG, "Alarm service created");
    }

    @Override
    public int onStartCommand(
        Intent intent,
        int flags,
        int startId
    ) {

        if (intent == null) {
            stopAlarm();
            return START_NOT_STICKY;
        }

        String action = intent.getAction();

        if (ACTION_STOP.equals(action)) {

            stopAlarm();

            return START_NOT_STICKY;
        }

        if (ACTION_START.equals(action)) {

            String musicUri = intent.getStringExtra(
                EXTRA_MUSIC_URI
            );

            if (musicUri == null || musicUri.isEmpty()) {

                Log.e(TAG, "Music URI is missing");

                stopAlarm();

                return START_NOT_STICKY;
            }

            try {

                // Start foreground service immediately.
                startAlarmForeground();

                // Start music playback.
                playMusic(musicUri);

            } catch (Exception exception) {

                Log.e(TAG, "Unable to start alarm", exception);

                stopAlarm();
            }
        }

        return START_NOT_STICKY;
    }

    // Start foreground service
    private void startAlarmForeground() {

        Notification notification = createNotification();

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {

            startForeground(
                NOTIFICATION_ID,
                notification,
                ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK
            );

        } else {

            startForeground(
                NOTIFICATION_ID,
                notification
            );
        }
    }

    // Play selected music
    private void playMusic(String musicUri) {

        releasePlayer();

        try {

            isPreparing = true;

            mediaPlayer = new MediaPlayer();

            mediaPlayer.setAudioAttributes(
                new AudioAttributes.Builder()
                    .setUsage(AudioAttributes.USAGE_ALARM)
                    .setContentType(
                        AudioAttributes.CONTENT_TYPE_MUSIC
                    )
                    .build()
            );

            mediaPlayer.setDataSource(
                getApplicationContext(),
                Uri.parse(musicUri)
            );

            mediaPlayer.setLooping(true);

            mediaPlayer.setOnPreparedListener(player -> {

                isPreparing = false;

                // Initial volume: 1%
                player.setVolume(0.01f, 0.01f);

                player.start();

                // Start gradual volume increase.
                volumeController.start(player);

                Log.d(TAG, "Alarm music started");
            });

            mediaPlayer.setOnErrorListener(
                (player, what, extra) -> {

                    Log.e(
                        TAG,
                        "MediaPlayer error: " + what + ", " + extra
                    );

                    stopAlarm();

                    return true;
                }
            );

            mediaPlayer.prepareAsync();

        } catch (Exception exception) {

            isPreparing = false;

            Log.e(TAG, "Music playback failed", exception);

            stopAlarm();
        }
    }

    // Create notification
    private Notification createNotification() {

        Intent stopIntent = new Intent(
            this,
            AlarmPlaybackService.class
        );

        stopIntent.setAction(ACTION_STOP);

        PendingIntent stopPendingIntent =
            PendingIntent.getService(
                this,
                3001,
                stopIntent,
                PendingIntent.FLAG_UPDATE_CURRENT |
                    PendingIntent.FLAG_IMMUTABLE
            );

        Intent openIntent = getPackageManager()
            .getLaunchIntentForPackage(getPackageName());

        PendingIntent openPendingIntent = null;

        if (openIntent != null) {

            openPendingIntent = PendingIntent.getActivity(
                this,
                3002,
                openIntent,
                PendingIntent.FLAG_UPDATE_CURRENT |
                    PendingIntent.FLAG_IMMUTABLE
            );
        }

        Notification.Builder builder;

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {

            builder = new Notification.Builder(
                this,
                CHANNEL_ID
            );

        } else {

            builder = new Notification.Builder(this);

            builder.setPriority(Notification.PRIORITY_HIGH);
        }

        builder
            .setContentTitle("Alarm is ringing")
            .setContentText("Your selected music is playing")
            .setSmallIcon(
                android.R.drawable.ic_lock_idle_alarm
            )
            .setOngoing(true)
            .setCategory(Notification.CATEGORY_ALARM)
            .setVisibility(Notification.VISIBILITY_PUBLIC)
            .addAction(
                android.R.drawable.ic_media_pause,
                "Stop Alarm",
                stopPendingIntent
            );

        if (openPendingIntent != null) {
            builder.setContentIntent(openPendingIntent);
        }

        return builder.build();
    }

    // Create notification channel
    private void createNotificationChannel() {

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {

            NotificationChannel channel =
                new NotificationChannel(
                    CHANNEL_ID,
                    "Alarm Playback",
                    NotificationManager.IMPORTANCE_HIGH
                );

            channel.setDescription(
                "Notifications for active alarms"
            );

            channel.setLockscreenVisibility(
                Notification.VISIBILITY_PUBLIC
            );

            NotificationManager manager =
                getSystemService(NotificationManager.class);

            if (manager != null) {
                manager.createNotificationChannel(channel);
            }
        }
    }

    // Release MediaPlayer resources
    private void releasePlayer() {

        if (volumeController != null) {
            volumeController.stop();
        }

        if (mediaPlayer != null) {

            mediaPlayer.setOnPreparedListener(null);
            mediaPlayer.setOnErrorListener(null);

            try {
                if (mediaPlayer.isPlaying()) {
                    mediaPlayer.stop();
                }
            } catch (IllegalStateException exception) {
                Log.w(TAG, "Player already stopped");
            }

            mediaPlayer.release();

            mediaPlayer = null;
        }

        isPreparing = false;
    }

    // Stop alarm completely
    private void stopAlarm() {

        Log.d(TAG, "Stopping alarm");

        releasePlayer();

        stopForeground(true);

        stopSelf();
    }

    @Override
    public void onDestroy() {

        releasePlayer();

        Log.d(TAG, "Alarm service destroyed");

        super.onDestroy();
    }

    @Nullable
    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
