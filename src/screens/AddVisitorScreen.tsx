import React, { useState } from 'react';
import { Alert } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import VisitorForm from '../components/VisitorForm';
import { createVisitor } from '../services/visitorService';
import { VisitorInput } from '../types/visitor';

type Props = NativeStackScreenProps<RootStackParamList, 'AddVisitor'>;

export default function AddVisitorScreen({ navigation }: Props) {
  // Check-in time is captured once, when the form is opened.
  const [checkInAt] = useState(() => new Date().toISOString());

  const handleSubmit = async (input: VisitorInput, photoUri: string) => {
    try {
      await createVisitor(input, photoUri);
    } catch (e) {
      console.error('createVisitor failed', e);
      Alert.alert('Could not save visitor', 'Something went wrong while saving. Please try again.');
      return;
    }
    Alert.alert(
      'Visitor registered',
      `${input.fullName} has been saved.`,
      [
        { text: 'Add another', onPress: () => navigation.replace('AddVisitor') },
        { text: 'View list', onPress: () => navigation.replace('VisitorList') },
      ],
      { cancelable: false },
    );
  };

  return (
    <VisitorForm
      initialPhotoUri={null}
      checkInAt={checkInAt}
      submitLabel="Save"
      onSubmit={handleSubmit}
      onCancel={() => navigation.goBack()}
    />
  );
}