import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import {
  Badge,
  ConfirmationModal,
  EmptyState,
  LoadingState,
  PrimaryButton,
  RoomCard,
  Screen,
  SecondaryButton,
  SectionHeader,
} from '@/components';
import { features } from '@/config/features';
import { routes } from '@/constants/routes';
import { useProjectStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { roomDimensionsLabel } from '@/utils/measurements';

export default function ProjectDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const getProject = useProjectStore((s) => s.getProject);
  const projectsStatus = useProjectStore((s) => s.status);
  const hydrate = useProjectStore((s) => s.hydrate);
  const deleteProject = useProjectStore((s) => s.deleteProject);
  const showToast = useToastStore((s) => s.showToast);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  const project = useMemo(() => (id ? getProject(id) : undefined), [getProject, id]);

  if (projectsStatus === 'idle' || projectsStatus === 'loading') {
    return <LoadingState fullScreen message="Loading project…" />;
  }

  if (!project) {
    return (
      <Screen>
        <EmptyState
          title="Project not found"
          message="It may have been deleted."
          actionLabel="Back to projects"
          onAction={() => router.replace(routes.projectsTab)}
        />
      </Screen>
    );
  }

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await deleteProject(project.id);
      showToast({ title: 'Project deleted', tone: 'success' });
      router.replace(routes.projectsTab);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Screen scroll>
      {project.coverUri ? (
        <Image source={{ uri: project.coverUri }} style={styles.cover} contentFit="cover" />
      ) : (
        <View style={[styles.cover, styles.coverPlaceholder]} />
      )}

      <View style={styles.header}>
        <Text style={styles.title}>{project.title}</Text>
        <Badge label={project.status} tone="primary" />
      </View>
      <Text style={styles.meta}>
        {project.propertyType} · {project.location}
      </Text>
      <Text style={styles.description}>{project.description}</Text>

      <View style={styles.actions}>
        <SecondaryButton
          label="Edit project"
          onPress={() => router.push(routes.projectEdit(project.id))}
        />
        <PrimaryButton
          label="Add room"
          onPress={() => router.push(routes.roomCreate(project.id))}
        />
        {features.budgetTracker ? (
          <SecondaryButton
            label="Budget tracker"
            onPress={() => router.push(routes.budgetTracker(project.id))}
          />
        ) : null}
        <SecondaryButton label="Delete project" onPress={() => setConfirmDelete(true)} />
      </View>

      <SectionHeader title="Rooms" subtitle={`${project.rooms.length} total`} />
      {project.rooms.length === 0 ? (
        <EmptyState
          title="No rooms yet"
          message="Add a room to upload photos, scan, and generate designs."
          actionLabel="Add room"
          onAction={() => router.push(routes.roomCreate(project.id))}
        />
      ) : (
        <View style={styles.stack}>
          {project.rooms.map((room) => (
            <RoomCard
              key={room.id}
              room={{
                id: room.id,
                name: room.name,
                roomType: room.roomType,
                dimensionsLabel: roomDimensionsLabel(
                  room.width,
                  room.length,
                  room.height,
                  room.unit,
                ),
                photoUri: room.photos[0]?.uri,
              }}
              onPress={() => router.push(routes.roomDetails(project.id, room.id))}
            />
          ))}
        </View>
      )}

      <SectionHeader title="Gallery" />
      {project.photoUris.length === 0 && project.rooms.every((r) => r.photos.length === 0) ? (
        <EmptyState title="No photos yet" message="Room photos will appear here." />
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.gallery}>
          {[
            ...project.photoUris,
            ...project.rooms.flatMap((r) => r.photos.map((p) => p.uri)),
          ].map((uri) => (
            <Image key={uri} source={{ uri }} style={styles.galleryImage} contentFit="cover" />
          ))}
        </ScrollView>
      )}

      <ConfirmationModal
        visible={confirmDelete}
        title="Delete project?"
        message="This removes the project and its rooms from local storage."
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => void handleDelete()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  cover: {
    width: '100%',
    height: 180,
    borderRadius: radius.xl,
    marginBottom: spacing.lg,
    backgroundColor: colors.primaryLight,
  },
  coverPlaceholder: {
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    ...typography.h1,
    flex: 1,
  },
  meta: {
    ...typography.bodySmall,
    marginTop: spacing.xs,
  },
  description: {
    ...typography.body,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  actions: {
    gap: spacing.sm,
    marginBottom: spacing['2xl'],
  },
  stack: {
    gap: spacing.md,
    marginBottom: spacing['2xl'],
  },
  gallery: {
    gap: spacing.sm,
    paddingBottom: spacing['3xl'],
  },
  galleryImage: {
    width: 120,
    height: 120,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
});
