import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import SafeImage from './SafeImage';
import CameraModal from './CameraModal';
import PrimaryButton from './PrimaryButton';
import { COLORS } from '../utils/constants';

interface Props {
  photoUri: string | null;                 // temp capture URI, or saved photo URI when editing
  onPhotoChange: (uri: string) => void;
  error?: string;
}

export default function PhotoCapture({ photoUri, onPhotoChange, error }: Props) {
  const [cameraOpen, setCameraOpen] = useState(false);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Visitor photo *</Text>

      <Pressable onPress={() => setCameraOpen(true)} style={[styles.frame, !!error && styles.frameError]}>
        <SafeImage uri={photoUri} style={styles.image} fallbackLabel="Tap to take photo" />
      </Pressable>

      <PrimaryButton
        title={photoUri ? 'Retake photo' : 'Take photo'}
        variant="secondary"
        onPress={() => setCameraOpen(true)}
        style={styles.btn}
      />
      {!!error && <Text style={styles.error}>{error}</Text>}

      <CameraModal
        visible={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onUsePhoto={uri => {
          onPhotoChange(uri);
          setCameraOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontWeight: '600', color: COLORS.text, marginBottom: 8 },
  frame: { alignSelf: 'center', width: 180, height: 180, borderRadius: 90, overflow: 'hidden', borderWidth: 2, borderColor: COLORS.border },
  frameError: { borderColor: COLORS.danger },
  image: { width: '100%', height: '100%' },
  btn: { marginTop: 12 },
  error: { color: COLORS.danger, marginTop: 6, textAlign: 'center' },
});