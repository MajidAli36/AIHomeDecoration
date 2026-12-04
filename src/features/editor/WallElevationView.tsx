import { useState } from 'react';
import { LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';

import type { EditorSceneState, PlacedFixture, WallId } from '@/types/editor';
import { WALL_LABELS } from '@/types/fixture';
import { colors, radius, spacing, typography } from '@/theme';

interface WallElevationViewProps {
  scene: EditorSceneState;
  wall: WallId;
  selectedFixtureId?: string | null;
  onSelectFixture?: (id: string) => void;
  onPlaceAt?: (u: number, v: number) => void;
  height?: number;
}

function wallLengthM(scene: EditorSceneState, wall: WallId): number {
  return wall === 'north' || wall === 'south' ? scene.roomWidthM : scene.roomLengthM;
}

export function WallElevationView({
  scene,
  wall,
  selectedFixtureId,
  onSelectFixture,
  onPlaceAt,
  height = 240,
}: WallElevationViewProps) {
  const [wallWidthPx, setWallWidthPx] = useState(320);
  const lengthM = wallLengthM(scene, wall);
  const heightM = scene.roomHeightM;
  const paint = scene.paintZones?.find((z) => z.wall === wall);
  const fixtures = (scene.fixtures ?? []).filter((f) => f.wall === wall);
  const openings =
    wall === 'south'
      ? [{ u: 0.2, w: 0.12, h: 0.7, label: 'Door', bottom: 0 }]
      : wall === 'north'
        ? [{ u: 0.55, w: 0.18, h: 0.4, label: 'Window', bottom: 0.35 }]
        : wall === 'east'
          ? [{ u: 0.4, w: 0.14, h: 0.38, label: 'Window', bottom: 0.35 }]
          : [];

  const onLayout = (e: LayoutChangeEvent) => {
    setWallWidthPx(Math.max(1, e.nativeEvent.layout.width));
  };

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>
        {WALL_LABELS[wall]} · {lengthM.toFixed(2)} m × {heightM.toFixed(2)} m
      </Text>
      <Pressable
        style={[
          styles.wall,
          {
            height,
            backgroundColor: paint?.colour ?? scene.surfaces.wallColour,
          },
        ]}
        onLayout={onLayout}
        onPress={(e) => {
          if (!onPlaceAt) return;
          const { locationX, locationY } = e.nativeEvent;
          const u = Math.min(0.95, Math.max(0.05, locationX / wallWidthPx));
          const v = Math.min(0.95, Math.max(0.05, 1 - locationY / height));
          onPlaceAt(u, v);
        }}
      >
        {openings.map((o) => (
          <View
            key={o.label + o.u}
            pointerEvents="none"
            style={[
              styles.opening,
              {
                left: `${o.u * 100}%`,
                width: `${o.w * 100}%`,
                height: `${o.h * 100}%`,
                bottom: `${o.bottom * 100}%`,
              },
            ]}
          >
            <Text style={styles.openingLabel}>{o.label}</Text>
          </View>
        ))}
        {fixtures.map((fixture) => (
          <FixtureMarker
            key={fixture.id}
            fixture={fixture}
            selected={fixture.id === selectedFixtureId}
            onSelect={onSelectFixture}
          />
        ))}
      </Pressable>
      {paint ? (
        <Text style={styles.paintNote}>
          Paint zone: {paint.label} ({paint.colour}) · sample finish
        </Text>
      ) : (
        <Text style={styles.paintNote}>No paint zone on this wall yet.</Text>
      )}
      <Text style={styles.hint}>
        Mock 2D elevation — tap empty wall to place, tap a fixture to select.
      </Text>
    </View>
  );
}

function FixtureMarker({
  fixture,
  selected,
  onSelect,
}: {
  fixture: PlacedFixture;
  selected: boolean;
  onSelect?: (id: string) => void;
}) {
  const wPct = Math.min(35, Math.max(5, fixture.widthCm / 4));
  const hPct = Math.min(40, Math.max(5, fixture.heightCm / 4));
  return (
    <Pressable
      onPress={(e) => {
        e.stopPropagation?.();
        onSelect?.(fixture.id);
      }}
      style={[
        styles.fixture,
        {
          left: `${fixture.u * 100}%`,
          bottom: `${fixture.v * 100}%`,
          width: `${wPct}%`,
          height: `${hPct}%`,
          backgroundColor: fixture.colour,
          borderColor: selected ? colors.primaryDark : colors.border,
          borderWidth: selected ? 2 : 1,
          marginLeft: -8,
          marginBottom: -8,
        },
      ]}
      accessibilityRole="button"
      accessibilityLabel={fixture.name}
    >
      <Text style={styles.fixtureBadge}>{fixture.badge}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: spacing.sm,
  },
  title: {
    ...typography.label,
  },
  wall: {
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    position: 'relative',
  },
  opening: {
    position: 'absolute',
    backgroundColor: 'rgba(37, 54, 74, 0.18)',
    borderWidth: 1,
    borderColor: colors.textSecondary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  openingLabel: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  fixture: {
    position: 'absolute',
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  fixtureBadge: {
    ...typography.caption,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  paintNote: {
    ...typography.caption,
  },
  hint: {
    ...typography.caption,
    color: colors.textSecondary,
  },
});
