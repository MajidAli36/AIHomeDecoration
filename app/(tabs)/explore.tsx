import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  FilterChips,
  MockModeBanner,
  Screen,
  SearchBar,
  SecondaryButton,
} from '@/components';
import { routes } from '@/constants/routes';
import { useStyleStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function ExploreScreen() {
  const hydrate = useStyleStore((s) => s.hydrate);
  const search = useStyleStore((s) => s.search);
  const favouritesOnly = useStyleStore((s) => s.favouritesOnly);
  const setSearch = useStyleStore((s) => s.setSearch);
  const setFavouritesOnly = useStyleStore((s) => s.setFavouritesOnly);
  const toggleFavourite = useStyleStore((s) => s.toggleFavourite);
  const getFiltered = useStyleStore((s) => s.getFiltered);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  const stylesList = getFiltered();

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Style catalogue</Text>
        {__DEV__ ? (
          <MockModeBanner compact message="Style previews are sample catalogue images." />
        ) : null}
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search styles…" />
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
        data={stylesList}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState title="No styles found" message="Try a different search." />
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(routes.styleDetails(item.id))}
            accessibilityRole="button"
            accessibilityLabel={item.name}
          >
            <Image source={{ uri: item.previewUri }} style={styles.image} contentFit="cover" />
            <View style={styles.body}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.description} numberOfLines={2}>
                {item.description}
              </Text>
              <SecondaryButton
                label={item.isFavourite ? '★ Favourited' : '☆ Favourite'}
                onPress={() => void toggleFavourite(item.id)}
              />
            </View>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.md,
  },
  title: {
    ...typography.h2,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
  card: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  image: {
    width: '100%',
    height: 160,
    backgroundColor: colors.primaryLight,
  },
  body: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  name: {
    ...typography.h3,
  },
  description: {
    ...typography.bodySmall,
  },
});
