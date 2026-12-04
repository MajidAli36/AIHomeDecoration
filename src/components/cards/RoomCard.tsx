import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { Badge } from '@/components/common/Badge';
import { colors, spacing, typography } from '@/theme';

import { AppCard } from './AppCard';

export interface RoomCardData {
  id: string;
  name: string;
  roomType: string;
  dimensionsLabel?: string;
  photoUri?: string | null;
}

interface RoomCardProps {
  room: RoomCardData;
  onPress?: () => void;
}

export function RoomCard({ room, onPress }: RoomCardProps) {
  return (
    <AppCard onPress={onPress} padded={false} testID={`room-card-${room.id}`}>
      <View style={styles.row}>
        {room.photoUri ? (
          <Image
            source={{ uri: room.photoUri }}
            style={styles.thumb}
            contentFit="cover"
            accessibilityLabel={`${room.name} photo`}
          />
        ) : (
          <View style={[styles.thumb, styles.thumbPlaceholder]} />
        )}
        <View style={styles.content}>
          <Text style={styles.title} numberOfLines={1}>
            {room.name}
          </Text>
          <Badge label={room.roomType} tone="neutral" />
          {room.dimensionsLabel ? (
            <Text style={styles.meta}>{room.dimensionsLabel}</Text>
          ) : null}
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: 12,
    backgroundColor: colors.primaryLight,
  },
  thumbPlaceholder: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    ...typography.h3,
    fontSize: 17,
  },
  meta: {
    ...typography.caption,
  },
});
