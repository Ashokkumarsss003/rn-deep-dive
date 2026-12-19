import React, { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '../navigation/AppNavigator';
import SearchBar from '../components/SearchBar';
import VisitorListItem from '../components/VisitorListItem';
import EmptyState from '../components/EmptyState';
import PrimaryButton from '../components/PrimaryButton';
import { useDebounce } from '../hooks/useDebounce';
import { useVisitors } from '../hooks/useVisitors';
import { Visitor } from '../types/visitor';
import { COLORS } from '../utils/constants';

type Props = NativeStackScreenProps<RootStackParamList, 'VisitorList'>;

export default function VisitorListScreen({ navigation }: Props) {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounce(query, 300);
  const { visitors, loading, refreshing, error, reload } = useVisitors(debouncedQuery);

  const openDetails = useCallback(
    (id: number) => navigation.navigate('VisitorDetails', { visitorId: id }),
    [navigation],
  );

  const renderItem = useCallback(
    ({ item }: { item: Visitor }) => <VisitorListItem visitor={item} onPress={openDetails} />,
    [openDetails],
  );

  const isSearching = debouncedQuery.trim().length > 0;

  const renderEmpty = () => {
    if (error) {
      return (
        <View style={styles.errorBox}>
          <Text style={styles.errorTitle}>Could not load visitors</Text>
          <Text style={styles.errorMsg}>Something went wrong while reading the local database.</Text>
          <PrimaryButton title="Retry" onPress={reload} style={styles.retry} />
        </View>
      );
    }
    return isSearching ? (
      <EmptyState title="No matching visitors" message={`Nothing found for "${debouncedQuery.trim()}". Try a different name or number.`} />
    ) : (
      <EmptyState
        title="No visitors yet"
        message="Registered visitors will appear here."
        actionLabel="Add Visitor"
        onAction={() => navigation.navigate('AddVisitor')}
      />
    );
  };

  return (
    <View style={styles.container}>
      <SearchBar value={query} onChangeText={setQuery} />

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color={COLORS.primary} /></View>
      ) : (
        <>
          {error && visitors.length > 0 && (
            <Text style={styles.banner}>Could not refresh. Showing the last loaded results.</Text>
          )}
          {!error && visitors.length > 0 && (
            <Text style={styles.count}>
              {visitors.length} visitor{visitors.length === 1 ? '' : 's'}{isSearching ? ' found' : ''}
            </Text>
          )}
          <FlatList
            data={visitors}
            keyExtractor={v => String(v.id)}
            renderItem={renderItem}
            ListEmptyComponent={renderEmpty}
            refreshing={refreshing}
            onRefresh={reload}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="on-drag"
            initialNumToRender={10}
            windowSize={7}
            removeClippedSubviews
            contentContainerStyle={styles.listContent}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  listContent: { paddingBottom: 24, flexGrow: 1 },
  count: { marginHorizontal: 16, marginTop: 10, color: COLORS.muted, fontSize: 12 },
  banner: { backgroundColor: '#FDECEA', color: COLORS.danger, padding: 8, marginTop: 10, marginHorizontal: 12, borderRadius: 8, textAlign: 'center' },
  errorBox: { alignItems: 'center', padding: 32, marginTop: 40 },
  errorTitle: { fontSize: 18, fontWeight: '700', color: COLORS.text },
  errorMsg: { color: COLORS.muted, textAlign: 'center', marginTop: 6 },
  retry: { marginTop: 16, alignSelf: 'stretch' },
});