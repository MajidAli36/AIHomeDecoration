import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { Screen, SecondaryButton } from '@/components';
import { routes } from '@/constants/routes';
import { spacing, typography } from '@/theme';

export default function AboutScreen() {
  return (
    <Screen scroll>
      <Text style={styles.brand}>AIHomeDecoration</Text>
      <Text style={styles.tagline}>Imagine it. Design it. Live it.</Text>
      <Text style={styles.body}>
        AIHomeDecoration helps Pakistani homeowners design rooms, estimate renovations in PKR, and plan
        projects. This build is mock-first — AI, payments, and contractor quotes are simulated.
      </Text>
      <Text style={styles.meta}>Version 1.0.0 · Expo SDK 58 · Mock-first frontend</Text>
      <SecondaryButton
        label="Optional CEO welcome"
        onPress={() => router.push(routes.ceoWelcome)}
        style={{ marginTop: spacing.xl }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { ...typography.display },
  tagline: { ...typography.h3, marginTop: spacing.sm, marginBottom: spacing.xl },
  body: { ...typography.body, marginBottom: spacing.lg },
  meta: { ...typography.caption, marginBottom: spacing.xs },
});
