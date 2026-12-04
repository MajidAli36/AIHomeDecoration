import { StyleSheet, Text, View } from 'react-native';

import type { OpeningMeasurement } from '@/types/measurement';
import { colors, radius, spacing, typography } from '@/theme';

interface RoomFloorPlanProps {
  widthM: number;
  lengthM: number;
  openings?: OpeningMeasurement[];
  height?: number;
}

/** Simple top-down floor plan from manual dimensions. */
export function RoomFloorPlan({
  widthM,
  lengthM,
  openings = [],
  height = 220,
}: RoomFloorPlanProps) {
  const safeW = Math.max(widthM, 0.5);
  const safeL = Math.max(lengthM, 0.5);
  const aspect = safeW / safeL;

  return (
    <View style={styles.wrap}>
      <Text style={styles.caption}>2D floor plan · metres · openings marked</Text>
      <View style={[styles.canvas, { height }]}>
        <View
          style={[
            styles.room,
            {
              width: aspect >= 1 ? '88%' : `${88 * aspect}%`,
              height: aspect >= 1 ? `${88 / aspect}%` : '88%',
            },
          ]}
        >
          <Text style={styles.dimTop}>{safeW.toFixed(2)} m</Text>
          <Text style={styles.dimSide}>{safeL.toFixed(2)} m</Text>
          {openings.map((opening, index) => {
            const along = Math.min(0.8, Math.max(0.1, (index + 1) / (openings.length + 1)));
            const isDoor = opening.type === 'door';
            return (
              <View
                key={opening.id}
                style={[
                  styles.opening,
                  isDoor ? styles.door : styles.window,
                  index % 2 === 0
                    ? { top: -4, left: `${along * 100}%` }
                    : { bottom: -4, left: `${along * 100}%` },
                ]}
              />
            );
          })}
        </View>
      </View>
      <Text style={styles.legend}>
        {openings.filter((o) => o.type === 'door').length} doors ·{' '}
        {openings.filter((o) => o.type === 'window').length} windows
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.sm },
  caption: { ...typography.caption, color: colors.textSecondary },
  canvas: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  room: {
    borderWidth: 3,
    borderColor: colors.primaryDark,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  dimTop: {
    ...typography.caption,
    position: 'absolute',
    top: 6,
    color: colors.textSecondary,
  },
  dimSide: {
    ...typography.caption,
    position: 'absolute',
    left: 6,
    color: colors.textSecondary,
  },
  opening: {
    position: 'absolute',
    width: 18,
    height: 8,
    marginLeft: -9,
  },
  door: { backgroundColor: colors.primaryDark },
  window: { backgroundColor: colors.accent, opacity: 0.7 },
  legend: { ...typography.caption, color: colors.textSecondary },
});
