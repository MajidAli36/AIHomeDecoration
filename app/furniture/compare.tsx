import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { EmptyState, PrimaryButton, Screen, SecondaryButton } from '@/components';
import { routes } from '@/constants/routes';
import { useCatalogueExtrasStore, useFurnitureStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { formatDimensionsCm, formatPrice } from '@/utils/format';

export default function FurnitureCompareScreen() {
  const hydrateExtras = useCatalogueExtrasStore((s) => s.hydrate);
  const compareIds = useCatalogueExtrasStore((s) => s.compareIds);
  const clearCompare = useCatalogueExtrasStore((s) => s.clearCompare);
  const toggleCompare = useCatalogueExtrasStore((s) => s.toggleCompare);
  const getById = useFurnitureStore((s) => s.getById);
  const hydrateFurniture = useFurnitureStore((s) => s.hydrate);

  useFocusEffect(
    useCallback(() => {
      void hydrateExtras();
      void hydrateFurniture();
    }, [hydrateExtras, hydrateFurniture]),
  );

  const items = compareIds.map((id) => getById(id)).filter(Boolean);

  if (!items.length) {
    return (
      <Screen>
        <EmptyState
          title="Nothing to compare"
          message="Add up to 3 products from furniture details."
          actionLabel="Browse furniture"
          onAction={() => router.replace(routes.furnitureIndex)}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={styles.lead}>Compare up to 3 sample products side by side.</Text>
      <View style={styles.row}>
        {items.map((item) =>
          item ? (
            <View key={item.id} style={styles.card}>
              <Image source={{ uri: item.imageUri }} style={styles.image} contentFit="cover" />
              <Text style={styles.name} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={styles.meta}>{item.category}</Text>
              <Text style={styles.meta}>
                {formatDimensionsCm(item.widthCm, item.heightCm, item.depthCm)}
              </Text>
              <Text style={styles.price}>{formatPrice(item.samplePrice, item.currency)}</Text>
              <SecondaryButton
                label="Remove"
                onPress={() => void toggleCompare(item.id)}
                style={{ marginTop: spacing.sm }}
              />
            </View>
          ) : null,
        )}
      </View>
      <PrimaryButton label="Clear compare" onPress={() => void clearCompare()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.xl },
  card: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.sm,
    backgroundColor: colors.surface,
  },
  image: { width: '100%', height: 90, borderRadius: radius.md, marginBottom: spacing.sm },
  name: { ...typography.label },
  meta: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  price: { ...typography.label, color: colors.primaryDark, marginTop: spacing.xs },
});
