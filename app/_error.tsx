import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/components';
import { routes } from '@/constants/routes';
import { crashReporting } from '@/services/crashReporting';
import { colors, spacing, typography } from '@/theme';

type Props = {
  error: Error;
  retry: () => void;
};

/** Friendly fallback when a route error boundary fires. */
export default function ErrorFallback({ error, retry }: Props) {
  crashReporting.captureException(error, { source: 'route-error-boundary' });

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.body}>
        The screen hit an unexpected error. You can retry or return home. Crash details stay local
        in mock mode.
      </Text>
      {__DEV__ ? <Text style={styles.dev}>{error.message}</Text> : null}
      <PrimaryButton label="Try again" onPress={retry} />
      <PrimaryButton
        label="Go home"
        onPress={() => router.replace(routes.tabs)}
        style={{ marginTop: spacing.sm }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
    gap: spacing.md,
  },
  title: { ...typography.h2 },
  body: { ...typography.bodySmall, color: colors.textSecondary },
  dev: { ...typography.caption, color: colors.error },
});
