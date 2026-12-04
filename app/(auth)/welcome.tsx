import { router } from 'expo-router';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, SecondaryButton, Screen } from '@/components';
import { APP_NAME, APP_TAGLINE } from '@/constants/app';
import { routes } from '@/constants/routes';
import { colors, radius, shadows, spacing, typography } from '@/theme';

export default function WelcomeScreen() {
  return (
    <Screen style={styles.screen} contentStyle={styles.content}>
      <View style={styles.hero}>
        <View style={styles.orb} />
        <Text style={styles.brand}>{APP_NAME}</Text>
        <Text style={styles.tagline}>{APP_TAGLINE}</Text>
        <Text style={styles.body}>
          Visualize rooms, generate AI interior concepts, plan materials, and estimate renovations
          — all from your phone.
        </Text>
      </View>

      <View style={styles.actions}>
        <PrimaryButton label="Get started" onPress={() => router.push(routes.onboarding)} />
        <SecondaryButton
          label="I already have an account"
          onPress={() => router.push(routes.login)}
        />
        <SecondaryButton
          label="Continue as guest"
          onPress={() => router.push(routes.login)}
        />
        <Text style={styles.builtBy}>
          Built by{' '}
          <Text
            style={styles.builtByLink}
            onPress={() => void Linking.openURL('https://syncops.tech')}
            accessibilityRole="link"
          >
            SyncOps
          </Text>
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: colors.background,
  },
  content: {
    justifyContent: 'space-between',
  },
  hero: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing['2xl'],
    overflow: 'hidden',
    ...shadows.md,
  },
  orb: {
    position: 'absolute',
    top: -60,
    right: -40,
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: colors.primaryLight,
  },
  brand: {
    ...typography.display,
    color: colors.primaryDark,
  },
  tagline: {
    ...typography.h3,
    color: colors.textPrimary,
  },
  body: {
    ...typography.body,
    color: colors.textSecondary,
    maxWidth: 360,
    lineHeight: 24,
  },
  actions: {
    gap: spacing.sm,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xl,
  },
  builtBy: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  builtByLink: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '600',
  },
});
