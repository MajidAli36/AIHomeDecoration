import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import {
  LoadingState,
  MockModeBanner,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { architectureApi } from '@/services/api/architectureApi';
import type {
  ArchitectureAiConcept,
  ArchitectureAiWorkflow,
} from '@/services/ai/MockArchitectureDesignService';
import { useArchitectureStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function StudioAiConceptsScreen() {
  const { developmentId } = useLocalSearchParams<{ developmentId?: string }>();
  const developments = useArchitectureStore((s) => s.developments);
  const showToast = useToastStore((s) => s.showToast);
  const [busy, setBusy] = useState(false);
  const [concept, setConcept] = useState<ArchitectureAiConcept | null>(null);

  const development = developments.find((d) => d.id === developmentId);
  const workflows = architectureApi.listAiWorkflows();

  const run = async (workflow: ArchitectureAiWorkflow) => {
    setBusy(true);
    try {
      const result = await architectureApi.suggestConcept({
        workflow,
        categoryId: development?.categoryId,
        buildingTypeName: development?.buildings[0]?.buildingTypeName,
        prompt: development?.title,
      });
      setConcept(result);
    } catch (error) {
      showToast({
        title: 'Mock AI failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <MockModeBanner message="AI Design Assistant — mocked locally, no external providers." />
      <Text style={styles.title}>AI Design Assistant</Text>
      <Text style={styles.lead}>
        Simulated design suggestions for interiors, exteriors, layouts and style. Planning visuals
        only — not certified architecture or engineering.
      </Text>
      {development ? (
        <Text style={styles.meta}>Context: {development.title}</Text>
      ) : null}

      {busy ? <LoadingState message="Generating mock concept…" /> : null}

      {workflows.map((w) => (
        <SecondaryButton key={w.id} label={w.label} onPress={() => void run(w.id)} disabled={busy} />
      ))}

      {concept ? (
        <View style={styles.card}>
          <Image source={{ uri: concept.previewImageUri }} style={styles.preview} />
          <Text style={styles.cardTitle}>{concept.title}</Text>
          <Text style={styles.body}>{concept.summary}</Text>
          {concept.suggestions.map((s) => (
            <Text key={s} style={styles.bullet}>
              • {s}
            </Text>
          ))}
          <Text style={styles.disclaimer}>{concept.disclaimer}</Text>
          <PrimaryButton label="Clear result" onPress={() => setConcept(null)} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.xs },
  lead: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.md },
  meta: { ...typography.caption, color: colors.textSecondary, marginBottom: spacing.md },
  card: {
    marginTop: spacing.lg,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  preview: { width: '100%', height: 160, borderRadius: radius.md, backgroundColor: colors.primaryLight },
  cardTitle: { ...typography.h3, color: colors.textPrimary },
  body: { ...typography.body, color: colors.textSecondary },
  bullet: { ...typography.body, color: colors.textPrimary },
  disclaimer: { ...typography.caption, color: colors.warning, marginTop: spacing.sm },
});
