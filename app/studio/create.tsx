import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import {
  FilterChips,
  MockModeBanner,
  PrimaryButton,
  Screen,
  SecondaryButton,
  TextInput,
} from '@/components';
import { features } from '@/config/features';
import { INDUSTRY_CATEGORIES } from '@/constants/propertyCategories';
import { routes } from '@/constants/routes';
import { getTemplate, templatesForCategory } from '@/mocks/buildingTemplates';
import { useArchitectureStore, useToastStore } from '@/store';
import type { IndustryCategoryId } from '@/types/architecture';
import { colors, radius, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function CreatePropertyWizardScreen() {
  const draft = useArchitectureStore((s) => s.draft);
  const setDraft = useArchitectureStore((s) => s.setDraft);
  const createFromDraft = useArchitectureStore((s) => s.createFromDraft);
  const showToast = useToastStore((s) => s.showToast);

  const templates = draft.categoryId ? templatesForCategory(draft.categoryId) : [];
  const template = draft.buildingTypeId ? getTemplate(draft.buildingTypeId) : undefined;

  const next = () => setDraft({ step: Math.min(10, draft.step + 1) });
  const back = () => setDraft({ step: Math.max(1, draft.step - 1) });

  const finish = async () => {
    try {
      const development = await createFromDraft();
      showToast({
        title: 'Property created',
        message: 'Local mock development saved. Opening 3D Property Viewer if attached.',
        tone: 'success',
      });
      const houseId = development.buildings[0]?.houseProjectId;
      if (houseId && features.propertyViewer3D) {
        router.replace(routes.houseWalkthrough(houseId));
        return;
      }
      router.replace(routes.studioDevelopment(development.id));
    } catch (error) {
      showToast({
        title: 'Could not create',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    }
  };

  return (
    <Screen scroll>
      <MockModeBanner compact message="Wizard creates planning templates — not certified plans." />
      <Text style={styles.step}>Step {draft.step} of 10</Text>

      {draft.step === 1 ? (
        <>
          <Text style={styles.title}>Select industry category</Text>
          <FilterChips
            options={INDUSTRY_CATEGORIES.map((c) => ({ label: c.name, value: c.id }))}
            selected={draft.categoryId ? [draft.categoryId] : []}
            onChange={(nextSel) =>
              setDraft({
                categoryId: (nextSel[0] as IndustryCategoryId | undefined) ?? null,
                buildingTypeId: null,
              })
            }
          />
        </>
      ) : null}

      {draft.step === 2 ? (
        <>
          <Text style={styles.title}>Select property / building type</Text>
          {templates.map((tpl) => (
            <SecondaryButton
              key={tpl.id}
              label={tpl.name}
              onPress={() =>
                setDraft({
                  buildingTypeId: tpl.id,
                  floors: tpl.suggestedFloors,
                  selectedSpaceIds: tpl.spaces.map((s) => s.id),
                  title: draft.title || tpl.name,
                })
              }
            />
          ))}
          {templates.length === 0 ? (
            <Text style={styles.meta}>No templates — go back and pick another category.</Text>
          ) : null}
          {draft.buildingTypeId ? (
            <Text style={styles.meta}>Selected: {template?.name}</Text>
          ) : null}
        </>
      ) : null}

      {draft.step === 3 ? (
        <>
          <Text style={styles.title}>Property details</Text>
          <TextInput
            label="Title"
            value={draft.title}
            onChangeText={(title) => setDraft({ title })}
            placeholder="My development"
          />
          <TextInput
            label="Description"
            value={draft.description}
            onChangeText={(description) => setDraft({ description })}
            multiline
            style={{ minHeight: 80, textAlignVertical: 'top' }}
          />
        </>
      ) : null}

      {draft.step === 4 ? (
        <>
          <Text style={styles.title}>Site / plot</Text>
          <TextInput
            label="Address"
            value={draft.address}
            onChangeText={(address) => setDraft({ address })}
          />
          <TextInput
            label="Plot width (m)"
            value={String(draft.plotWidthM)}
            onChangeText={(v) => setDraft({ plotWidthM: Number(v) || 0 })}
            keyboardType="decimal-pad"
          />
          <TextInput
            label="Plot depth (m)"
            value={String(draft.plotDepthM)}
            onChangeText={(v) => setDraft({ plotDepthM: Number(v) || 0 })}
            keyboardType="decimal-pad"
          />
        </>
      ) : null}

      {draft.step >= 5 && draft.step <= 6 ? (
        <>
          <Text style={styles.title}>Building dimensions & floors</Text>
          <Text style={styles.meta}>
            Template: {template?.name ?? '—'} · suggested {template?.suggestedFloors ?? 1} floors
          </Text>
          <FilterChips
            options={[1, 2, 3, 4, 5].map((n) => ({ label: `${n} floor(s)`, value: String(n) }))}
            selected={[String(draft.floors)]}
            onChange={(nextSel) => setDraft({ floors: Number(nextSel[0] ?? 1) })}
          />
        </>
      ) : null}

      {draft.step >= 7 && draft.step <= 8 ? (
        <>
          <Text style={styles.title}>Zones / rooms / spaces</Text>
          <Text style={styles.meta}>Toggle suggested spaces from the template (editable later).</Text>
          <FilterChips
            multi
            options={(template?.spaces ?? []).map((s) => ({ label: s.name, value: s.id }))}
            selected={draft.selectedSpaceIds}
            onChange={(selectedSpaceIds) => setDraft({ selectedSpaceIds })}
          />
        </>
      ) : null}

      {draft.step === 9 ? (
        <>
          <Text style={styles.title}>Interior & exterior</Text>
          <View style={styles.card}>
            <Text style={styles.meta}>
              Materials: {(template?.materialHints ?? []).join(', ') || 'Reuse Material catalogue'}
            </Text>
            <Text style={styles.meta}>
              Furniture: {(template?.furnitureHints ?? []).join(', ') || 'Reuse Furniture catalogue'}
            </Text>
            <Text style={styles.meta}>Lighting: {(template?.lightingHints ?? []).join(', ')}</Text>
            <Text style={styles.warn}>{template?.disclaimer}</Text>
          </View>
          <SecondaryButton label="Open materials" onPress={() => router.push(routes.materialsIndex)} />
          <SecondaryButton label="Open furniture" onPress={() => router.push(routes.furnitureIndex)} />
        </>
      ) : null}

      {draft.step === 10 ? (
        <>
          <Text style={styles.title}>Open 3D Property Viewer</Text>
          <Text style={styles.meta}>
            Creating saves a Development hierarchy and, for residential / hospitality / mixed-use,
            attaches a 3D Property Viewer (placeholder geometry — dollhouse / plan overview / walk).
            Precise CAD editing is planned for Web Studio.
          </Text>
          <PrimaryButton label="Create & open" onPress={() => void finish()} />
        </>
      ) : null}

      <View style={styles.nav}>
        {draft.step > 1 ? <SecondaryButton label="Back" onPress={back} /> : null}
        {draft.step < 10 ? (
          <PrimaryButton
            label="Continue"
            onPress={next}
            disabled={
              (draft.step === 1 && !draft.categoryId) ||
              (draft.step === 2 && !draft.buildingTypeId) ||
              (draft.step === 3 && draft.title.trim().length < 2)
            }
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  step: { ...typography.caption, marginBottom: spacing.sm },
  title: { ...typography.h2, marginBottom: spacing.lg },
  meta: { ...typography.bodySmall, marginBottom: spacing.sm },
  warn: { ...typography.caption, color: colors.warning },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  nav: { gap: spacing.sm, marginTop: spacing['2xl'], marginBottom: spacing['3xl'] },
});
