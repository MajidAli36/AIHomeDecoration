import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  FeatureRedirect,
  LoadingState,
  MockModeBanner,
  PrimaryButton,
  Screen,
  SecondaryButton,
  SectionHeader,
} from '@/components';
import { features } from '@/config/features';
import { INDUSTRY_CATEGORIES } from '@/constants/propertyCategories';
import { routes } from '@/constants/routes';
import { useArchitectureStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function PropertyStudioScreen() {
  const hydrate = useArchitectureStore((s) => s.hydrate);
  const status = useArchitectureStore((s) => s.status);
  const developments = useArchitectureStore((s) => s.developments);
  const houses = useArchitectureStore((s) => s.houses);
  const resetDraft = useArchitectureStore((s) => s.resetDraft);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  if (status === 'idle' || status === 'loading') {
    return (
      <FeatureRedirect feature="propertyStudio">
        <LoadingState fullScreen message="Loading Property & Project Studio…" />
      </FeatureRedirect>
    );
  }

  return (
    <FeatureRedirect feature="propertyStudio">
    <Screen padded={false}>
      <FlatList
        data={INDUSTRY_CATEGORIES}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <View style={styles.header}>
            <MockModeBanner message="Mobile V1 — customer creation & visualization. Pro CAD / BIM belong in future Web Studio." />
            <Text style={styles.title}>Property & Project Studio</Text>
            <Text style={styles.lead}>
              Create and manage properties across residential, healthcare, fitness, retail,
              hospitality, education, office, industrial and more — then visualize with AI and 3D
              viewers.
            </Text>
            <PrimaryButton
              label="Create property"
              onPress={() => {
                resetDraft();
                router.push(routes.studioCreate);
              }}
            />
            <SecondaryButton
              label="AI Design Assistant"
              onPress={() => router.push(routes.studioAiConcepts())}
            />
            <SecondaryButton
              label="AI room designs"
              onPress={() => router.push(routes.designsTab)}
            />
            <SecondaryButton
              label="Furniture · Materials · Estimates"
              onPress={() => router.push(routes.furnitureIndex)}
            />

            <SectionHeader title="Your developments" subtitle="Local mock storage" />
            {developments.length === 0 ? (
              <EmptyState
                title="No developments yet"
                message="Create from an industry template to start."
              />
            ) : (
              developments.slice(0, 5).map((d) => (
                <Pressable
                  key={d.id}
                  style={styles.devCard}
                  onPress={() => router.push(routes.studioDevelopment(d.id))}
                >
                  <Text style={styles.devTitle}>{d.title}</Text>
                  <Text style={styles.meta}>
                    {d.categoryId} · {d.buildings.length} building(s) · {d.status}
                  </Text>
                </Pressable>
              ))
            )}

            {features.propertyViewer3D && houses.length > 0 ? (
              <>
                <SectionHeader
                  title="3D Property Viewers"
                  subtitle="Placeholder geometry — dollhouse / plan overview / walk"
                />
                {houses.slice(0, 4).map((h) => (
                  <Pressable
                    key={h.id}
                    style={styles.devCard}
                    onPress={() => router.push(routes.houseWalkthrough(h.id))}
                  >
                    <Text style={styles.devTitle}>{h.title}</Text>
                    <Text style={styles.meta}>Full house · saved locally</Text>
                  </Pressable>
                ))}
              </>
            ) : null}

            <SectionHeader title="Industry studios" />
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            style={styles.card}
            onPress={() => router.push(routes.studioCategory(item.id))}
            accessibilityRole="button"
            accessibilityLabel={item.studioLabel}
          >
            <Ionicons
              name={item.icon as keyof typeof Ionicons.glyphMap}
              size={22}
              color={colors.primaryDark}
            />
            <Text style={styles.cardTitle}>{item.name}</Text>
            <Text style={styles.cardBody} numberOfLines={2}>
              {item.description}
            </Text>
          </Pressable>
        )}
      />
    </Screen>
    </FeatureRedirect>
  );
}

const styles = StyleSheet.create({
  list: { padding: spacing.lg, paddingBottom: spacing['4xl'], gap: spacing.md },
  header: { gap: spacing.md, marginBottom: spacing.lg },
  title: { ...typography.h2 },
  lead: { ...typography.bodySmall },
  row: { gap: spacing.md },
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
    marginBottom: spacing.md,
    minHeight: 120,
  },
  cardTitle: { ...typography.label },
  cardBody: { ...typography.caption },
  devCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: 2,
  },
  devTitle: { ...typography.h3 },
  meta: { ...typography.caption },
});
