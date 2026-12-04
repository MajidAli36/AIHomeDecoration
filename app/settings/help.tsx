import { Linking, StyleSheet, Text } from 'react-native';

import { PrimaryButton, Screen, SecondaryButton } from '@/components';
import { routes } from '@/constants/routes';
import { router } from 'expo-router';
import { colors, spacing, typography } from '@/theme';

export default function HelpScreen() {
  return (
    <Screen scroll>
      <Text style={styles.lead}>
        Support is placeholder for this mock build. Prefer in-app feedback so notes stay on device.
      </Text>
      <PrimaryButton
        label="WhatsApp support (placeholder)"
        onPress={() =>
          void Linking.openURL(
            'https://wa.me/923000000000?text=' +
              encodeURIComponent('Hi AIHomeDecoration support — I need help with the mock app.'),
          )
        }
      />
      <SecondaryButton
        label="Send feedback"
        onPress={() => router.push(routes.settingsFeedback)}
        style={{ marginTop: spacing.sm }}
      />
      <SecondaryButton
        label="FAQ"
        onPress={() => router.push(routes.settingsFaq)}
        style={{ marginTop: spacing.sm }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing.xl },
});
