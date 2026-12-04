import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { EmptyState, PrimaryButton, Screen, SecondaryButton } from '@/components';
import { getCategory } from '@/constants/propertyCategories';
import { routes } from '@/constants/routes';
import { templatesForCategory } from '@/mocks/buildingTemplates';
import { useArchitectureStore } from '@/store';
import type { IndustryCategoryId } from '@/types/architecture';
import { colors, radius, spacing, typography } from '@/theme';

export default function StudioCategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const category = getCategory(id);
  const setDraft = useArchitectureStore((s) => s.setDraft);
  const resetDraft = useArchitectureStore((s) => s.resetDraft);
  const listByCategory = useArchitectureStore((s) => s.listByCategory);

  if (!category) {
    return (
      <Screen>
        <EmptyState title="Category not found" actionLabel="Studio" onAction={() => router.back()} />
      </Screen>
    );
  }

  const templates = templatesForCategory(category.id);
  const existing = listByCategory(category.id);

  return (
    <Screen scroll>
      <Text style={styles.title}>{category.studioLabel}</Text>
      <Text style={styles.lead}>{category.description}</Text>
      {category.disclaimer ? <Text style={styles.warn}>{category.disclaimer}</Text> : null}

      <Text style={styles.section}>Property types</Text>
      <View style={styles.chips}>
        {category.propertyTypes.map((t) => (
          <View key={t} style={styles.chip}>
            <Text style={styles.chipText}>{t}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.section}>Templates (editable after create)</Text>
      {templates.map((tpl) => (
        <View key={tpl.id} style={styles.card}>
          <Text style={styles.cardTitle}>{tpl.name}</Text>
          <Text style={styles.meta}>{tpl.description}</Text>
          <Text style={styles.meta}>
            {tpl.suggestedFloors} floor(s) · {tpl.spaces.length} suggested spaces
          </Text>
          <PrimaryButton
            label="Use template"
            onPress={() => {
              resetDraft();
              setDraft({
                step: 3,
                categoryId: category.id,
                buildingTypeId: tpl.id,
                floors: tpl.suggestedFloors,
                selectedSpaceIds: tpl.spaces.map((s) => s.id),
                title: tpl.name,
              });
              router.push(routes.studioCreate);
            }}
          />
        </View>
      ))}

      {templates.length === 0 ? (
        <SecondaryButton
          label="Create custom from category"
          onPress={() => {
            resetDraft();
            setDraft({ step: 2, categoryId: category.id as IndustryCategoryId });
            router.push(routes.studioCreate);
          }}
        />
      ) : null}

      <Text style={styles.section}>Your {category.name.toLowerCase()} developments</Text>
      {existing.length === 0 ? (
        <Text style={styles.meta}>None yet.</Text>
      ) : (
        existing.map((d) => (
          <SecondaryButton
            key={d.id}
            label={d.title}
            onPress={() => router.push(routes.studioDevelopment(d.id))}
          />
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h2 },
  lead: { ...typography.bodySmall, marginTop: spacing.sm },
  warn: { ...typography.caption, color: colors.warning, marginTop: spacing.sm },
  section: { ...typography.h3, marginTop: spacing.xl, marginBottom: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
  chipText: { ...typography.caption, color: colors.primaryDark },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  cardTitle: { ...typography.h3 },
  meta: { ...typography.caption },
});
