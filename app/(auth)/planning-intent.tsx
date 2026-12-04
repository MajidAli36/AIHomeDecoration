import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen, SecondaryButton } from '@/components';
import { routes } from '@/constants/routes';
import { preferencesService } from '@/services/preferences/preferencesService';
import { useAuthStore, useToastStore } from '@/store';
import type { PlanningIntent } from '@/types/auth';
import { colors, radius, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

const OPTIONS: Array<{ id: PlanningIntent; title: string; body: string }> = [
  {
    id: 'new_house',
    title: 'New house',
    body: 'Grey structure to finishing — estimates and contractor quotes first.',
  },
  {
    id: 'renovation',
    title: 'Renovation',
    body: 'Budget tracker, planner checklists, and before/after AI redesigns.',
  },
  {
    id: 'single_room',
    title: 'Single room',
    body: 'Upload a photo, pick a style, and generate a look quickly.',
  },
];

export default function PlanningIntentScreen() {
  const setPlanningIntent = useAuthStore((s) => s.setPlanningIntent);
  const showToast = useToastStore((s) => s.showToast);

  const choose = async (intent: PlanningIntent) => {
    try {
      await preferencesService.save({ planningIntent: intent });
      await setPlanningIntent(intent);
      router.replace(routes.register);
    } catch (error) {
      showToast({
        title: 'Could not save preference',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.title}>What are you planning?</Text>
      <Text style={styles.lead}>We personalize home shortcuts. You can change this later.</Text>

      <View style={styles.list}>
        {OPTIONS.map((option) => (
          <Pressable
            key={option.id}
            onPress={() => void choose(option.id)}
            style={styles.card}
            accessibilityRole="button"
            accessibilityLabel={option.title}
          >
            <Text style={styles.cardTitle}>{option.title}</Text>
            <Text style={styles.cardBody}>{option.body}</Text>
          </Pressable>
        ))}
      </View>

      <PrimaryButton label="Create account" onPress={() => router.replace(routes.register)} />
      <SecondaryButton
        label="Sign in instead"
        onPress={() => router.replace(routes.login)}
        style={{ marginTop: spacing.sm }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h1, marginBottom: spacing.sm },
  lead: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing.xl },
  list: { gap: spacing.md, marginBottom: spacing.xl },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    backgroundColor: colors.surface,
    gap: spacing.xs,
  },
  cardTitle: { ...typography.h3 },
  cardBody: { ...typography.bodySmall, color: colors.textSecondary },
});
