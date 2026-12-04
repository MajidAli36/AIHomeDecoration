import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';

import {
  ImagePickerCard,
  PrimaryButton,
  Screen,
  TextInput,
} from '@/components';
import { mediaService } from '@/services/camera/mediaService';
import { useAuthStore, useToastStore } from '@/store';
import { spacing } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

const editProfileSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  email: z.string().trim().email('Enter a valid email address'),
  phone: z
    .string()
    .trim()
    .optional()
    .refine(
      (value) => !value || /^[+]?[\d\s-]{7,15}$/.test(value),
      'Enter a valid phone number',
    ),
});

type EditProfileFormValues = z.infer<typeof editProfileSchema>;

export default function EditProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const updateProfile = useAuthStore((s) => s.updateProfile);
  const showToast = useToastStore((s) => s.showToast);
  const [avatarUri, setAvatarUri] = useState<string | null>(user?.avatarUri ?? null);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EditProfileFormValues>({
    resolver: zodResolver(editProfileSchema) as never,
    defaultValues: {
      fullName: user?.fullName ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
    },
  });

  const pickAvatar = async () => {
    try {
      const assets = await mediaService.pickFromGallery(false);
      if (assets[0]) {
        setAvatarUri(assets[0].uri);
      }
    } catch (error) {
      showToast({
        title: 'Could not pick photo',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    }
  };

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateProfile({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        avatarUri,
      });
      showToast({ title: 'Profile updated', tone: 'success' });
      router.back();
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
      <View style={styles.form}>
        <ImagePickerCard
          uri={avatarUri}
          label="Profile photograph"
          onPick={() => void pickAvatar()}
          onRemove={avatarUri ? () => setAvatarUri(null) : undefined}
        />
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
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Email"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.email?.message}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          )}
        />
        <Controller
          control={control}
          name="phone"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Phone number"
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
          label="Save profile"
          onPress={() => void onSubmit()}
          loading={isSubmitting}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
  },
});
