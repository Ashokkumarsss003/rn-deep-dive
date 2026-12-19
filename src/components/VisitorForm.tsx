import React, { useEffect, useRef, useState } from 'react';
import {
  Alert, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View,
} from 'react-native';
import FormField from './FormField';
import ChipGroup from './ChipGroup';
import PhotoCapture from './PhotoCapture';
import PrimaryButton from './PrimaryButton';
import { Visitor, VisitorInput } from '../types/visitor';
import { FormErrors, validateVisitor } from '../utils/validation';
import { formatDateTime } from '../utils/dateFormat';
import { COLORS, PURPOSE_OPTIONS, VISITOR_TYPES } from '../utils/constants';

interface Props {
  initialVisitor?: Visitor | null;      // set in edit mode
  initialPhotoUri: string | null;       // saved photo URI (edit) or null (add)
  checkInAt: string;                    // ISO string, shown read-only
  submitLabel: string;
  /** Throw nothing: the screen handles its own errors and alerts. */
  onSubmit: (input: VisitorInput, photoUri: string, photoChanged: boolean) => Promise<void>;
  onCancel: () => void;
}

const orNull = (s: string) => (s.trim() ? s.trim() : null);

export default function VisitorForm({
  initialVisitor, initialPhotoUri, checkInAt, submitLabel, onSubmit, onCancel,
}: Props) {
  const [fullName, setFullName] = useState(initialVisitor?.fullName ?? '');
  const [mobile, setMobile] = useState(initialVisitor?.mobile ?? '');
  const [email, setEmail] = useState(initialVisitor?.email ?? '');
  const [company, setCompany] = useState(initialVisitor?.company ?? '');
  const [hostName, setHostName] = useState(initialVisitor?.hostName ?? '');
  const [purpose, setPurpose] = useState(initialVisitor?.purpose ?? '');
  const [visitorType, setVisitorType] = useState(initialVisitor?.visitorType ?? '');
  const [notes, setNotes] = useState(initialVisitor?.notes ?? '');
  const [photoUri, setPhotoUri] = useState<string | null>(initialPhotoUri);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const scrollRef = useRef<ScrollView>(null);
  const submittingRef = useRef(false);   // synchronous guard: state updates are async, so fast double taps could slip through
  const mountedRef = useRef(true);
  const notesFocusedRef = useRef(false);
  useEffect(() => () => { mountedRef.current = false; }, []);

  // Android: add space equal to the keyboard height so the notes field can scroll above it.
  // (iOS is handled by KeyboardAvoidingView.)
  useEffect(() => {
    if (Platform.OS !== 'android') return;
    const showSub = Keyboard.addListener('keyboardDidShow', e => {
      setKeyboardHeight(e.endCoordinates.height);
      if (notesFocusedRef.current) {
        setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
      }
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => setKeyboardHeight(0));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // Used to detect unsaved changes
  const snapshot = () =>
    JSON.stringify({ fullName, mobile, email, company, hostName, purpose, visitorType, notes, photoUri });
  const initialSnapshot = useRef(snapshot()).current;
  const isDirty = snapshot() !== initialSnapshot;

  const clearError = (key: keyof FormErrors) =>
    setErrors(prev => (prev[key] ? { ...prev, [key]: undefined } : prev));

  const handleSave = async () => {
    if (submittingRef.current) return;

    const found = validateVisitor({ fullName, mobile, email, hostName, purpose, hasPhoto: !!photoUri });
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return;
    }

    const input: VisitorInput = {
      fullName: fullName.trim(),
      mobile: mobile.trim(),
      email: orNull(email),
      company: orNull(company),
      hostName: hostName.trim(),
      purpose: purpose.trim(),
      visitorType: orNull(visitorType),
      checkInAt,
      notes: orNull(notes),
    };

    submittingRef.current = true;
    setSaving(true);
    try {
      await onSubmit(input, photoUri as string, photoUri !== initialPhotoUri);
    } finally {
      submittingRef.current = false;
      if (mountedRef.current) setSaving(false);
    }
  };

  const handleCancel = () => {
    if (!isDirty) return onCancel();
    Alert.alert('Discard changes?', 'Your unsaved changes will be lost.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: onCancel },
    ]);
  };

  const hasErrors = Object.values(errors).some(Boolean);

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={[styles.content, { paddingBottom: 40 + keyboardHeight }]}
        keyboardShouldPersistTaps="handled">
        {hasErrors && <Text style={styles.banner}>Please fix the highlighted fields.</Text>}

        <PhotoCapture
          photoUri={photoUri}
          onPhotoChange={uri => { setPhotoUri(uri); clearError('photo'); }}
          error={errors.photo}
        />

        <FormField
          label="Full name" required value={fullName} error={errors.fullName}
          onChangeText={t => { setFullName(t); clearError('fullName'); }}
          autoCapitalize="words" returnKeyType="next" maxLength={80}
        />
        <FormField
          label="Mobile number" required value={mobile} error={errors.mobile}
          onChangeText={t => { setMobile(t.replace(/\D/g, '')); clearError('mobile'); }}
          keyboardType="phone-pad" maxLength={15} placeholder="Digits only"
        />
        <FormField
          label="Email address" value={email} error={errors.email}
          onChangeText={t => { setEmail(t); clearError('email'); }}
          keyboardType="email-address" autoCapitalize="none" autoCorrect={false} maxLength={100}
        />
        <FormField
          label="Company / Organisation" value={company} onChangeText={setCompany}
          autoCapitalize="words" maxLength={100}
        />
        <FormField
          label="Person to visit (host)" required value={hostName} error={errors.hostName}
          onChangeText={t => { setHostName(t); clearError('hostName'); }}
          autoCapitalize="words" maxLength={80}
        />

        <ChipGroup
          label="Quick pick: purpose"
          options={PURPOSE_OPTIONS}
          value={purpose}
          onSelect={opt => { setPurpose(opt); clearError('purpose'); }}
        />
        <FormField
          label="Purpose of visit" required value={purpose} error={errors.purpose}
          onChangeText={t => { setPurpose(t); clearError('purpose'); }}
          placeholder="Pick above or type your own" maxLength={120}
        />

        <ChipGroup
          label="Visitor type"
          options={VISITOR_TYPES}
          value={visitorType}
          onSelect={opt => setVisitorType(opt === visitorType ? '' : opt)} // tap again to clear
        />

        <View style={styles.readOnly}>
          <Text style={styles.readOnlyLabel}>Check-in time (automatic)</Text>
          <Text style={styles.readOnlyValue}>{formatDateTime(checkInAt)}</Text>
        </View>

        <FormField
          label="Additional notes" value={notes} onChangeText={setNotes}
          multiline maxLength={500} style={styles.notes}
          onFocus={() => {
            notesFocusedRef.current = true;
            setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
          }}
          onBlur={() => { notesFocusedRef.current = false; }}
        />

        <View style={styles.actions}>
          <PrimaryButton title="Cancel" variant="secondary" onPress={handleCancel} disabled={saving} style={styles.flex} />
          <PrimaryButton title={submitLabel} onPress={handleSave} loading={saving} style={styles.flex} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  content: { padding: 16, paddingBottom: 40, backgroundColor: COLORS.background },
  banner: {
    backgroundColor: '#FDECEA', color: COLORS.danger, padding: 10, borderRadius: 8,
    marginBottom: 14, textAlign: 'center', fontWeight: '600',
  },
  readOnly: { backgroundColor: '#E5E7EB', borderRadius: 10, padding: 12, marginBottom: 14 },
  readOnlyLabel: { color: COLORS.muted, fontSize: 12 },
  readOnlyValue: { color: COLORS.text, fontSize: 16, fontWeight: '600', marginTop: 2 },
  notes: { minHeight: 90, textAlignVertical: 'top', paddingTop: 10 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 10 },
});