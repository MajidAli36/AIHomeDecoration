import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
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
import { WallElevationView } from '@/features/editor/WallElevationView';
import { RoomGLView } from '@/features/editor/RoomGLView';
import { useEditorStore, useProjectStore, useToastStore } from '@/store';
import { useFixtureStore } from '@/store/fixtureStore';
import type { WallId } from '@/types/fixture';
import { WALL_IDS, WALL_LABELS } from '@/types/fixture';
import { colors, spacing, typography } from '@/theme';
import { toMetres } from '@/utils/measurements';

export default function WallStudioScreen() {
  const { projectId, roomId } = useLocalSearchParams<{ projectId: string; roomId: string }>();
  const getProject = useProjectStore((s) => s.getProject);
  const projectsStatus = useProjectStore((s) => s.status);
  const hydrateProjects = useProjectStore((s) => s.hydrate);
  const scene = useEditorStore((s) => s.scene);
  const loadScene = useEditorStore((s) => s.loadScene);
  const setActiveWall = useEditorStore((s) => s.setActiveWall);
  const addFixture = useEditorStore((s) => s.addFixture);
  const selectFixture = useEditorStore((s) => s.selectFixture);
  const moveFixture = useEditorStore((s) => s.moveFixture);
  const removeFixture = useEditorStore((s) => s.removeFixture);
  const setPaintZone = useEditorStore((s) => s.setPaintZone);
  const saveScene = useEditorStore((s) => s.saveScene);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const showToast = useToastStore((s) => s.showToast);
  const hydrateFixtures = useFixtureStore((s) => s.hydrate);
  const fixtureItems = useFixtureStore((s) => s.items);
  const getFixture = useFixtureStore((s) => s.getById);

  const [pendingFixtureId, setPendingFixtureId] = useState<string | null>(null);

  const project = projectId ? getProject(projectId) : undefined;
  const room = project?.rooms.find((r) => r.id === roomId);

  useFocusEffect(
    useCallback(() => {
      void hydrateProjects();
      void hydrateFixtures();
    }, [hydrateFixtures, hydrateProjects]),
  );

  useEffect(() => {
    if (!pendingFixtureId && fixtureItems[0]) {
      setPendingFixtureId(fixtureItems[0].id);
    }
  }, [fixtureItems, pendingFixtureId]);

  useEffect(() => {
    if (!project || !room) return;
    void loadScene({
      projectId: project.id,
      roomId: room.id,
      roomWidthM: toMetres(room.width, room.unit),
      roomLengthM: toMetres(room.length, room.unit),
      roomHeightM: toMetres(room.height, room.unit),
    });
  }, [loadScene, project, room]);

  if (!projectId || !roomId) {
    return (
      <Screen>
        <EmptyState
          title="Missing room"
          actionLabel="Projects"
          onAction={() => router.replace(routes.projectsTab)}
        />
      </Screen>
    );
  }

  if (projectsStatus === 'idle' || projectsStatus === 'loading') {
    return <LoadingState fullScreen message="Loading wall studio…" />;
  }

  if (!project || !room) {
    return (
      <Screen>
        <EmptyState
          title="Room not found"
          actionLabel="Projects"
          onAction={() => router.replace(routes.projectsTab)}
        />
      </Screen>
    );
  }

  if (!scene) {
    return <LoadingState fullScreen message="Preparing studio…" />;
  }

  const pending = pendingFixtureId ? getFixture(pendingFixtureId) ?? null : null;
  const wallFixtures = (scene.fixtures ?? []).filter((f) => f.wall === scene.activeWall);

  return (
    <Screen scroll>
      <MockModeBanner message="Simulated scan / mock placement — not live AR." />

      <Text style={styles.title}>Wall studio</Text>
      <Text style={styles.lead}>
        Place switches, sockets, buttons, paint zones, and drawing marks on each wall after your
        dimension report.
      </Text>

      <RoomGLView scene={scene} height={200} />

      <Text style={styles.section}>Active wall</Text>
      <FilterChips
        options={WALL_IDS.map((id) => ({ label: WALL_LABELS[id], value: id }))}
        selected={[scene.activeWall]}
        onChange={(next) => setActiveWall((next[0] as WallId | undefined) ?? 'north')}
      />

      <WallElevationView
        scene={scene}
        wall={scene.activeWall}
        selectedFixtureId={scene.selectedFixtureId}
        onSelectFixture={(id) => selectFixture(id)}
        onPlaceAt={(u, v) => {
          if (!pending) {
            showToast({
              title: 'Pick a fixture first',
              message: 'Choose a switch, socket, or mark below.',
              tone: 'info',
            });
            return;
          }
          const result = addFixture(pending, scene.activeWall);
          const created = useEditorStore.getState().scene?.selectedFixtureId;
          if (created) {
            moveFixture(created, u, v);
          }
          showToast({
            title: result.ok ? 'Placed' : 'Could not place',
            message: result.message,
            tone: result.ok ? 'success' : 'warning',
          });
        }}
      />

      <Text style={styles.section}>Quick place</Text>
      <FilterChips
        options={fixtureItems.slice(0, 8).map((f) => ({
          label: f.badge,
          value: f.id,
        }))}
        selected={pendingFixtureId ? [pendingFixtureId] : []}
        onChange={(next) => setPendingFixtureId(next[0] ?? null)}
      />
      <Text style={styles.meta}>
        Selected: {pending?.name ?? 'None'} — tap the wall elevation to place.
      </Text>

      <View style={styles.paintRow}>
        {['#EAF5FF', '#F5F0E6', '#E8DED2', '#FFFFFF', '#D7E3CF', '#FDECEC'].map((colour) => (
          <PrimaryButton
            key={colour}
            label=" "
            onPress={() => {
              setPaintZone({
                wall: scene.activeWall,
                colour,
                label: 'Wall paint sample',
              });
              showToast({ title: 'Paint zone updated (sample)', tone: 'success' });
            }}
            style={{ backgroundColor: colour === '#FFFFFF' ? colors.primaryLight : colour, flex: 1 }}
          />
        ))}
      </View>

      <Text style={styles.section}>
        On this wall ({wallFixtures.length})
      </Text>
      {wallFixtures.length === 0 ? (
        <Text style={styles.meta}>No fixtures yet.</Text>
      ) : (
        wallFixtures.map((f) => (
          <View key={f.id} style={styles.fixtureRow}>
            <Text style={styles.fixtureName}>
              {f.badge} · {f.name}
            </Text>
            <SecondaryButton
              label={scene.selectedFixtureId === f.id ? 'Selected' : 'Select'}
              onPress={() => selectFixture(f.id)}
              fullWidth={false}
            />
          </View>
        ))
      )}

      <View style={styles.actions}>
        <SecondaryButton label="Full fixture catalogue" onPress={() => router.push(routes.editorFixtures(project.id, room.id))} />
        <SecondaryButton label="Materials / paint catalogue" onPress={() => router.push(routes.editorTool('material-selector', project.id, room.id))} />
        <SecondaryButton label="Undo" onPress={undo} />
        <SecondaryButton label="Redo" onPress={redo} />
        <SecondaryButton
          label="Remove selected fixture"
          onPress={() => {
            removeFixture();
            showToast({ title: 'Fixture removed', tone: 'info' });
          }}
        />
        <PrimaryButton
          label="Save studio"
          onPress={() => {
            void saveScene().then(() =>
              showToast({ title: 'Wall studio saved locally', tone: 'success' }),
            );
          }}
        />
        <SecondaryButton
          label="Open 3D Room Viewer"
          onPress={() => router.push(routes.editor(project.id, room.id))}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h2, marginTop: spacing.md },
  lead: { ...typography.bodySmall, marginBottom: spacing.lg },
  section: { ...typography.h3, marginTop: spacing.xl, marginBottom: spacing.sm },
  meta: { ...typography.caption, marginTop: spacing.sm },
  paintRow: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.md },
  fixtureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  fixtureName: { ...typography.label, flex: 1 },
  actions: { gap: spacing.sm, marginTop: spacing.xl, marginBottom: spacing['3xl'] },
});
