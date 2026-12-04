import { StyleSheet, Text } from 'react-native';

import { Screen } from '@/components';
import { colors, spacing, typography } from '@/theme';

export default function AuthTermsScreen() {
  return (
    <Screen scroll>
      <Text style={styles.title}>Terms and conditions</Text>
      <Text style={styles.body}>
        By creating a AIHomeDecoration account you agree to use this application as a planning and
        visualization tool. Catalogue prices and AI results are planning aids — verify measurements,
        materials, and renovation costs with qualified professionals before purchasing or building.
      </Text>
      <Text style={styles.body}>
        AIHomeDecoration Mobile does not provide structural engineering, BIM validation, clinical
        healthcare design certification, or legal construction drawings. Advanced CAD and
        professional architecture tools are planned for a separate Web Studio.
      </Text>
      <Text style={styles.body}>
        Account data is stored on our API and device session storage. Do not share your password or
        OTP codes with anyone.
      </Text>
      <Text style={styles.meta}>Built by SyncOps · syncops.tech</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.lg },
  body: { ...typography.body, color: colors.textSecondary, marginBottom: spacing.md, lineHeight: 24 },
  meta: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xl },
});
