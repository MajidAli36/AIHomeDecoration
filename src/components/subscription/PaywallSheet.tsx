import { router } from 'expo-router';
import { StyleSheet, Text } from 'react-native';

import { PrimaryButton } from '@/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/components/buttons/SecondaryButton';
import { BottomSheet } from '@/components/feedback/BottomSheet';
import { routes } from '@/constants/routes';
import { colors, spacing, typography } from '@/theme';

interface PaywallSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  message?: string;
}

/** Mock paywall — never claims a real charge. */
export function PaywallSheet({
  visible,
  onClose,
  title = 'Need more AI credits',
  message = 'Upgrade your plan or buy a credit pack. Payments are simulated — nothing is charged.',
}: PaywallSheetProps) {
  return (
    <BottomSheet visible={visible} title={title} onClose={onClose}>
      <Text style={styles.body}>{message}</Text>
      <PrimaryButton
        label="View plans"
        onPress={() => {
          onClose();
          router.push(routes.subscriptionPlans);
        }}
        style={{ marginBottom: spacing.sm }}
      />
      <PrimaryButton
        label="Buy credit pack"
        onPress={() => {
          onClose();
          router.push(routes.subscriptionPacks);
        }}
        style={{ marginBottom: spacing.sm }}
      />
      <SecondaryButton label="Not now" onPress={onClose} />
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  body: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.lg,
  },
});
