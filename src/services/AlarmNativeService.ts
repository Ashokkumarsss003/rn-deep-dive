
import { NativeModules, Platform } from 'react-native';

export interface MusicFile {
  uri: string;
  name: string;
}

interface AlarmNativeInterface {
  selectMusic(): Promise<MusicFile>;

  canScheduleExact(): Promise<boolean>;

  requestExactAlarmAccess(): Promise<boolean>;

  scheduleAlarm(
    timestamp: number,
    musicUri: string
  ): Promise<boolean>;

  scheduleAlarmWithId(
    alarmId: number,
    timestamp: number,
    musicUri: string
  ): Promise<boolean>;

  cancelAlarm(): Promise<boolean>;

  cancelAlarmById(alarmId: number): Promise<boolean>;

  stopAlarm(): Promise<boolean>;
}

const { AlarmModule } = NativeModules;

if (Platform.OS !== 'android' || !AlarmModule) {
  throw new Error('Android AlarmModule is unavailable.');
}

const AlarmNativeService: AlarmNativeInterface = {

  selectMusic: () => AlarmModule.selectMusic(),

  canScheduleExact: () => AlarmModule.canScheduleExact(),

  requestExactAlarmAccess: () =>
    AlarmModule.requestExactAlarmAccess(),

  scheduleAlarm: (timestamp, musicUri) =>
    AlarmModule.scheduleAlarm(timestamp, musicUri),

  scheduleAlarmWithId: (alarmId, timestamp, musicUri) =>
    AlarmModule.scheduleAlarmWithId(
      alarmId,
      timestamp,
      musicUri
    ),

  cancelAlarm: () => AlarmModule.cancelAlarm(),

  cancelAlarmById: alarmId =>
    AlarmModule.cancelAlarmById(alarmId),

  stopAlarm: () => AlarmModule.stopAlarm(),
};

export default AlarmNativeService;
