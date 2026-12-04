import { router, Stack } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { MockModeBanner, PrimaryButton, SecondaryButton } from '@/components';
import { routes } from '@/constants/routes';
import { colors, spacing, typography } from '@/theme';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View style={styles.container}>
        <Text style={styles.brand}>AIHomeDecoration</Text>
        <Text style={styles.title}>This screen does not exist.</Text>
        <Text style={styles.body}>
          The link may be outdated, or the room/project was removed from local storage.
        </Text>
        <MockModeBanner compact />
        <PrimaryButton label="Go home" onPress={() => router.replace(routes.tabs)} />
        <SecondaryButton label="Open projects" onPress={() => router.replace(routes.projectsTab)} />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing['2xl'],
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  brand: {
    ...typography.h2,
    color: colors.primaryDark,
  },
  title: {
    ...typography.h3,
    textAlign: 'center',
  },
  body: {
    ...typography.bodySmall,
    textAlign: 'center',
    marginBottom: spacing.sm,
  },
});
