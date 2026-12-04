import { LinearGradient } from 'expo-linear-gradient';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EmptyState, LoadingState } from '@/components';
import { routes } from '@/constants/routes';
import type { EditorCameraMode } from '@/features/editor/camera';
import { EditorTopBar } from '@/features/editor/EditorTopBar';
import { EditorViewControls } from '@/features/editor/EditorViewControls';
import { RoomGLView } from '@/features/editor/RoomGLView';
import { useEditorStore, useProjectStore, useToastStore } from '@/store';
import { useTheme } from '@/theme';
import { toMetres } from '@/utils/measurements';

/**
 * Step 1 — Immersive layout + auto-fit camera.
 * Tool dock / sheet land in the next step.
 */
export default function EditorIndexScreen() {
  const { colors, typography, spacing, radius, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const { projectId, roomId } = useLocalSearchParams<{ projectId: string; roomId: string }>();
  const getProject = useProjectStore((s) => s.getProject);
  const projectsStatus = useProjectStore((s) => s.status);
  const hydrateProjects = useProjectStore((s) => s.hydrate);
  const scene = useEditorStore((s) => s.scene);
  const past = useEditorStore((s) => s.past);
  const future = useEditorStore((s) => s.future);
  const loadScene = useEditorStore((s) => s.loadScene);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const showToast = useToastStore((s) => s.showToast);

  const [cameraMode, setCameraMode] = useState<EditorCameraMode>('perspective');
  const [cameraResetKey, setCameraResetKey] = useState(0);
  const [devNoteVisible, setDevNoteVisible] = useState(__DEV__);

  const project = projectId ? getProject(projectId) : undefined;
  const room = project?.rooms.find((r) => r.id === roomId);
  const rooms = useMemo(
    () => (project?.rooms ?? []).map((r) => ({ id: r.id, name: r.name })),
    [project?.rooms],
  );

  useFocusEffect(
    useCallback(() => {
      void hydrateProjects();
    }, [hydrateProjects]),
  );

  useEffect(() => {
    if (!project || !room) return;
    void loadScene({
      projectId: project.id,
      roomId: room.id,
      roomWidthM: toMetres(room.width, room.unit),
      roomLengthM: toMetres(room.length, room.unit),
      roomHeightM: toMetres(room.height, room.unit),
    });
    setCameraMode('perspective');
    setCameraResetKey((k) => k + 1);
  }, [loadScene, project, room]);

  if (!projectId || !roomId) {
    return (
      <View style={[styles.fill, { backgroundColor: colors.background }]}>
        <EmptyState
          title="Missing room"
          message="Open the 3D Room Viewer from a room screen."
          actionLabel="Go to projects"
          onAction={() => router.replace(routes.projectsTab)}
          fullScreen
        />
      </View>
    );
  }

  if (projectsStatus === 'idle' || projectsStatus === 'loading') {
    return <LoadingState fullScreen message="Loading room…" />;
  }

  if (!project || !room) {
    return (
      <View style={[styles.fill, { backgroundColor: colors.background }]}>
        <EmptyState
          title="Room not found"
          message="This project or room is missing from local storage."
          actionLabel="Back to projects"
          onAction={() => router.replace(routes.projectsTab)}
          fullScreen
        />
      </View>
    );
  }

  if (!scene) {
    return <LoadingState fullScreen message="Preparing 3D scene…" />;
  }

  const gradientColors = isDark
    ? (['#0E0E10', '#1A1A1D', '#232327'] as const)
    : (['#F7F7F5', '#F0EFEC', '#E8E6E1'] as const);

  return (
    <View style={styles.fill}>
      <LinearGradient colors={[...gradientColors]} style={StyleSheet.absoluteFill} />

      <RoomGLView
        scene={scene}
        height="100%"
        cameraMode={cameraMode}
        cameraResetKey={cameraResetKey}
        backgroundHex={isDark ? '#1A1A1D' : '#F0EFEC'}
      />

      <EditorTopBar
        roomName={room.name}
        rooms={rooms}
        canUndo={past.length > 0}
        canRedo={future.length > 0}
        onUndo={undo}
        onRedo={redo}
        onSelectRoom={(nextRoomId) => {
          if (nextRoomId === room.id) return;
          router.replace(routes.editor(project.id, nextRoomId));
        }}
        onShare={() =>
          showToast({ title: 'Share', message: 'Coming soon — mock only.', tone: 'info' })
        }
        onExport={() =>
          showToast({ title: 'Export image', message: 'Coming soon — mock only.', tone: 'info' })
        }
        onSettings={() => router.push(routes.settingsIndex)}
        onResetRoom={() => {
          void loadScene({
            projectId: project.id,
            roomId: room.id,
            roomWidthM: toMetres(room.width, room.unit),
            roomLengthM: toMetres(room.length, room.unit),
            roomHeightM: toMetres(room.height, room.unit),
          });
          setCameraMode('perspective');
          setCameraResetKey((k) => k + 1);
          showToast({ title: 'Room reset', message: 'Viewer reloaded from room dimensions.', tone: 'success' });
        }}
      />

      <EditorViewControls
        cameraMode={cameraMode}
        onToggle2d3d={() =>
          setCameraMode((m) => (m === 'top' ? 'perspective' : 'top'))
        }
        onTopView={() => setCameraMode('top')}
        onResetCamera={() => {
          setCameraMode('perspective');
          setCameraResetKey((k) => k + 1);
        }}
      />

      {/* Temporary access until Step 2 tool dock — keeps catalogues reachable */}
      <View
        style={[
          styles.tempDock,
          {
            paddingBottom: Math.max(insets.bottom, 12),
            backgroundColor: colors.tabBar,
            borderColor: colors.border,
          },
        ]}
        pointerEvents="box-none"
      >
        <Text style={[typography.caption, { color: colors.textTertiary, marginBottom: 6 }]}>
          Tools (dock arrives next)
        </Text>
        <View style={styles.tempRow}>
          {[
            { label: 'Furniture', href: routes.furnitureIndex },
            { label: 'Walls', href: routes.wallStudio(project.id, room.id) },
            { label: 'Materials', href: routes.materialsIndex },
            { label: 'Estimate', href: routes.estimateCreate(project.id, room.id) },
          ].map((item) => (
            <Pressable
              key={item.label}
              accessibilityLabel={item.label}
              onPress={() => router.push(item.href)}
              style={[
                styles.tempChip,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.pill,
                  paddingHorizontal: spacing.md,
                  minHeight: 44,
                },
              ]}
            >
              <Text style={[typography.footnote, { color: colors.textPrimary, fontWeight: '600' }]}>
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {__DEV__ && devNoteVisible ? (
        <View
          style={[
            styles.devNote,
            {
              bottom: Math.max(insets.bottom, 12) + 72,
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.md,
            },
          ]}
        >
          <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>
            Dev: expo-gl boxes · not GLB meshes
          </Text>
          <Pressable
            accessibilityLabel="Dismiss developer note"
            onPress={() => setDevNoteVisible(false)}
            hitSlop={8}
            style={{ minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={[typography.footnote, { color: colors.accent, fontWeight: '600' }]}>
              Dismiss
            </Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  tempDock: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 10,
    paddingHorizontal: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tempRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  tempChip: {
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  devNote: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
  },
});
