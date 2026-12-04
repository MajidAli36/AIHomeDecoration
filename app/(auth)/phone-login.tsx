import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen, TextInput } from '@/components';
import { routes } from '@/constants/routes';
import { useRegion } from '@/hooks/useRegion';
import { useAuthStore, useToastStore } from '@/store';
import { colors, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function PhoneLoginScreen() {
  const requestPhoneOtp = useAuthStore((s) => s.requestPhoneOtp);
  const showToast = useToastStore((s) => s.showToast);
  const { profile, otpProvider } = useRegion();
  const [phone, setPhone] = useState(profile.countryCode === 'PK' ? '+92 ' : '+');
  const [busy, setBusy] = useState(false);

  const send = async () => {
    setBusy(true);
    try {
      const result = await requestPhoneOtp(phone);
      showToast({
        title: 'Code sent',
        message: result.debugCode
          ? `Dev code: ${result.debugCode}`
          : 'Enter the SMS code to continue.',
        tone: 'info',
      });
      router.push({
        pathname: '/(auth)/verify-otp',
        params: { phone: result.phone, mode: 'phone' },
      } as never);
    } catch (error) {
      showToast({
        title: 'Could not send code',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.lead}>
        Sign in with your mobile number ({profile.label}). OTP via API ({otpProvider}).
      </Text>
      <View style={styles.form}>
        <TextInput
          label="Phone"
          value={phone}
          onChangeText={setPhone}
          keyboardType="phone-pad"
          placeholder={profile.phonePlaceholder}
        />
        <PrimaryButton label="Send code" loading={busy} onPress={() => void send()} />
      </View>
      <Text style={styles.meta} onPress={() => router.replace(routes.login)}>
        Use email instead
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing.xl },
  form: { gap: spacing.lg },
  meta: { ...typography.label, color: colors.primaryDark, marginTop: spacing.xl },
});
