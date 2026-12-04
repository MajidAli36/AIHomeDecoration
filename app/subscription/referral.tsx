import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen, SecondaryButton, TextInput } from '@/components';
import { REFERRAL_BONUS_CREDITS } from '@/constants/credits';
import { useSubscriptionStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function ReferralScreen() {
  const hydrate = useSubscriptionStore((s) => s.hydrate);
  const referral = useSubscriptionStore((s) => s.referral);
  const shareReferral = useSubscriptionStore((s) => s.shareReferral);
  const applyReferral = useSubscriptionStore((s) => s.applyReferral);
  const showToast = useToastStore((s) => s.showToast);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  const share = async () => {
    setBusy(true);
    try {
      const state = await shareReferral();
      await Share.share({
        message: `Join AIHomeDecoration with my referral code ${state.code} and get mock AI credits.`,
      });
      showToast({ title: 'Share recorded (mock)', tone: 'info' });
    } catch (error) {
      showToast({
        title: 'Share failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  const apply = async () => {
    setBusy(true);
    try {
      await applyReferral(code);
      setCode('');
      showToast({
        title: 'Referral applied',
        message: `+${REFERRAL_BONUS_CREDITS} mock credits added.`,
        tone: 'success',
      });
    } catch (error) {
      showToast({
        title: 'Could not apply code',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Invite friends</Text>
        <Text style={styles.bannerBody}>
          Demo referral only. Successful codes add {REFERRAL_BONUS_CREDITS} mock credits on this
          device — not a real rewards program.
        </Text>
      </View>

      <Text style={styles.label}>Your code</Text>
      <Text style={styles.code}>{referral?.code ?? '…'}</Text>
      <Text style={styles.meta}>
        Shares {referral?.shares ?? 0} · Invites {referral?.successfulInvites ?? 0} · Credits earned{' '}
        {referral?.creditsEarned ?? 0}
      </Text>

      <PrimaryButton
        label="Share code"
        onPress={() => void share()}
        loading={busy}
        style={{ marginTop: spacing.lg }}
      />

      <Text style={[styles.label, { marginTop: spacing.xl }]}>Apply a code</Text>
      <TextInput
        label="Referral code"
        value={code}
        onChangeText={setCode}
        autoCapitalize="characters"
        placeholder="FRIEND-CODE"
      />
      <SecondaryButton
        label="Apply for bonus"
        onPress={() => void apply()}
        loading={busy}
        style={{ marginTop: spacing.sm }}
      />
      {referral?.lastAppliedCode ? (
        <Text style={styles.meta}>Already applied: {referral.lastAppliedCode}</Text>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.successSurface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.xs,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bannerTitle: { ...typography.h3, color: colors.success },
  bannerBody: { ...typography.bodySmall },
  label: { ...typography.label, marginBottom: spacing.sm },
  code: { ...typography.title1, color: colors.primaryDark },
  meta: { ...typography.bodySmall, color: colors.textSecondary, marginTop: spacing.sm },
});
