import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  BottomSheet,
  EmptyState,
  PrimaryButton,
  Screen,
  SelectInput,
  TextInput,
} from '@/components';
import { routes } from '@/constants/routes';
import {
  projectFormSchema,
  type ProjectFormValues,
} from '@/features/projects/schemas';
import { useProjectStore, useToastStore } from '@/store';
import {
  PROJECT_STATUSES,
  PROPERTY_TYPES,
  type ProjectStatus,
  type PropertyType,
} from '@/types/project';
import { colors, radius, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function EditProjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const getProject = useProjectStore((s) => s.getProject);
  const updateProject = useProjectStore((s) => s.updateProject);
  const showToast = useToastStore((s) => s.showToast);
  const project = useMemo(() => (id ? getProject(id) : undefined), [getProject, id]);
  const [typeSheet, setTypeSheet] = useState(false);
  const [statusSheet, setStatusSheet] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProjectFormValues>({
    resolver: zodResolver(projectFormSchema),
    values: project
      ? {
          title: project.title,
          description: project.description,
          propertyType: project.propertyType,
          location: project.location,
          status: project.status,
        }
      : undefined,
  });

  if (!project) {
    return (
      <Screen>
        <EmptyState title="Project not found" actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  const onSubmit = handleSubmit(async (values) => {
    try {
      await updateProject(project.id, {
        title: values.title,
        description: values.description,
        propertyType: values.propertyType as PropertyType,
        location: values.location,
        status: values.status as ProjectStatus,
      });
      showToast({ title: 'Project updated', tone: 'success' });
      router.replace(routes.projectDetails(project.id));
    } catch (error) {
      showToast({
        title: 'Update failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    }
  });

  return (
    <Screen scroll>
      <View style={styles.form}>
        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Title"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.title?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="description"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Description"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.description?.message}
              multiline
              style={{ minHeight: 90, textAlignVertical: 'top' }}
            />
          )}
        />
        <SelectInput
          label="Property type"
          value={watch('propertyType')}
          options={PROPERTY_TYPES.map((v) => ({ label: v, value: v }))}
          onPress={() => setTypeSheet(true)}
        />
        <Controller
          control={control}
          name="location"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Location"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.location?.message}
            />
          )}
        />
        <SelectInput
          label="Status"
          value={watch('status')}
          options={PROJECT_STATUSES.map((v) => ({ label: v, value: v }))}
          onPress={() => setStatusSheet(true)}
        />
        <PrimaryButton label="Save changes" onPress={() => void onSubmit()} loading={isSubmitting} />
      </View>

      <BottomSheet visible={typeSheet} title="Property type" onClose={() => setTypeSheet(false)}>
        <ScrollView style={styles.sheetList} keyboardShouldPersistTaps="handled">
          {PROPERTY_TYPES.map((type) => {
            const selected = watch('propertyType') === type;
            return (
              <Pressable
                key={type}
                style={[styles.option, selected && styles.optionSelected]}
                onPress={() => {
                  setValue('propertyType', type);
                  setTypeSheet(false);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                accessibilityLabel={type}
              >
                <Text style={[styles.optionLabel, selected && styles.optionLabelSelected]}>
                  {type}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </BottomSheet>

      <BottomSheet visible={statusSheet} title="Status" onClose={() => setStatusSheet(false)}>
        {PROJECT_STATUSES.map((item) => (
          <PrimaryButton
            key={item}
            label={item}
            onPress={() => {
              setValue('status', item);
              setStatusSheet(false);
            }}
            style={{ marginBottom: spacing.sm }}
          />
        ))}
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: spacing.lg,
    paddingBottom: spacing['3xl'],
  },
  sheetList: {
    maxHeight: 420,
  },
  option: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    marginBottom: spacing.sm,
    justifyContent: 'center',
  },
  optionSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  optionLabel: {
    ...typography.label,
  },
  optionLabelSelected: {
    color: colors.primaryDark,
  },
});
