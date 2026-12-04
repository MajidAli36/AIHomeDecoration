import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import {
  FilterChips,
  PrimaryButton,
  Screen,
  SearchBar,
  SecondaryButton,
} from '@/components';
import { routes } from '@/constants/routes';
import { useContractorStore } from '@/store';
import type { ContractorCategory } from '@/types/contractor';
import { colors, radius, spacing, typography } from '@/theme';

const CITIES = [
  { label: 'All cities', value: '' },
  { label: 'Karachi', value: 'karachi' },
  { label: 'Lahore', value: 'lahore' },
  { label: 'Islamabad', value: 'islamabad' },
  { label: 'Rawalpindi', value: 'rawalpindi' },
  { label: 'Faisalabad', value: 'faisalabad' },
  { label: 'Multan', value: 'multan' },
];

const CATEGORIES: Array<{ label: string; value: ContractorCategory | '' }> = [
  { label: 'All', value: '' },
  { label: 'General', value: 'General contractor' },
  { label: 'Painter', value: 'Painter' },
  { label: 'Electrician', value: 'Electrician' },
  { label: 'Plumber', value: 'Plumber' },
  { label: 'Tile', value: 'Tile fixer' },
  { label: 'Carpenter', value: 'Carpenter' },
  { label: 'Designer', value: 'Interior designer' },
];

export default function ContractorsIndexScreen() {
  const contractors = useContractorStore((s) => s.contractors);
  const hydrate = useContractorStore((s) => s.hydrate);
  const [cityId, setCityId] = useState('');
  const [category, setCategory] = useState('');
  const [query, setQuery] = useState('');

  useFocusEffect(
    useCallback(() => {
      void hydrate({
        cityId: cityId || undefined,
        category: category || undefined,
        query: query || undefined,
      });
    }, [category, cityId, hydrate, query]),
  );

  const data = useMemo(() => contractors, [contractors]);

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.lead}>
          Sample Pakistan contractor directory. Listings and quotes are mock — not real offers.
        </Text>
        <SearchBar value={query} onChangeText={setQuery} placeholder="Search name or trade" />
        <FilterChips
          options={CITIES}
          selected={[cityId]}
          onChange={(next) => setCityId(next[0] ?? '')}
        />
        <FilterChips
          options={CATEGORIES}
          selected={[category]}
          onChange={(next) => setCategory(next[0] ?? '')}
        />
        <PrimaryButton
          label="Request quotes from estimate"
          onPress={() => router.push(routes.contractorQuote())}
        />
      </View>

      <FlatList
        data={data}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={styles.empty}>No contractors match these filters.</Text>
        }
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.name}>{item.name}</Text>
              {item.verified ? <Text style={styles.badge}>Verified</Text> : null}
            </View>
            <Text style={styles.meta}>
              {item.category} · {item.cityLabel} · ★ {item.rating.toFixed(1)}
            </Text>
            <Text style={styles.about} numberOfLines={2}>
              {item.about}
            </Text>
            <SecondaryButton
              label="View profile"
              onPress={() => router.push(routes.contractorDetails(item.id))}
              style={{ marginTop: spacing.sm }}
            />
          </View>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.screen,
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  lead: { ...typography.bodySmall, color: colors.textSecondary },
  list: {
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing['3xl'],
    paddingTop: spacing.md,
    gap: spacing.md,
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    marginBottom: spacing.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { ...typography.h3, flex: 1 },
  badge: {
    ...typography.caption,
    color: colors.success,
    backgroundColor: colors.successSurface,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  meta: { ...typography.bodySmall, color: colors.textSecondary, marginTop: spacing.xs },
  about: { ...typography.bodySmall, marginTop: spacing.sm },
  empty: { ...typography.bodySmall, color: colors.textSecondary, textAlign: 'center' },
});
