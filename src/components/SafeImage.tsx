import React, { useEffect, useState } from 'react';
import { Image, ImageStyle, StyleProp, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '../utils/constants';

interface Props {
  uri: string | null | undefined;
  style?: StyleProp<ImageStyle>;
  fallbackLabel?: string;
}

export default function SafeImage({ uri, style, fallbackLabel = 'No photo' }: Props) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false); // retry whenever the uri changes (e.g. after a retake)
  }, [uri]);

  if (!uri || failed) {
    return (
      <View style={[styles.placeholder, style as any]}>
        <Text style={styles.icon}>👤</Text>
        <Text style={styles.label}>{failed ? 'Photo unavailable' : fallbackLabel}</Text>
      </View>
    );
  }
  return <Image source={{ uri }} style={style} onError={() => setFailed(true)} />;
}

const styles = StyleSheet.create({
  placeholder: { backgroundColor: '#E5E7EB', alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 28 },
  label: { color: COLORS.muted, fontSize: 11, marginTop: 2, textAlign: 'center' },
});