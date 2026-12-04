import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, radius, spacing, typography } from '@/theme';

interface ImagePickerCardProps {
  uri?: string | null;
  label?: string;
  onPick: () => void;
  onRemove?: () => void;
  disabled?: boolean;
}

export function ImagePickerCard({
  uri,
  label = 'Add photo',
  onPick,
  onRemove,
  disabled = false,
}: ImagePickerCardProps) {
  return (
    <View style={styles.wrapper}>
      <Pressable
        onPress={onPick}
        disabled={disabled}
        style={({ pressed }) => [
          styles.card,
          pressed && !disabled && styles.pressed,
          disabled && styles.disabled,
        ]}
        accessibilityRole="button"
        accessibilityLabel={uri ? 'Replace photo' : label}
      >
        {uri ? (
          <Image source={{ uri }} style={styles.image} contentFit="cover" />
        ) : (
          <View style={styles.placeholder}>
            <Ionicons name="camera-outline" size={28} color={colors.primaryDark} />
            <Text style={styles.label}>{label}</Text>
          </View>
        )}
      </Pressable>
      {uri && onRemove ? (
        <Pressable
          onPress={onRemove}
          style={styles.remove}
          accessibilityRole="button"
          accessibilityLabel="Remove photo"
        >
          <Ionicons name="trash-outline" size={18} color={colors.error} />
          <Text style={styles.removeLabel}>Remove</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    gap: spacing.sm,
  },
  card: {
    height: 180,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.5,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    backgroundColor: colors.primaryLight,
  },
  label: {
    ...typography.label,
    color: colors.primaryDark,
  },
  remove: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
  },
  removeLabel: {
    ...typography.caption,
    color: colors.error,
  },
});
