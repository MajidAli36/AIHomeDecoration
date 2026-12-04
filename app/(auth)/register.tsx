import { Ionicons } from '@expo/vector-icons';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen, TextInput, PasswordInput } from '@/components';
import { APP_NAME } from '@/constants/app';
import { routes } from '@/constants/routes';
import {
  registerSchema,
  type RegisterFormValues,
} from '@/features/authentication/schemas';
import { useAuthStore, useToastStore } from '@/store';
import { colors, radius, shadows, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function RegisterScreen() {
  const register = useAuthStore((s) => s.register);
  const showToast = useToastStore((s) => s.showToast);
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await register({
        fullName: values.fullName,
        email: values.email,
        password: values.password,
        phone: values.phone,
        acceptedTerms: values.acceptTerms,
      });
      showToast({
        title: 'Account created',
        message: 'Complete your profile next.',
        tone: 'success',
      });
      router.replace(routes.profileSetup);
    } catch (error) {
      showToast({
        title: 'Registration failed',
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
          Create your account to design rooms, explore Property Studio, and visualize ideas.
        </Text>
      </View>

      <View style={styles.form}>
        <Controller
          control={control}
          name="fullName"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Full name"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.fullName?.message}
              placeholder="Your name"
              autoComplete="name"
            />
          )}
        />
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
              placeholder="you@email.com"
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
            />
          )}
        />
        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Phone (optional)"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.phone?.message}
              placeholder="+92 300 0000000"
              keyboardType="phone-pad"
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
              autoComplete="new-password"
            />
          )}
        />
        <Controller
          control={control}
          name="confirmPassword"
          render={({ field: { onChange, value } }) => (
            <PasswordInput
              label="Confirm password"
              value={value}
              onChangeText={onChange}
              error={errors.confirmPassword?.message}
              autoComplete="new-password"
            />
          )}
        />

        <Controller
          control={control}
          name="acceptTerms"
          render={({ field: { onChange, value } }) => (
            <View>
              <Pressable
                style={styles.termsRow}
                onPress={() => onChange(!value)}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: value }}
              >
                <Ionicons
                  name={value ? 'checkbox' : 'square-outline'}
                  size={24}
                  color={value ? colors.primaryDark : colors.textSecondary}
                />
                <Text style={styles.termsText}>
                  I agree to the{' '}
                  <Text
                    style={styles.termsLink}
                    onPress={() => router.push(routes.authTerms)}
                  >
                    Terms and Conditions
                  </Text>
                </Text>
              </Pressable>
              {errors.acceptTerms?.message ? (
                <Text style={styles.termsError}>{errors.acceptTerms.message}</Text>
              ) : null}
            </View>
          )}
        />

        <PrimaryButton
          label="Create account"
          onPress={() => void onSubmit()}
          loading={isSubmitting}
        />

        <Text style={styles.footer}>
          Already have an account?{' '}
          <Link href={routes.login} style={styles.linkText}>
            Sign in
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
  form: {
    gap: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  termsText: {
    ...typography.bodySmall,
    color: colors.textPrimary,
    flex: 1,
    paddingTop: 2,
  },
  termsLink: {
    ...typography.label,
    color: colors.primaryDark,
  },
  termsError: {
    ...typography.caption,
    color: colors.error,
    marginTop: spacing.xs,
    marginLeft: 32,
  },
  footer: {
    ...typography.bodySmall,
    textAlign: 'center',
    color: colors.textSecondary,
  },
  linkText: {
    ...typography.label,
    color: colors.primaryDark,
  },
  builtBy: {
    ...typography.caption,
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
  builtByLink: {
    ...typography.caption,
    color: colors.primaryDark,
    fontWeight: '600',
  },
});
