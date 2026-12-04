import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components';
import { colors, radius, spacing, typography } from '@/theme';

const FAQ = [
  {
    q: 'Are prices real?',
    a: 'No. Estimates, catalogues, and quotes use sample PKR values for planning demos.',
  },
  {
    q: 'Does AI redesign my real photo?',
    a: 'Not yet. Generation is simulated and never calls an image provider from the app.',
  },
  {
    q: 'Can I pay with JazzCash?',
    a: 'Checkout is mocked. No wallet is charged until a real payment backend is connected.',
  },
];

export default function FaqScreen() {
  return (
    <Screen scroll>
      {FAQ.map((item) => (
        <View key={item.q} style={styles.card}>
          <Text style={styles.q}>{item.q}</Text>
          <Text style={styles.a}>{item.a}</Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
    gap: spacing.xs,
  },
  q: { ...typography.h3 },
  a: { ...typography.bodySmall, color: colors.textSecondary },
});
