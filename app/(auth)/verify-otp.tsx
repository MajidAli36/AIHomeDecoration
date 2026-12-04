import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen, TextInput } from '@/components';
import { routes } from '@/constants/routes';
import { otpSchema, type OtpFormValues } from '@/features/authentication/schemas';
import { analyticsService } from '@/services/analytics';
import { useAuthStore, useToastStore } from '@/store';
import { spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function VerifyOtpScreen() {
  const { phone, mode } = useLocalSearchParams<{
    email?: string;
    phone?: string;
    mode?: string;
  }>();
  const loginWithPhoneOtp = useAuthStore((s) => s.loginWithPhoneOtp);
  const showToast = useToastStore((s) => s.showToast);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<OtpFormValues>({
    resolver: zodResolver(otpSchema),
    defaultValues: { otp: '' },
  });

  const phoneMode = mode === 'phone' || Boolean(phone);

  const onSubmit = handleSubmit(async (values) => {
    try {
      if (!phoneMode || !phone) {
        showToast({
          title: 'Phone required',
          message: 'Restart phone login to receive a new code.',
          tone: 'error',
        });
        return;
      }
      await loginWithPhoneOtp(values.otp, phone);
      analyticsService.track('guest_continued', { provider: 'phone' });
      const user = useAuthStore.getState().user;
      showToast({ title: 'Signed in', tone: 'success' });
      router.replace(user && !user.profileSetupComplete ? routes.profileSetup : routes.tabs);
    } catch (error) {
      showToast({
        title: 'Verification failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    }
  });

  return (
    <Screen scroll>
      <Text style={styles.lead}>Enter the 6-digit code sent to {phone ?? 'your phone'}.</Text>
      <View style={styles.form}>
        <Controller
          control={control}
          name="otp"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Verification code"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.otp?.message}
              keyboardType="number-pad"
              placeholder="······"
            />
          )}
        />
        <PrimaryButton
          label="Verify & continue"
          onPress={() => void onSubmit()}
          loading={isSubmitting}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { ...typography.body, marginBottom: spacing.xl },
  form: { gap: spacing.lg },
});
