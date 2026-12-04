import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/common/Badge';
import { colors, spacing, typography } from '@/theme';

import { AppCard } from './AppCard';

export interface DesignCardData {
  id: string;
  title: string;
  styleName: string;
  imageUri?: string | null;
  isSimulated?: boolean;
}

interface DesignCardProps {
  design: DesignCardData;
  onPress?: () => void;
}

export function DesignCard({ design, onPress }: DesignCardProps) {
  return (
    <AppCard onPress={onPress} padded={false} testID={`design-card-${design.id}`}>
      {design.imageUri ? (
        <Image
          source={{ uri: design.imageUri }}
          style={styles.image}
          contentFit="cover"
          accessibilityLabel={design.title}
        />
      ) : (
        <View style={[styles.image, styles.placeholder]} />
      )}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={1}>
          {design.title}
        </Text>
        <View style={styles.row}>
          <Badge label={design.styleName} tone="primary" />
          {design.isSimulated ? <Badge label="Simulated" tone="warning" /> : null}
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 160,
    backgroundColor: colors.primaryLight,
  },
  placeholder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  body: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: {
    ...typography.h3,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
});
