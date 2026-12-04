import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen, SecondaryButton, TextInput, PasswordInput } from '@/components';
import { APP_NAME } from '@/constants/app';
import { routes } from '@/constants/routes';
import {
  loginSchema,
  type LoginFormValues,
} from '@/features/authentication/schemas';
import { useRegion } from '@/hooks/useRegion';
import { analyticsService } from '@/services/analytics';
import { useAuthStore, useToastStore } from '@/store';
import { colors, radius, shadows, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function LoginScreen() {
  const login = useAuthStore((s) => s.login);
  const loginWithGoogle = useAuthStore((s) => s.loginWithGoogle);
  const loginWithApple = useAuthStore((s) => s.loginWithApple);
  const continueAsGuest = useAuthStore((s) => s.continueAsGuest);
  const showToast = useToastStore((s) => s.showToast);
  const { profile, preferPhoneOtp, otpProvider, paymentProvider } = useRegion();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await login(values);
      const user = useAuthStore.getState().user;
      showToast({ title: 'Welcome back', tone: 'success' });
      if (user && !user.profileSetupComplete) {
        router.replace(routes.profileSetup);
        return;
      }
      router.replace(routes.tabs);
    } catch (error) {
      showToast({
        title: 'Sign in failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    }
  });

  return (
    <Screen scroll>
      <View style={styles.hero}>
        <Text style={styles.brand}>{APP_NAME}</Text>
        <Text style={styles.lead}>
          Sign in to continue designing your spaces. Region: {profile.label} · {profile.currency}
        </Text>
        <Text style={styles.regionMeta}>
          OTP {otpProvider} · Payments {paymentProvider}
        </Text>
      </View>

      <View style={styles.form}>
        {preferPhoneOtp ? (
          <PrimaryButton
            label="Continue with phone OTP"
            onPress={() => router.push(routes.phoneLogin)}
          />
        ) : null}

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.email?.message}
              placeholder="you@email.com"
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, value } }) => (
            <PasswordInput
              value={value}
              onChangeText={onChange}
              error={errors.password?.message}
              autoComplete="current-password"
            />
          )}
        />

        <Link href={routes.forgotPassword} style={styles.link}>
          <Text style={styles.linkText}>Forgot password?</Text>
        </Link>

        <PrimaryButton
          label="Sign in with email"
          onPress={() => void onSubmit()}
          loading={isSubmitting}
        />

        {!preferPhoneOtp ? (
          <SecondaryButton
            label="Continue with phone OTP"
            onPress={() => router.push(routes.phoneLogin)}
          />
        ) : null}
        <SecondaryButton
          label="Continue with Google"
          onPress={() => {
            void loginWithGoogle()
              .then(() => {
                showToast({ title: 'Signed in with Google', tone: 'success' });
                router.replace(routes.tabs);
              })
              .catch((error) =>
                showToast({
                  title: 'Google sign-in failed',
                  message: getUserFacingErrorMessage(error),
                  tone: 'error',
                }),
              );
          }}
        />
        <SecondaryButton
          label="Continue with Apple"
          onPress={() => {
            void loginWithApple()
              .then(() => {
                showToast({ title: 'Signed in with Apple', tone: 'success' });
                router.replace(routes.tabs);
              })
              .catch((error) =>
                showToast({
                  title: 'Apple sign-in failed',
                  message: getUserFacingErrorMessage(error),
                  tone: 'error',
                }),
              );
          }}
        />
        <SecondaryButton
          label="Continue as guest"
          onPress={() => {
            void continueAsGuest()
              .then(() => {
                analyticsService.track('guest_continued');
                showToast({
                  title: 'Guest mode',
                  message: 'Explore freely. Sign up to save or export more than one project.',
                  tone: 'info',
                });
                router.replace(routes.tabs);
              })
              .catch((error) =>
                showToast({
                  title: 'Guest failed',
                  message: getUserFacingErrorMessage(error),
                  tone: 'error',
                }),
              );
          }}
        />

        <Text style={styles.footer}>
          New here?{' '}
          <Link href={routes.register} style={styles.linkText}>
            Create an account
          </Link>
        </Text>

        <Text style={styles.builtBy}>
          Built by{' '}
          <Text
            style={styles.builtByLink}
            onPress={() => void Linking.openURL('https://syncops.tech')}
            accessibilityRole="link"
            accessibilityLabel="SyncOps website"
          >
            SyncOps
          </Text>
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.surface,
    borderRadius: radius['2xl'],
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    ...shadows.sm,
  },
  brand: {
    ...typography.h2,
    color: colors.primaryDark,
    marginBottom: spacing.xs,
  },
  lead: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
  regionMeta: {
    ...typography.caption,
    color: colors.textTertiary,
    marginTop: spacing.xs,
  },
  form: {
    gap: spacing.lg,
  },
  link: {
    alignSelf: 'flex-end',
  },
  linkText: {
    ...typography.label,
    color: colors.primaryDark,
  },
  footer: {
    ...typography.bodySmall,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  builtBy: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.md,
  },
  builtByLink: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '600',
  },
});
