import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/cards/Chip';
import { PressableScale } from '@/components/motion/PressableScale';
import { useTheme } from '@/theme';

interface ProductCardProps {
  name: string;
  category?: string;
  priceLabel: string;
  imageUri?: string | null;
  onPress?: () => void;
  width?: number;
}

export function ProductCard({
  name,
  category,
  priceLabel,
  imageUri,
  onPress,
  width = 160,
}: ProductCardProps) {
  const { colors, typography, radius, spacing, shadows } = useTheme();

  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={name}
      style={[
        styles.card,
        {
          width,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          ...shadows.sm,
        },
      ]}
    >
      <View style={[styles.imageWrap, { backgroundColor: colors.surfaceMuted }]}>
        {imageUri ? (
          <Image
            source={{ uri: imageUri }}
            style={StyleSheet.absoluteFill}
            contentFit="cover"
            transition={200}
            accessibilityLabel={name}
          />
        ) : (
          <View style={styles.fallback}>
            <Ionicons name="cube-outline" size={24} color={colors.textTertiary} />
          </View>
        )}
      </View>
      <View style={{ padding: spacing.md, gap: spacing.xs }}>
        <Text
          style={[typography.subhead, { color: colors.textPrimary, fontWeight: '600' }]}
          numberOfLines={2}
        >
          {name}
        </Text>
        {category ? <Chip label={category} /> : null}
        <Text style={[typography.footnote, { color: colors.accent, fontWeight: '600' }]}>
          {priceLabel}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
  imageWrap: {
    width: '100%',
    aspectRatio: 1,
  },
  fallback: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
