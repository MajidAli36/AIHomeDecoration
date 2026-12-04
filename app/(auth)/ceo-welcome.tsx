import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen } from '@/components';
import { CEO_WELCOME } from '@/constants/ceo';
import { routes } from '@/constants/routes';
import { colors, radius, shadows, spacing, typography } from '@/theme';

export default function CeoWelcomeScreen() {
  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.heroCard}>
        <View style={styles.glow} />
        <Image
          source={{ uri: CEO_WELCOME.photoUri }}
          style={styles.photo}
          contentFit="cover"
          accessibilityLabel={`${CEO_WELCOME.name}, ${CEO_WELCOME.title}`}
        />
        <Text style={styles.headline}>{CEO_WELCOME.headline}</Text>
        <Text style={styles.name}>{CEO_WELCOME.name}</Text>
        <Text style={styles.title}>{CEO_WELCOME.title}</Text>
      </View>

      <View style={styles.messageCard}>
        <Text style={styles.message}>{CEO_WELCOME.message}</Text>
        <Text
          style={styles.companyLink}
          onPress={() => void Linking.openURL(CEO_WELCOME.companyUrl)}
          accessibilityRole="link"
        >
          {CEO_WELCOME.company}
        </Text>
      </View>

      <PrimaryButton
        label="Continue to profile setup"
        onPress={() => router.replace(routes.profileSetup)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.xl,
    paddingBottom: spacing['3xl'],
  },
  heroCard: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing['2xl'],
    paddingHorizontal: spacing.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  glow: {
    position: 'absolute',
    top: -40,
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: colors.primaryLight,
    opacity: 0.9,
  },
  photo: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 3,
    borderColor: colors.white,
    marginBottom: spacing.lg,
    backgroundColor: colors.primaryLight,
    ...shadows.lg,
  },
  headline: {
    ...typography.h2,
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: spacing.xs,
  },
  name: {
    ...typography.h3,
    color: colors.primaryDark,
  },
  title: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  messageCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
    ...shadows.sm,
  },
  message: {
    ...typography.body,
    color: colors.textPrimary,
    lineHeight: 24,
  },
  companyLink: {
    ...typography.label,
    color: colors.primaryDark,
  },
});
