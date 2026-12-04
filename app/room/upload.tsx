import { Image } from 'expo-image';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  ProgressIndicator,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { mediaService } from '@/services/camera/mediaService';
import { useProjectStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { createId } from '@/utils/id';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function RoomUploadScreen() {
  const { projectId, roomId } = useLocalSearchParams<{ projectId: string; roomId: string }>();
  const getProject = useProjectStore((s) => s.getProject);
  const updateRoom = useProjectStore((s) => s.updateRoom);
  const showToast = useToastStore((s) => s.showToast);
  const [progress, setProgress] = useState(0);
  const [busy, setBusy] = useState(false);

  const project = useMemo(
    () => (projectId ? getProject(projectId) : undefined),
    [getProject, projectId],
  );
  const room = project?.rooms.find((r) => r.id === roomId);

  if (!project || !room) {
    return (
      <Screen>
        <EmptyState title="Room not found" />
      </Screen>
    );
  }

  const simulateUpload = async () => {
    setProgress(0);
    for (const step of [0.25, 0.55, 0.85, 1]) {
      setProgress(step);
      await new Promise((r) => setTimeout(r, 180));
    }
  };

  const persistPhotos = async (
    additions: Array<{ uri: string; source: 'gallery' | 'camera' }>,
  ) => {
    if (!additions.length) return;
    setBusy(true);
    try {
      await simulateUpload();
      const photos = [
        ...room.photos,
        ...additions.map((item) => ({
          id: createId('photo'),
          uri: item.uri,
          createdAt: new Date().toISOString(),
          source: item.source,
        })),
      ];
      await updateRoom(project.id, room.id, { photos });
      showToast({ title: 'Photos saved locally', tone: 'success' });
    } catch (error) {
      showToast({
        title: 'Photo update failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setBusy(false);
      setProgress(0);
    }
  };

  const removePhoto = async (photoId: string) => {
    setBusy(true);
    try {
      await updateRoom(project.id, room.id, {
        photos: room.photos.filter((p) => p.id !== photoId),
      });
      showToast({ title: 'Photo removed', tone: 'info' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.lead}>
        Photos are stored as local references only. Future Cloudflare R2 uploads will go through
        the backend — no cloud credentials live in this app.
      </Text>

      <View style={styles.actions}>
        <PrimaryButton
          label="Choose from gallery"
          loading={busy}
          onPress={() => {
            void mediaService.pickFromGallery(true).then((assets) =>
              persistPhotos(assets.map((a) => ({ uri: a.uri, source: 'gallery' as const }))),
            );
          }}
        />
        <SecondaryButton
          label="Capture with camera"
          disabled={busy}
          onPress={() => {
            void mediaService.captureWithCamera().then((asset) => {
              if (asset) {
                void persistPhotos([{ uri: asset.uri, source: 'camera' }]);
              }
            });
          }}
        />
      </View>

      {busy ? <ProgressIndicator progress={progress} label="Saving locally…" /> : null}

      {room.photos.length === 0 ? (
        <EmptyState title="No photos" message="Add at least one photo for AI design." />
      ) : (
        <View style={styles.grid}>
          {room.photos.map((photo) => (
            <View key={photo.id} style={styles.card}>
              <Image source={{ uri: photo.uri }} style={styles.image} contentFit="cover" />
              <Text style={styles.source}>{photo.source}</Text>
              <SecondaryButton
                label="Remove"
                onPress={() => void removePhoto(photo.id)}
                disabled={busy}
              />
            </View>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: {
    ...typography.bodySmall,
    marginBottom: spacing.xl,
  },
  actions: {
    gap: spacing.sm,
    marginBottom: spacing.xl,
  },
  grid: {
    gap: spacing.md,
    paddingBottom: spacing['3xl'],
  },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    paddingBottom: spacing.md,
    gap: spacing.sm,
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: colors.primaryLight,
  },
  source: {
    ...typography.caption,
    paddingHorizontal: spacing.md,
  },
});
