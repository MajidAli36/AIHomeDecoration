import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';

import { Screen } from '@/components';
import { routes } from '@/constants/routes';
import { useFurnitureStore } from '@/store';
import { FURNITURE_CATEGORIES } from '@/types/furniture';
import { colors, radius, spacing, typography } from '@/theme';

export default function FurnitureCategoriesScreen() {
  const setCategory = useFurnitureStore((s) => s.setCategory);

  return (
    <Screen padded={false}>
      <FlatList
        data={FURNITURE_CATEGORIES}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => {
              setCategory(item);
              router.push(routes.furnitureIndex);
            }}
          >
            <Text style={styles.label}>{item}</Text>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, gap: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  label: { ...typography.h3 },
});
