import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  FilterChips,
  FurnitureCard,
  Screen,
  SearchBar,
  SecondaryButton,
} from '@/components';
import { routes } from '@/constants/routes';
import { useFurnitureStore } from '@/store';
import { FURNITURE_CATEGORIES } from '@/types/furniture';
import { spacing, typography } from '@/theme';
import { formatDimensionsCm, formatPrice } from '@/utils/format';

export default function FurnitureIndexScreen() {
  const hydrate = useFurnitureStore((s) => s.hydrate);
  const search = useFurnitureStore((s) => s.search);
  const category = useFurnitureStore((s) => s.category);
  const sortKey = useFurnitureStore((s) => s.sortKey);
  const cityId = useFurnitureStore((s) => s.cityId);
  const maxPrice = useFurnitureStore((s) => s.maxPrice);
  const setSearch = useFurnitureStore((s) => s.setSearch);
  const setCategory = useFurnitureStore((s) => s.setCategory);
  const setSortKey = useFurnitureStore((s) => s.setSortKey);
  const setCityId = useFurnitureStore((s) => s.setCityId);
  const setMaxPrice = useFurnitureStore((s) => s.setMaxPrice);
  const getFiltered = useFurnitureStore((s) => s.getFiltered);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  const items = getFiltered();

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Furniture catalogue</Text>
        <Text style={styles.note}>All prices are sample values.</Text>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search furniture…" />
        <FilterChips
          options={[
            { label: 'All', value: 'All' },
            ...FURNITURE_CATEGORIES.map((c) => ({ label: c, value: c })),
          ]}
          selected={[category]}
          onChange={(next) => setCategory((next[0] as typeof category) ?? 'All')}
        />
        <FilterChips
          options={[
            { label: 'Name', value: 'name' },
            { label: 'Price', value: 'price' },
            { label: 'Newest', value: 'newest' },
            { label: 'Width', value: 'width' },
          ]}
          selected={[sortKey]}
          onChange={(next) => setSortKey((next[0] as typeof sortKey) ?? 'name')}
        />
        <FilterChips
          options={[
            { label: 'All cities', value: '' },
            { label: 'Lahore', value: 'lahore' },
            { label: 'Karachi', value: 'karachi' },
            { label: 'Islamabad', value: 'islamabad' },
          ]}
          selected={[cityId]}
          onChange={(next) => setCityId(next[0] ?? '')}
        />
        <FilterChips
          options={[
            { label: 'Any price', value: '' },
            { label: 'Under 50k', value: '50000' },
            { label: 'Under 100k', value: '100000' },
            { label: 'Under 200k', value: '200000' },
          ]}
          selected={[maxPrice == null ? '' : String(maxPrice)]}
          onChange={(next) => {
            const raw = next[0];
            setMaxPrice(raw ? Number(raw) : null);
          }}
        />
        <View style={styles.links}>
          <SecondaryButton
            label="Categories"
            fullWidth={false}
            onPress={() => router.push(routes.furnitureCategories)}
          />
          <SecondaryButton
            label="Wishlist"
            fullWidth={false}
            onPress={() => router.push(routes.furnitureSaved)}
          />
          <SecondaryButton
            label="Compare"
            fullWidth={false}
            onPress={() => router.push(routes.furnitureCompare)}
          />
        </View>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No furniture found" />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <FurnitureCard
              item={{
                id: item.id,
                name: item.name,
                category: item.category,
                dimensionsLabel: formatDimensionsCm(item.widthCm, item.heightCm, item.depthCm),
                priceLabel: formatPrice(item.samplePrice, item.currency),
                imageUri: item.imageUri,
                isFavourite: item.isFavourite,
              }}
              onPress={() => router.push(routes.furnitureDetails(item.id))}
            />
          </View>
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
  links: { flexDirection: 'row', gap: spacing.sm },
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
  row: { gap: spacing.md },
  card: { flex: 1 },
});
