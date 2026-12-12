import React, { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import SafeImage from '../components/SafeImage';
import PrimaryButton from '../components/PrimaryButton';
import { getVisitorById } from '../db/visitorRepository';
import { removeVisitor } from '../services/visitorService';
import { photoExists, photoUri as buildPhotoUri } from '../services/imageStorage';
import { Visitor } from '../types/visitor';
import { formatDateTime } from '../utils/dateFormat';
import { COLORS } from '../utils/constants';

type Props = NativeStackScreenProps<RootStackParamList, 'VisitorDetails'>;

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'notFound' }
  | { status: 'ready'; visitor: Visitor; photoUri: string | null };

function DetailRow({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowValue}>{value && value.trim() ? value : '-'}</Text>
    </View>
  );
}

export default function VisitorDetailsScreen({ navigation, route }: Props) {
  const { visitorId } = route.params;
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [deleting, setDeleting] = useState(false);
  const deletingRef = useRef(false); // synchronous double-tap guard

  const load = useCallback(async (isActive: () => boolean) => {
    try {
      const visitor = await getVisitorById(visitorId);
      if (!isActive()) return;
      if (!visitor) return setState({ status: 'notFound' });
      const exists = await photoExists(visitor.photoFile);
      if (!isActive()) return;
      setState({ status: 'ready', visitor, photoUri: exists ? buildPhotoUri(visitor.photoFile) : null });
    } catch (e) {
      console.error('load visitor failed', e);
      if (isActive()) setState({ status: 'error' });
    }
  }, [visitorId]);

  // Reload on every focus, so changes made on the Edit screen show up immediately.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      load(() => active);
      return () => { active = false; };
    }, [load]),
  );

  const retry = () => {
    setState({ status: 'loading' });
    load(() => true);
  };

  const confirmDelete = (visitor: Visitor) => {
    Alert.alert(
      'Delete visitor?',
      `${visitor.fullName}'s record and photo will be permanently removed from this device.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => doDelete(visitor) },
      ],
    );
  };

  const doDelete = async (visitor: Visitor) => {
    if (deletingRef.current) return;
    deletingRef.current = true;
    setDeleting(true);
    try {
      await removeVisitor(visitor.id);
      navigation.goBack(); // the list reloads itself on focus
    } catch (e) {
      console.error('removeVisitor failed', e);
      Alert.alert('Could not delete', 'Something went wrong. Please try again.');
      deletingRef.current = false;
      setDeleting(false);
    }
  };

  if (state.status === 'loading') {
    return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }

  if (state.status === 'error' || state.status === 'notFound') {
    return (
      <View style={styles.center}>
        <Text style={styles.msg}>
          {state.status === 'notFound' ? 'This visitor no longer exists.' : 'Could not load this visitor.'}
        </Text>
        {state.status === 'error' && <PrimaryButton title="Retry" onPress={retry} style={styles.fullBtn} />}
        <PrimaryButton title="Go back" variant="secondary" onPress={() => navigation.goBack()} style={styles.fullBtn} />
      </View>
    );
  }

  const { visitor, photoUri } = state;
  const checkedOut = !!visitor.checkOutAt;

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <SafeImage
        uri={photoUri}
        style={styles.photo}
        fallbackLabel="Photo file is missing. Use Edit to retake it."
      />

      <View style={[styles.badge, checkedOut ? styles.badgeOut : styles.badgeIn]}>
        <Text style={styles.badgeText}>{checkedOut ? 'Checked out' : 'Checked in'}</Text>
      </View>

      <View style={styles.card}>
        <DetailRow label="Full name" value={visitor.fullName} />
        <DetailRow label="Mobile number" value={visitor.mobile} />
        <DetailRow label="Email" value={visitor.email} />
        <DetailRow label="Company / Organisation" value={visitor.company} />
        <DetailRow label="Person visited (host)" value={visitor.hostName} />
        <DetailRow label="Purpose of visit" value={visitor.purpose} />
        <DetailRow label="Visitor type" value={visitor.visitorType} />
        <DetailRow label="Check-in" value={formatDateTime(visitor.checkInAt)} />
        <DetailRow label="Check-out" value={checkedOut ? formatDateTime(visitor.checkOutAt) : 'Not checked out'} />
        <DetailRow label="Notes" value={visitor.notes} />
        <DetailRow label="Last updated" value={formatDateTime(visitor.updatedAt)} />
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          title="Edit"
          onPress={() => navigation.navigate('EditVisitor', { visitorId: visitor.id })}
          disabled={deleting}
          style={styles.flex}
        />
        <PrimaryButton
          title="Delete"
          variant="danger"
          onPress={() => confirmDelete(visitor)}
          loading={deleting}
          style={styles.flex}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 40, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: COLORS.background },
  msg: { fontSize: 16, color: COLORS.text, textAlign: 'center', marginBottom: 16 },
  fullBtn: { alignSelf: 'stretch', marginTop: 10 },
  photo: { width: '100%', height: 320, borderRadius: 14, overflow: 'hidden' },
  badge: { alignSelf: 'center', marginTop: -16, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 16 },
  badgeIn: { backgroundColor: COLORS.success },
  badgeOut: { backgroundColor: COLORS.muted },
  badgeText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  card: { backgroundColor: COLORS.card, borderRadius: 14, padding: 14, marginTop: 14 },
  row: { paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: COLORS.border },
  rowLabel: { color: COLORS.muted, fontSize: 12 },
  rowValue: { color: COLORS.text, fontSize: 16, marginTop: 2 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 20 },
});