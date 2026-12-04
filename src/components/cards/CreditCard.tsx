import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/theme';

import { AppCard } from './AppCard';

interface CreditCardProps {
  balance: number;
  planName?: string;
  onPress?: () => void;
}

export function CreditCard({ balance, planName = 'Starter', onPress }: CreditCardProps) {
  return (
    <AppCard onPress={onPress} style={styles.card} testID="credit-card">
      <Text style={styles.eyebrow}>AI credits</Text>
      <Text style={styles.balance}>{balance.toLocaleString()}</Text>
      <View style={styles.footer}>
        <Text style={styles.plan}>Plan: {planName}</Text>
        <Text style={styles.note}>Demonstrative mock balance</Text>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primaryDark,
  },
  eyebrow: {
    ...typography.caption,
    color: colors.primaryLight,
  },
  balance: {
    ...typography.display,
    color: colors.white,
    marginVertical: spacing.xs,
  },
  footer: {
    gap: 2,
  },
  plan: {
    ...typography.label,
    color: colors.white,
  },
  note: {
    ...typography.caption,
    color: colors.accent,
  },
});
