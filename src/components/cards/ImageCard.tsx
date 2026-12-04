import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/cards/Chip';
import { PressableScale } from '@/components/motion/PressableScale';
import { useTheme } from '@/theme';

interface ImageCardProps {
  title: string;
  meta?: string;
  imageUri?: string | null;
  chipLabel?: string;
  aspectRatio?: number;
  onPress?: () => void;
}

export function ImageCard({
  title,
  meta,
  imageUri,
  chipLabel,
  aspectRatio = 16 / 10,
  onPress,
}: ImageCardProps) {
  const { colors, typography, radius, spacing, shadows } = useTheme();

  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={title}
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          ...shadows.sm,
        },
      ]}
    >
      <View style={[styles.media, { aspectRatio, backgroundColor: colors.surfaceMuted }]}>
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
            accessibilityLabel={title}
          />
        ) : (
          <View style={styles.fallback}>
            <Ionicons name="image-outline" size={28} color={colors.textTertiary} />
          </View>
        )}
        {chipLabel ? (
          <View style={[styles.chipWrap, { left: spacing.sm, top: spacing.sm }]}>
            <Chip label={chipLabel} tone="accent" />
          </View>
        ) : null}
      </View>
      <View style={{ padding: spacing.lg, gap: spacing.xs }}>
        <Text style={[typography.headline, { color: colors.textPrimary }]} numberOfLines={2}>
          {title}
        </Text>
        {meta ? (
          <Text style={[typography.footnote, { color: colors.textSecondary }]} numberOfLines={1}>
            {meta}
          </Text>
        ) : null}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  media: {
    width: '100%',
    overflow: 'hidden',
  },
  fallback: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipWrap: {
    position: 'absolute',
  },
});
