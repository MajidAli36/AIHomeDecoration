import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen, TextInput } from '@/components';
import { routes } from '@/constants/routes';
import {
  forgotPasswordSchema,
  type ForgotPasswordFormValues,
} from '@/features/authentication/schemas';
import { useToastStore } from '@/store';
import { spacing, typography } from '@/theme';

export default function ForgotPasswordScreen() {
  const showToast = useToastStore((s) => s.showToast);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const onSubmit = handleSubmit(async () => {
    showToast({
      title: 'Not available yet',
      message: 'Password reset email is not wired on the API. Sign in with phone OTP or create a new account.',
      tone: 'info',
    });
    router.replace(routes.login);
  });

  return (
    <Screen scroll>
      <Text style={styles.lead}>
        Enter your account email. Password reset via email is coming soon — use phone OTP if you
        need access now.
      </Text>
      <View style={styles.form}>
        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Email"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.email?.message}
              autoCapitalize="none"
              keyboardType="email-address"
              placeholder="you@email.com"
            />
          )}
        />
        <PrimaryButton
          label="Continue"
          onPress={() => void onSubmit()}
          loading={isSubmitting}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: {
    ...typography.bodySmall,
    marginBottom: spacing.xl,
  },
  form: {
    gap: spacing.lg,
  },
});
