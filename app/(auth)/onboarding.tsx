import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, SecondaryButton, Screen } from '@/components';
import { routes } from '@/constants/routes';
import { useAuthStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

const SLIDES = [
  {
    title: 'Design with AI',
    body: 'Restyle rooms with Pakistani-friendly looks using AI design jobs on your projects.',
  },
  {
    title: 'Estimate costs in PKR',
    body: 'Grey structure, finishing, and exterior sample rates tailored for local planning.',
  },
  {
    title: 'Plan and track your project',
    body: 'Budgets, contractor quotes, checklists, and mood boards in one place.',
  },
];

export default function OnboardingScreen() {
  const completeOnboarding = useAuthStore((s) => s.completeOnboarding);
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index] ?? SLIDES[0]!;
  const isLast = index === SLIDES.length - 1;

  const finish = async () => {
    await completeOnboarding();
    router.replace(routes.planningIntent);
  };

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.step}>
          {index + 1} / {SLIDES.length}
        </Text>
        <Text style={styles.title}>{slide.title}</Text>
        <Text style={styles.body}>{slide.body}</Text>
      </View>

      <View style={styles.actions}>
        {isLast ? (
          <PrimaryButton label="Continue" onPress={() => void finish()} />
        ) : (
          <PrimaryButton label="Next" onPress={() => setIndex((v) => v + 1)} />
        )}
        <SecondaryButton label="Skip" onPress={() => void finish()} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'space-between',
  },
  card: {
    marginTop: spacing['4xl'],
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing['2xl'],
    gap: spacing.md,
  },
  step: {
    ...typography.caption,
    color: colors.primaryDark,
  },
  title: {
    ...typography.h1,
  },
  body: {
    ...typography.body,
    color: colors.textSecondary,
  },
  actions: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
});
