import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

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
import { useEditorStore, useProjectStore, useToastStore } from '@/store';
import { FIXTURE_CATEGORIES, useFixtureStore } from '@/store/fixtureStore';
import type { FixtureCatalogueItem } from '@/types/fixture';
import { colors, radius, spacing, typography } from '@/theme';
import { toMetres } from '@/utils/measurements';

export default function FixturesCatalogueScreen() {
  const { projectId, roomId } = useLocalSearchParams<{ projectId: string; roomId: string }>();
  const getProject = useProjectStore((s) => s.getProject);
  const projectsStatus = useProjectStore((s) => s.status);
  const hydrateProjects = useProjectStore((s) => s.hydrate);
  const hydrateFixtures = useFixtureStore((s) => s.hydrate);
  const getFiltered = useFixtureStore((s) => s.getFiltered);
  const scene = useEditorStore((s) => s.scene);
  const loadScene = useEditorStore((s) => s.loadScene);
  const addFixture = useEditorStore((s) => s.addFixture);
  const saveScene = useEditorStore((s) => s.saveScene);
  const showToast = useToastStore((s) => s.showToast);
  const [category, setCategory] = useState<string>('all');

  const project = projectId ? getProject(projectId) : undefined;
  const room = project?.rooms.find((r) => r.id === roomId);

  useFocusEffect(
    useCallback(() => {
      void hydrateProjects();
      void hydrateFixtures();
    }, [hydrateFixtures, hydrateProjects]),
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
  }, [loadScene, project, room]);

  const items = useMemo(
    () => getFiltered(category as 'all' | FixtureCatalogueItem['category']),
    [category, getFiltered],
  );

  if (!projectId || !roomId) {
    return (
      <Screen>
        <EmptyState title="Missing room" actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  if (projectsStatus === 'idle' || projectsStatus === 'loading') {
    return <LoadingState fullScreen message="Loading fixtures…" />;
  }

  if (!project || !room || !scene) {
    return (
      <Screen>
        <EmptyState
          title="Open from a room"
          message="Wall fixtures need a loaded room studio scene."
          actionLabel="Projects"
          onAction={() => router.replace(routes.projectsTab)}
        />
      </Screen>
    );
  }

  const place = (item: FixtureCatalogueItem) => {
    const result = addFixture(item, scene.activeWall);
    showToast({
      title: result.ok ? 'Placed on wall' : 'Could not place',
      message: result.message,
      tone: result.ok ? 'success' : 'warning',
    });
    if (result.ok) {
      void saveScene();
    }
  };

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <MockModeBanner compact message="Mock fixtures — not live product SKUs." />
        <Text style={styles.title}>Wall fixtures</Text>
        <Text style={styles.lead}>
          Switches, sockets, buttons, art and drawing marks for {scene.activeWall} wall.
        </Text>
        <FilterChips
          options={FIXTURE_CATEGORIES.map((c) => ({ label: c.label, value: c.id }))}
          selected={[category]}
          onChange={(next) => setCategory(next[0] ?? 'all')}
        />
      </View>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <Pressable style={styles.card} onPress={() => place(item)}>
            <View style={[styles.badge, { backgroundColor: item.colour }]}>
              <Text style={styles.badgeText}>{item.badge}</Text>
            </View>
            <View style={styles.body}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.meta}>
                {item.category} · {item.widthCm}×{item.heightCm} cm
              </Text>
              <Text style={styles.desc}>{item.description}</Text>
              <PrimaryButton label="Place on active wall" onPress={() => place(item)} />
            </View>
          </Pressable>
        )}
      />
      <View style={styles.footer}>
        <SecondaryButton
          label="Back to wall studio"
          onPress={() => router.push(routes.wallStudio(project.id, room.id))}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: { ...typography.h2 },
  lead: { ...typography.bodySmall },
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: 120 },
  card: {
    flexDirection: 'row',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  badge: {
    width: 52,
    height: 52,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeText: { ...typography.label, fontWeight: '700' },
  body: { flex: 1, gap: spacing.xs },
  name: { ...typography.h3 },
  meta: { ...typography.caption },
  desc: { ...typography.bodySmall, marginBottom: spacing.sm },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.lg,
    backgroundColor: colors.background,
  },
});
