import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet } from 'react-native';

import { EmptyState, FurnitureCard, Screen } from '@/components';
import { routes } from '@/constants/routes';
import { useFurnitureStore } from '@/store';
import { spacing } from '@/theme';

export default function FurnitureSavedScreen() {
  const hydrate = useFurnitureStore((s) => s.hydrate);
  const items = useFurnitureStore((s) => s.items);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  const saved = items.filter((item) => item.isFavourite);

  return (
    <Screen padded={false}>
      <FlatList
        data={saved}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={<EmptyState title="No favourites yet" />}
        renderItem={({ item }) => (
          <FurnitureCard
            item={{
              id: item.id,
              name: item.name,
              category: item.category,
              dimensionsLabel: `${item.widthCm} × ${item.heightCm} × ${item.depthCm} cm`,
              priceLabel: `${item.currency} ${item.samplePrice.toLocaleString()}`,
              imageUri: item.imageUri,
              isFavourite: true,
            }}
            onPress={() => router.push(routes.furnitureDetails(item.id))}
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.md, flexGrow: 1 },
});
