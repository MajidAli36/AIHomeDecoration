import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Controller, useForm, type Resolver } from 'react-hook-form';
import { StyleSheet, Text, View } from 'react-native';

import {
  BottomSheet,
  PrimaryButton,
  RoomCostCard,
  Screen,
  SelectInput,
  TextInput,
} from '@/components';
import { routes } from '@/constants/routes';
import { roomFormSchema, type RoomFormValues } from '@/features/projects/schemas';
import { useProjectStore, useToastStore } from '@/store';
import { ROOM_TYPES, type MeasurementUnit, type RoomType } from '@/types/room';
import { colors, spacing, typography } from '@/theme';
import { previewRoomCost } from '@/utils/estimates';
import { getUserFacingErrorMessage } from '@/utils/errors';
import { toMetres } from '@/utils/measurements';

const UNITS: MeasurementUnit[] = ['m', 'cm', 'ft', 'in'];

export default function CreateRoomScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const addRoom = useProjectStore((s) => s.addRoom);
  const showToast = useToastStore((s) => s.showToast);
  const [typeSheet, setTypeSheet] = useState(false);
  const [unitSheet, setUnitSheet] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RoomFormValues>({
    resolver: zodResolver(roomFormSchema) as Resolver<RoomFormValues>,
    defaultValues: {
      name: '',
      roomType: 'Living room',
      width: 4,
      length: 5,
      height: 2.8,
      unit: 'm',
      notes: '',
    },
  });

  const width = Number(watch('width')) || 0;
  const length = Number(watch('length')) || 0;
  const height = Number(watch('height')) || 0;
  const unit = (watch('unit') as MeasurementUnit) || 'm';
  const roomName = watch('name') || 'New room';

  const costPreview = useMemo(() => {
    if (width <= 0 || length <= 0 || height <= 0) return null;
    return previewRoomCost({
      projectId: projectId ?? 'preview',
      title: `${roomName} cost preview`,
      roomWidthM: toMetres(width, unit),
      roomLengthM: toMetres(length, unit),
      roomHeightM: toMetres(height, unit),
    });
  }, [height, length, projectId, roomName, unit, width]);

  const onSubmit = handleSubmit(async (values) => {
    if (!projectId) {
      showToast({ title: 'Missing project', tone: 'error' });
      return;
    }
    try {
      const room = await addRoom(projectId, {
        name: values.name,
        roomType: values.roomType as RoomType,
        width: values.width,
        length: values.length,
        height: values.height,
        unit: values.unit as MeasurementUnit,
        notes: values.notes,
      });
      showToast({
        title: 'Room added',
        message: 'Sample wall cost estimate is ready on the room screen.',
        tone: 'success',
      });
      router.replace(routes.roomDetails(projectId, room.id));
    } catch (error) {
      showToast({
        title: 'Could not add room',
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
          name="name"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Room name"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.name?.message}
              placeholder="Living room"
            />
          )}
        />
        <SelectInput
          label="Room type"
          value={watch('roomType')}
          options={ROOM_TYPES.map((v) => ({ label: v, value: v }))}
          onPress={() => setTypeSheet(true)}
        />
        <Controller
          control={control}
          name="width"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Width"
              value={String(value)}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.width?.message}
              keyboardType="decimal-pad"
            />
          )}
        />
        <Controller
          control={control}
          name="length"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Length"
              value={String(value)}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.length?.message}
              keyboardType="decimal-pad"
            />
          )}
        />
        <Controller
          control={control}
          name="height"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Height"
              value={String(value)}
              onBlur={onBlur}
              onChangeText={onChange}
              error={errors.height?.message}
              keyboardType="decimal-pad"
            />
          )}
        />
        <SelectInput
          label="Unit"
          value={watch('unit')}
          options={UNITS.map((v) => ({ label: v, value: v }))}
          onPress={() => setUnitSheet(true)}
        />
        <Controller
          control={control}
          name="notes"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextInput
              label="Notes"
              value={value ?? ''}
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="Optional notes"
              multiline
              style={{ minHeight: 80, textAlignVertical: 'top' }}
            />
          )}
        />

        {costPreview ? (
          <View style={styles.previewBlock}>
            <Text style={styles.previewHint}>
              Live sample estimate from these wall sizes (bricks, cement, interior & exterior).
            </Text>
            <RoomCostCard estimate={costPreview} />
          </View>
        ) : null}

        <PrimaryButton label="Save room" onPress={() => void onSubmit()} loading={isSubmitting} />
      </View>

      <BottomSheet visible={typeSheet} title="Room type" onClose={() => setTypeSheet(false)}>
        {ROOM_TYPES.map((type) => (
          <PrimaryButton
            key={type}
            label={type}
            onPress={() => {
              setValue('roomType', type);
              setTypeSheet(false);
            }}
            style={{ marginBottom: spacing.sm }}
          />
        ))}
      </BottomSheet>

      <BottomSheet visible={unitSheet} title="Unit" onClose={() => setUnitSheet(false)}>
        {UNITS.map((u) => (
          <PrimaryButton
            key={u}
            label={u}
            onPress={() => {
              setValue('unit', u);
              setUnitSheet(false);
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
  previewBlock: {
    gap: spacing.sm,
  },
  previewHint: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
