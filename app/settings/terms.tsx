import { StyleSheet, Text } from 'react-native';

import { Screen } from '@/components';
import { colors, spacing, typography } from '@/theme';

export default function TermsScreen() {
  return (
    <Screen scroll>
      <Text style={styles.title}>Terms and conditions</Text>
      <Text style={styles.body}>
        By using AIHomeDecoration you agree to treat this application as a planning and visualization
        tool. Mock subscriptions do not create paid entitlements. Sample prices, AI results, and
        room scans are illustrative only and are not accurate professional measurements or
        certified designs.
      </Text>
      <Text style={styles.body}>
        You are responsible for verifying measurements, materials, and renovation costs with
        qualified professionals before making purchasing or construction decisions.
      </Text>
      <Text style={styles.body}>
        AIHomeDecoration Mobile does not provide structural engineering, BIM validation, clinical
        healthcare design certification, or legal construction drawings. Advanced CAD and
        professional architecture tools are planned for a separate Web Studio.
      </Text>
      <Text style={styles.body}>
        Commercial or multi-client use of Business-tier features remains subject to applicable
        licensing once a production backend and billing provider are integrated.
      </Text>
      <Text style={styles.meta}>Built by SyncOps · syncops.tech</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h2, color: colors.textPrimary, marginBottom: spacing.lg },
  body: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.md,
    lineHeight: 24,
  },
  meta: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xl },
});
