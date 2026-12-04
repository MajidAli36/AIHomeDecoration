import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  FilterChips,
  LoadingState,
  MockModeBanner,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { routes } from '@/constants/routes';
import { FloorPlanView } from '@/features/house/FloorPlanView';
import { HouseGLView } from '@/features/house/HouseGLView';
import { ExpoGlHouseRendererMeta } from '@/features/house/HouseRenderer';
import {
  useArchitectureStore,
  useHouseStudioStore,
  useToastStore,
} from '@/store';
import type { HouseViewMode } from '@/types/house';
import { getConnectedRooms } from '@/utils/houseGraph';
import { colors, radius, spacing, typography } from '@/theme';

const PAINT = ['#EAF5FF', '#F5F0E6', '#E8DED2', '#FFFFFF', '#D7E3CF', '#FDECEC'];

export default function HouseWalkthroughScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const hydrate = useArchitectureStore((s) => s.hydrate);
  const houses = useArchitectureStore((s) => s.houses);
  const status = useArchitectureStore((s) => s.status);
  const saveHouse = useArchitectureStore((s) => s.saveHouse);
  const loadHouse = useHouseStudioStore((s) => s.loadHouse);
  const house = useHouseStudioStore((s) => s.house);
  const setMode = useHouseStudioStore((s) => s.setMode);
  const setActiveFloor = useHouseStudioStore((s) => s.setActiveFloor);
  const setActiveRoom = useHouseStudioStore((s) => s.setActiveRoom);
  const toggleFloorVisible = useHouseStudioStore((s) => s.toggleFloorVisible);
  const orbit = useHouseStudioStore((s) => s.orbit);
  const walkMove = useHouseStudioStore((s) => s.walkMove);
  const look = useHouseStudioStore((s) => s.look);
  const goToConnectedRoom = useHouseStudioStore((s) => s.goToConnectedRoom);
  const setLighting = useHouseStudioStore((s) => s.setLighting);
  const paintActiveRoom = useHouseStudioStore((s) => s.paintActiveRoom);
  const snapshot = useHouseStudioStore((s) => s.snapshot);
  const showToast = useToastStore((s) => s.showToast);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  useEffect(() => {
    const found = houses.find((h) => h.id === id);
    if (found) loadHouse(found);
  }, [houses, id, loadHouse]);

  if (status === 'loading' || status === 'idle') {
    return <LoadingState fullScreen message="Loading 3D Property Viewer…" />;
  }

  if (!house) {
    return (
      <Screen>
        <EmptyState
          title="Property not found"
          actionLabel="Property & Project Studio"
          onAction={() => router.replace(routes.studioTab)}
        />
      </Screen>
    );
  }

  const floorId = house.camera.activeFloorId ?? house.floors[0]?.id ?? '';
  const activeRoom = house.rooms.find((r) => r.id === house.camera.activeRoomId);
  const links = house.camera.activeRoomId
    ? getConnectedRooms(house, house.camera.activeRoomId)
    : [];

  return (
    <Screen scroll>
      <MockModeBanner message="3D Property Viewer — placeholder box geometry, not realistic meshes or CAD." />
      <Text style={styles.title}>{house.title}</Text>
      <Text style={styles.meta}>
        Renderer: {ExpoGlHouseRendererMeta.id} · dollhouse{' '}
        {house.capabilities.dollhouse} · walkthrough {house.capabilities.walkthrough} · collision{' '}
        {house.capabilities.collision}
      </Text>

      <FilterChips
        options={[
          { label: 'Dollhouse', value: 'dollhouse' },
          { label: 'Plan overview', value: 'floorplan' },
          { label: 'Walk view', value: 'walkthrough' },
        ]}
        selected={[house.camera.mode]}
        onChange={(next) => setMode((next[0] as HouseViewMode) ?? 'dollhouse')}
      />

      {house.camera.mode === 'floorplan' ? (
        <FloorPlanView
          house={house}
          floorId={floorId}
          activeRoomId={house.camera.activeRoomId}
          onSelectRoom={setActiveRoom}
        />
      ) : (
        <HouseGLView house={house} height={300} />
      )}

      <Text style={styles.section}>Floors</Text>
      <FilterChips
        options={house.floors.map((f) => ({
          label: `${f.visible ? '' : '(hidden) '}${f.name}`,
          value: f.id,
        }))}
        selected={[floorId]}
        onChange={(next) => {
          const idSel = next[0];
          if (idSel) setActiveFloor(idSel);
        }}
      />
      <SecondaryButton
        label="Show / hide active floor"
        onPress={() => floorId && toggleFloorVisible(floorId)}
      />

      <Text style={styles.section}>Camera</Text>
      {house.camera.mode === 'dollhouse' ? (
        <View style={styles.row}>
          <SecondaryButton label="Orbit left" onPress={() => orbit(-15, 0)} />
          <SecondaryButton label="Orbit right" onPress={() => orbit(15, 0)} />
          <SecondaryButton label="Zoom in" onPress={() => orbit(0, 0, -2)} />
          <SecondaryButton label="Zoom out" onPress={() => orbit(0, 0, 2)} />
        </View>
      ) : house.camera.mode === 'walkthrough' ? (
        <View style={styles.row}>
          <SecondaryButton label="Forward" onPress={() => walkMove(0.4, 0)} />
          <SecondaryButton label="Back" onPress={() => walkMove(-0.4, 0)} />
          <SecondaryButton label="Left" onPress={() => walkMove(0, -0.35)} />
          <SecondaryButton label="Right" onPress={() => walkMove(0, 0.35)} />
          <SecondaryButton label="Look L" onPress={() => look(-12, 0)} />
          <SecondaryButton label="Look R" onPress={() => look(12, 0)} />
        </View>
      ) : (
        <Text style={styles.meta}>
          Plan overview — tap rooms to inspect. Precise CAD editing is planned for Web Studio.
        </Text>
      )}

      <Text style={styles.section}>Room · {activeRoom?.name ?? 'None'}</Text>
      <Text style={styles.meta}>Connected room navigation</Text>
      <View style={styles.links}>
        {links.map(({ room, connection }) => (
          <SecondaryButton
            key={connection.id}
            label={`${connection.label}`}
            onPress={() => {
              const result = goToConnectedRoom(room.id);
              showToast({
                title: result.ok ? 'Moved' : 'Blocked',
                message: result.message,
                tone: result.ok ? 'success' : 'warning',
              });
            }}
          />
        ))}
      </View>

      <Text style={styles.section}>Live customize (active room)</Text>
      <Text style={styles.meta}>Paint applies to the 3D scene boxes — not a static image swap.</Text>
      <View style={styles.paintRow}>
        {PAINT.map((c) => (
          <PrimaryButton
            key={c}
            label=" "
            onPress={() => {
              paintActiveRoom('wall', c);
              showToast({ title: 'Wall colour updated', tone: 'success' });
            }}
            style={{ flex: 1, backgroundColor: c === '#FFFFFF' ? colors.primaryLight : c }}
          />
        ))}
      </View>
      <View style={styles.row}>
        <SecondaryButton
          label="Day"
          onPress={() => setLighting({ mode: 'day', ambient: 0.9, artificial: false })}
        />
        <SecondaryButton
          label="Night"
          onPress={() => setLighting({ mode: 'night', ambient: 0.5, artificial: true })}
        />
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Mobile V1 scope</Text>
        <Text style={styles.meta}>
          Visualization only: dollhouse boxes, plan overview, room navigation, paint, day/night,
          save. Walk collision and exterior explore are simulated. Professional CAD, BIM, and
          advanced multi-floor editing belong in the future Web Studio.
        </Text>
      </View>

      <PrimaryButton
        label="Save property view"
        onPress={() => {
          const snap = snapshot();
          if (!snap) return;
          void saveHouse(snap).then(() =>
            showToast({ title: 'Property view saved locally', tone: 'success' }),
          );
        }}
      />
      <SecondaryButton
        label="Back to Property & Project Studio"
        onPress={() => router.push(routes.studioTab)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h2, marginTop: spacing.md },
  meta: { ...typography.caption, marginVertical: spacing.xs },
  section: { ...typography.h3, marginTop: spacing.xl, marginBottom: spacing.sm },
  row: { gap: spacing.sm },
  links: { gap: spacing.sm },
  paintRow: { flexDirection: 'row', gap: spacing.xs, marginVertical: spacing.sm },
  card: {
    marginTop: spacing.xl,
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.xs,
  },
  cardTitle: { ...typography.label },
});
