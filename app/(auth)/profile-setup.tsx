import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import { Avatar, PrimaryButton, Screen, TextInput } from '@/components';
import { routes } from '@/constants/routes';
import {
  profileSetupSchema,
  type ProfileSetupFormValues,
} from '@/features/authentication/schemas';
import { useAuthStore, useToastStore } from '@/store';
import { spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function ProfileSetupScreen() {
  const user = useAuthStore((s) => s.user);
  const completeProfileSetup = useAuthStore((s) => s.completeProfileSetup);
  const showToast = useToastStore((s) => s.showToast);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileSetupFormValues>({
    resolver: zodResolver(profileSetupSchema),
    defaultValues: {
      fullName: user?.fullName ?? '',
      phone: user?.phone ?? '',
    },
  });

  const fullName = watch('fullName');

  const onSubmit = handleSubmit(async (values) => {
    try {
      await completeProfileSetup(values);
      showToast({ title: 'Profile ready', tone: 'success' });
      router.replace(routes.tabs);
    } catch (error) {
      showToast({
        title: 'Could not save profile',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    }
  });

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Avatar name={fullName || user?.fullName} size={72} />
        <Text style={styles.lead}>
          Confirm your details to finish setup. You can add a photo later from Settings.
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
            />
          )}
        />
        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Phone"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.phone?.message}
              keyboardType="phone-pad"
              placeholder="+92 300 0000000"
            />
          )}
        />
        <PrimaryButton
          label="Finish setup"
          onPress={() => void onSubmit()}
          loading={isSubmitting}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing['2xl'],
  },
  lead: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  form: {
    gap: spacing.lg,
  },
});
