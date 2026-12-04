import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  FilterChips,
  MaterialCard,
  Screen,
  SearchBar,
} from '@/components';
import { routes } from '@/constants/routes';
import { useMaterialStore } from '@/store';
import { MATERIAL_CATEGORIES } from '@/types/material';
import { spacing, typography } from '@/theme';
import { formatPrice } from '@/utils/format';

export default function MaterialsIndexScreen() {
  const hydrate = useMaterialStore((s) => s.hydrate);
  const search = useMaterialStore((s) => s.search);
  const category = useMaterialStore((s) => s.category);
  const favouritesOnly = useMaterialStore((s) => s.favouritesOnly);
  const setSearch = useMaterialStore((s) => s.setSearch);
  const setCategory = useMaterialStore((s) => s.setCategory);
  const setFavouritesOnly = useMaterialStore((s) => s.setFavouritesOnly);
  const getFiltered = useMaterialStore((s) => s.getFiltered);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  const items = getFiltered();

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Material catalogue</Text>
        <Text style={styles.note}>Sample prices only — editable demo data.</Text>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search materials…" />
        <FilterChips
          options={[
            { label: 'All', value: 'All' },
            ...MATERIAL_CATEGORIES.map((c) => ({ label: c, value: c })),
          ]}
          selected={[category]}
          onChange={(next) => setCategory((next[0] as typeof category) ?? 'All')}
        />
        <FilterChips
          options={[
            { label: 'All', value: 'all' },
            { label: 'Favourites', value: 'fav' },
          ]}
          selected={[favouritesOnly ? 'fav' : 'all']}
          onChange={(next) => setFavouritesOnly(next[0] === 'fav')}
        />
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No materials found" />}
        renderItem={({ item }) => (
          <MaterialCard
            material={{
              id: item.id,
              name: item.name,
              category: item.category,
              unit: item.unit,
              priceLabel: formatPrice(item.samplePrice, item.currency, item.unit),
              imageUri: item.imageUri,
              colour: item.colour,
            }}
            onPress={() => router.push(routes.materialDetails(item.id))}
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  title: { ...typography.h2 },
  note: { ...typography.caption },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
});
