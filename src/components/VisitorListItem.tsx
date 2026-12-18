import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import SafeImage from './SafeImage';
import { Visitor } from '../types/visitor';
import { photoUri } from '../services/imageStorage';
import { formatDateTime } from '../utils/dateFormat';
import { COLORS } from '../utils/constants';

interface Props {
  visitor: Visitor;
  onPress: (id: number) => void; // takes the id, so React.memo keeps working
}

function VisitorListItem({ visitor, onPress }: Props) {
  return (
    <Pressable
      onPress={() => onPress(visitor.id)}
      accessibilityRole="button"
      accessibilityLabel={`Open details for ${visitor.fullName}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <SafeImage uri={photoUri(visitor.photoFile)} style={styles.thumb} fallbackLabel="" />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>{visitor.fullName}</Text>
        <Text style={styles.line} numberOfLines={1}>Host: {visitor.hostName}</Text>
        <Text style={styles.line} numberOfLines={1}>Purpose: {visitor.purpose}</Text>
        <Text style={styles.time}>{formatDateTime(visitor.checkInAt)}</Text>
      </View>
    </Pressable>
  );
}

export default React.memo(VisitorListItem);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: 12,
    padding: 10, marginHorizontal: 12, marginTop: 10, elevation: 1,
  },
  pressed: { opacity: 0.7 },
  thumb: { width: 64, height: 64, borderRadius: 32, overflow: 'hidden' },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  line: { color: COLORS.text, fontSize: 13, marginTop: 2 },
  time: { color: COLORS.muted, fontSize: 12, marginTop: 4 },
});