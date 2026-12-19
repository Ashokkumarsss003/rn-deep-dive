import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { Camera } from 'react-native-vision-camera';

export type CameraPermissionState =
  | 'checking'    // reading current status
  | 'prompt'      // not granted yet: show explanation, then ask
  | 'denied'      // user refused: offer retry + Open Settings
  | 'restricted'  // blocked by device policy / parental controls
  | 'granted';

export function useCameraPermission() {
  const [status, setStatus] = useState<CameraPermissionState>('checking');

  useEffect(() => {
    const s = Camera.getCameraPermissionStatus();
    setStatus(s === 'granted' ? 'granted' : s === 'restricted' ? 'restricted' : 'prompt');

    // If the user enables the permission in system Settings and comes back, pick it up.
    const sub = AppState.addEventListener('change', next => {
      if (next === 'active' && Camera.getCameraPermissionStatus() === 'granted') {
        setStatus('granted');
      }
    });
    return () => sub.remove();
  }, []);

  const request = useCallback(async () => {
    try {
      const result = await Camera.requestCameraPermission();
      setStatus(result === 'granted' ? 'granted' : 'denied');
    } catch {
      setStatus('denied');
    }
  }, []);

  return { status, request };
}