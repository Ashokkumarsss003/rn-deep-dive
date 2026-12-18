import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, Image, Linking, Modal, StyleSheet, Text, View } from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PrimaryButton from './PrimaryButton';
import { useCameraPermission } from '../hooks/useCameraPermission';
import { COLORS } from '../utils/constants';

interface Props {
  visible: boolean;
  onClose: () => void;
  onUsePhoto: (uri: string) => void; // file:// URI of the TEMPORARY capture
}

export default function CameraModal({ visible, onClose, onUsePhoto }: Props) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      {/* Mounted only while open, so the camera is released and the permission
          check runs at the moment the user actually needs the camera. */}
      {visible && <Body onClose={onClose} onUsePhoto={onUsePhoto} />}
    </Modal>
  );
}

function Body({ onClose, onUsePhoto }: Omit<Props, 'visible'>) {
  const insets = useSafeAreaInsets();
  const { status, request } = useCameraPermission();
  const cameraRef = useRef<Camera>(null);

  const backDevice = useCameraDevice('back');
  const frontDevice = useCameraDevice('front');
  const [position, setPosition] = useState<'back' | 'front'>('back');
  const device = position === 'back' ? backDevice ?? frontDevice : frontDevice ?? backDevice;

  const [appActive, setAppActive] = useState(AppState.currentState === 'active');
  const [captured, setCaptured] = useState<string | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [captureError, setCaptureError] = useState<string | null>(null);

  useEffect(() => {
    const sub = AppState.addEventListener('change', s => setAppActive(s === 'active'));
    return () => sub.remove();
  }, []);

  const handleCapture = async () => {
    if (isCapturing || !cameraRef.current) return; // guards double taps
    setIsCapturing(true);
    setCaptureError(null);
    try {
      const photo = await cameraRef.current.takePhoto({ flash: 'off' });
      setCaptured(`file://${photo.path}`);
    } catch (e) {
      console.warn('takePhoto failed', e);
      setCaptureError('Could not capture the photo. Please try again.');
    } finally {
      setIsCapturing(false);
    }
  };

  // 1. Checking permission
  if (status === 'checking') {
    return <View style={styles.center}><ActivityIndicator size="large" color="#fff" /></View>;
  }

  // 2. Permission not granted
  if (status !== 'granted') {
    return (
      <View style={styles.permission}>
        <Text style={styles.permTitle}>
          {status === 'restricted' ? 'Camera is restricted' : 'Camera access needed'}
        </Text>
        <Text style={styles.permText}>
          {status === 'prompt' &&
            "The camera is used only to take the visitor's photo. The photo is stored on this device and is never uploaded."}
          {status === 'denied' &&
            'Camera permission was denied. Allow it to take visitor photos. If no prompt appears, enable it in system Settings.'}
          {status === 'restricted' &&
            'Camera access is restricted on this device (for example by parental controls or a device policy), so photos cannot be taken.'}
        </Text>

        {status === 'prompt' && <PrimaryButton title="Allow camera" onPress={request} style={styles.permBtn} />}
        {status === 'denied' && (
          <>
            <PrimaryButton title="Try again" onPress={request} style={styles.permBtn} />
            <PrimaryButton title="Open Settings" variant="secondary" onPress={() => Linking.openSettings()} style={styles.permBtn} />
          </>
        )}
        <PrimaryButton title="Cancel" variant="secondary" onPress={onClose} style={styles.permBtn} />
      </View>
    );
  }

  // 3. Permission OK but no camera hardware
  if (!device) {
    return (
      <View style={styles.permission}>
        <Text style={styles.permTitle}>No camera available</Text>
        <Text style={styles.permText}>This device does not have a usable camera.</Text>
        <PrimaryButton title="Close" variant="secondary" onPress={onClose} style={styles.permBtn} />
      </View>
    );
  }

  // 4. Review captured photo: retake or use
  if (captured) {
    return (
      <View style={styles.black}>
        <Image source={{ uri: captured }} style={StyleSheet.absoluteFill} resizeMode="contain" />
        <View style={[styles.controls, { paddingBottom: insets.bottom + 16 }]}>
          <PrimaryButton title="Retake" variant="secondary" onPress={() => setCaptured(null)} style={styles.half} />
          <PrimaryButton title="Use photo" onPress={() => onUsePhoto(captured)} style={styles.half} />
        </View>
      </View>
    );
  }

  // 5. Live camera
  return (
    <View style={styles.black}>
      <Camera
        ref={cameraRef}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={appActive}
        photo
      />
      {captureError && <Text style={[styles.captureError, { top: insets.top + 12 }]}>{captureError}</Text>}
      <View style={[styles.controls, { paddingBottom: insets.bottom + 16 }]}>
        <PrimaryButton title="Cancel" variant="secondary" onPress={onClose} style={styles.third} />
        <PrimaryButton title="Capture" onPress={handleCapture} loading={isCapturing} style={styles.third} />
        {backDevice && frontDevice ? (
          <PrimaryButton
            title="Flip"
            variant="secondary"
            onPress={() => setPosition(p => (p === 'back' ? 'front' : 'back'))}
            style={styles.third}
          />
        ) : (
          <View style={styles.third} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  black: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' },
  permission: { flex: 1, backgroundColor: COLORS.background, justifyContent: 'center', padding: 24 },
  permTitle: { fontSize: 20, fontWeight: '700', color: COLORS.text, textAlign: 'center' },
  permText: { color: COLORS.muted, textAlign: 'center', marginTop: 10, marginBottom: 20, lineHeight: 20 },
  permBtn: { marginBottom: 10 },
  controls: { position: 'absolute', bottom: 0, left: 0, right: 0, flexDirection: 'row', gap: 10, paddingHorizontal: 16, paddingTop: 12, backgroundColor: 'rgba(0,0,0,0.45)' },
  half: { flex: 1 },
  third: { flex: 1 },
  captureError: { position: 'absolute', alignSelf: 'center', color: '#fff', backgroundColor: COLORS.danger, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
});