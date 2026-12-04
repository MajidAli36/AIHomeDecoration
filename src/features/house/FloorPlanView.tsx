import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { HouseProject } from '@/types/house';
import { colors, radius, spacing, typography } from '@/theme';

import { houseBounds } from './HouseRenderer';

interface FloorPlanViewProps {
  house: HouseProject;
  floorId: string;
  activeRoomId?: string | null;
  onSelectRoom?: (roomId: string) => void;
  height?: number;
}

/** Interactive 2D floor plan from the same geometry as the 3D house. */
export function FloorPlanView({
  house,
  floorId,
  activeRoomId,
  onSelectRoom,
  height = 280,
}: FloorPlanViewProps) {
  const bounds = houseBounds(house);
  const spanX = Math.max(1, bounds.maxX - bounds.minX);
  const spanZ = Math.max(1, bounds.maxZ - bounds.minZ);
  const rooms = house.rooms.filter((r) => r.floorId === floorId);

  return (
    <View style={[styles.wrap, { height }]}>
      <Text style={styles.caption}>
        Floor plan · dimensions from geometry (metres) · tap a room
      </Text>
      <View style={styles.canvas}>
        {rooms.map((room) => {
          const left = ((room.footprint.x - bounds.minX) / spanX) * 100;
          const top = ((room.footprint.z - bounds.minZ) / spanZ) * 100;
          const width = (room.footprint.width / spanX) * 100;
          const depth = (room.footprint.depth / spanZ) * 100;
          const active = room.id === activeRoomId;
          return (
            <Pressable
              key={room.id}
              onPress={() => onSelectRoom?.(room.id)}
              style={[
                styles.room,
                {
                  left: `${left}%`,
                  top: `${top}%`,
                  width: `${Math.max(width, 4)}%`,
                  height: `${Math.max(depth, 4)}%`,
                  backgroundColor: active ? colors.primaryLight : room.wallColour,
                  borderColor: active ? colors.primaryDark : colors.border,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={room.name}
            >
              <Text style={styles.roomName} numberOfLines={2}>
                {room.name}
              </Text>
              <Text style={styles.dim}>
                {room.footprint.width.toFixed(1)}×{room.footprint.depth.toFixed(1)} m
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    padding: spacing.sm,
    gap: spacing.xs,
  },
  caption: { ...typography.caption },
  canvas: {
    flex: 1,
    position: 'relative',
    backgroundColor: '#F8FBFF',
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  room: {
    position: 'absolute',
    borderWidth: 1.5,
    borderRadius: 4,
    padding: 2,
    justifyContent: 'center',
  },
  roomName: { ...typography.caption, fontWeight: '700', color: colors.textPrimary },
  dim: { ...typography.caption, fontSize: 10 },
});
