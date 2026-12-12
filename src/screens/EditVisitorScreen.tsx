import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import VisitorForm from '../components/VisitorForm';
import PrimaryButton from '../components/PrimaryButton';
import { getVisitorById } from '../db/visitorRepository';
import { editVisitor } from '../services/visitorService';
import { photoExists, photoUri as buildPhotoUri } from '../services/imageStorage';
import { Visitor, VisitorInput } from '../types/visitor';
import { COLORS } from '../utils/constants';

type Props = NativeStackScreenProps<RootStackParamList, 'EditVisitor'>;

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'notFound' }
  | { status: 'ready'; visitor: Visitor; photoUri: string | null };

export default function EditVisitorScreen({ navigation, route }: Props) {
  const { visitorId } = route.params;
  const [state, setState] = useState<LoadState>({ status: 'loading' });

  const load = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const visitor = await getVisitorById(visitorId);
      if (!visitor) return setState({ status: 'notFound' });
      // If the image file is gone, start with no photo so the admin must retake it.
      const exists = await photoExists(visitor.photoFile);
      setState({ status: 'ready', visitor, photoUri: exists ? buildPhotoUri(visitor.photoFile) : null });
    } catch (e) {
      console.error('load visitor failed', e);
      setState({ status: 'error' });
    }
  }, [visitorId]);

  useEffect(() => { load(); }, [load]);

  if (state.status === 'loading') {
    return <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>;
  }
  if (state.status === 'error' || state.status === 'notFound') {
    return (
      <View style={styles.center}>
        <Text style={styles.msg}>
          {state.status === 'notFound' ? 'This visitor no longer exists.' : 'Could not load this visitor.'}
        </Text>
        {state.status === 'error' && <PrimaryButton title="Retry" onPress={load} style={styles.btn} />}
        <PrimaryButton title="Go back" variant="secondary" onPress={() => navigation.goBack()} style={styles.btn} />
      </View>
    );
  }

  const { visitor, photoUri } = state;

  const handleSubmit = async (input: VisitorInput, newUri: string, photoChanged: boolean) => {
    try {
      await editVisitor(visitor.id, input, visitor.photoFile, photoChanged ? newUri : undefined);
    } catch (e) {
      console.error('editVisitor failed', e);
      Alert.alert('Could not update visitor', 'Something went wrong while saving. Please try again.');
      return;
    }
    Alert.alert('Visitor updated', 'Changes have been saved.', [
      { text: 'OK', onPress: () => navigation.goBack() },
    ], { cancelable: false });
  };

  return (
    <VisitorForm
      initialVisitor={visitor}
      initialPhotoUri={photoUri}
      checkInAt={visitor.checkInAt}
      submitLabel="Update"
      onSubmit={handleSubmit}
      onCancel={() => navigation.goBack()}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, backgroundColor: COLORS.background },
  msg: { fontSize: 16, color: COLORS.text, textAlign: 'center', marginBottom: 16 },
  btn: { alignSelf: 'stretch', marginTop: 10 },
});