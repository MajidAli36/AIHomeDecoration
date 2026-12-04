import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  ConfirmationModal,
  EmptyState,
  LoadingState,
  PrimaryButton,
  RoomCostCard,
  Screen,
  SecondaryButton,
  SectionHeader,
} from '@/components';
import { Badge } from '@/components/common/Badge';
import { features, isFeaturePreview } from '@/config/features';
import { routes } from '@/constants/routes';
import { useEstimateStore, useProjectStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { previewRoomCost } from '@/utils/estimates';
import { getUserFacingErrorMessage } from '@/utils/errors';
import { formatArea, formatLinear, roomDimensionsLabel, toMetres } from '@/utils/measurements';

export default function RoomDetailsScreen() {
  const { id, projectId } = useLocalSearchParams<{ id: string; projectId: string }>();
  const getProject = useProjectStore((s) => s.getProject);
  const projectsStatus = useProjectStore((s) => s.status);
  const hydrate = useProjectStore((s) => s.hydrate);
  const deleteRoom = useProjectStore((s) => s.deleteRoom);
  const createEstimate = useEstimateStore((s) => s.createEstimate);
  const showToast = useToastStore((s) => s.showToast);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [estimatingFromPhoto, setEstimatingFromPhoto] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  const project = useMemo(
    () => (projectId ? getProject(projectId) : undefined),
    [getProject, projectId],
  );
  const room = project?.rooms.find((r) => r.id === id);

  if (projectsStatus === 'idle' || projectsStatus === 'loading') {
    return <LoadingState fullScreen message="Loading room…" />;
  }

  if (!project || !room) {
    return (
      <Screen>
        <EmptyState title="Room not found" actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  const widthM = toMetres(room.width, room.unit);
  const lengthM = toMetres(room.length, room.unit);
  const heightM = toMetres(room.height, room.unit);
  const openings = room.measurements?.openings ?? [];
  const doors = openings
    .filter((o) => o.type === 'door')
    .map((d) => ({ width: d.width, height: d.height }));
  const windows = openings
    .filter((o) => o.type === 'window')
    .map((w) => ({ width: w.width, height: w.height }));
  const doorOpenings = doors.length ? doors : [{ width: 0.9, height: 2.1 }];
  const windowOpenings = windows.length ? windows : [{ width: 1.2, height: 1.4 }];

  const costPreview = previewRoomCost({
    projectId: project.id,
    roomId: room.id,
    title: `${room.name} cost preview`,
    roomWidthM: widthM,
    roomLengthM: lengthM,
    roomHeightM: heightM,
    doorOpenings,
    windowOpenings,
  });

  const saveFromPhotoMock = async () => {
    setEstimatingFromPhoto(true);
    try {
      const estimate = await createEstimate({
        projectId: project.id,
        roomId: room.id,
        title: `${room.name} — from photo (mock)`,
        currency: 'PKR',
        roomWidthM: widthM,
        roomLengthM: lengthM,
        roomHeightM: heightM,
        doorOpenings,
        windowOpenings,
        wastagePercent: 10,
        curtainFullness: 2,
        wallPaintPricePerLitre: 1200,
        paintCoverageSqmPerLitre: 10,
        wallpaperPricePerRoll: 3500,
        wallpaperCoverageSqmPerRoll: 5,
        floorTilePricePerSqm: 2500,
        ceilingPricePerSqm: 1800,
        skirtingPricePerMeter: 450,
        curtainPricePerMeterWidth: 2000,
        laborHourlyRate: 1500,
        laborHours: 24,
        additionalCharges: 5000,
        includeStructure: true,
        includeInterior: true,
        includeExterior: true,
        fromImageMock: true,
        notes:
          'Simulated estimate from room photo dimensions. Does not analyse bricks/cement from the image.',
      });
      showToast({
        title: 'Mock photo estimate saved',
        message: 'Uses room sizes — not real image analysis.',
        tone: 'success',
      });
      router.push(routes.estimateDetails(estimate.id));
    } catch (error) {
      showToast({
        title: 'Estimate failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setEstimatingFromPhoto(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.title}>{room.name}</Text>
      <Text style={styles.meta}>
        {room.roomType} · {roomDimensionsLabel(room.width, room.length, room.height, room.unit)}
      </Text>
      {room.notes ? <Text style={styles.notes}>{room.notes}</Text> : null}

      <View style={styles.summary}>
        <Text style={styles.summaryTitle}>Quick sizes (metres)</Text>
        <Text style={styles.summaryLine}>Width {formatLinear(widthM, 'm')}</Text>
        <Text style={styles.summaryLine}>Length {formatLinear(lengthM, 'm')}</Text>
        <Text style={styles.summaryLine}>Height {formatLinear(heightM, 'm')}</Text>
        {room.measurements ? (
          <>
            <Text style={styles.summaryLine}>
              Floor {formatArea(room.measurements.floorArea, 'm2')}
            </Text>
            <Text style={styles.summaryLine}>
              Net walls {formatArea(room.measurements.wallArea, 'm2')} ·{' '}
              {room.measurements.verified ? 'Verified' : 'Estimated'}
            </Text>
          </>
        ) : null}
      </View>

      <View style={{ marginTop: spacing.xl }}>
        <RoomCostCard
          estimate={costPreview}
          onFullEstimate={() => router.push(routes.estimateCreate(project.id, room.id))}
          onFromPhoto={() => {
            if (!estimatingFromPhoto) void saveFromPhotoMock();
          }}
        />
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          label="Manage photos"
          onPress={() => router.push(routes.roomUpload(project.id, room.id))}
        />
        {features.roomScanAR ? (
          <SecondaryButton
            label="Scan room (simulated)"
            onPress={() => router.push(routes.scanIntro(project.id, room.id))}
          />
        ) : null}
        <SecondaryButton
          label="Measurements"
          onPress={() => router.push(routes.measurements(project.id, room.id))}
        />
        <PrimaryButton
          label="Generate AI design"
          onPress={() => router.push(routes.aiIntro(project.id, room.id))}
        />
        {features.roomViewer3D ? (
          <>
            <View style={styles.viewerRow}>
              <View style={{ flex: 1 }}>
                <SecondaryButton
                  label="Open 3D Room Viewer"
                  onPress={() => router.push(routes.editor(project.id, room.id))}
                />
              </View>
              {isFeaturePreview('roomViewer3D') ? (
                <Badge label="Preview" tone="warning" style={{ alignSelf: 'center' }} />
              ) : null}
            </View>
            <SecondaryButton
              label="Wall studio (switches / paint / drawings)"
              onPress={() => router.push(routes.wallStudio(project.id, room.id))}
            />
          </>
        ) : null}
        <SecondaryButton label="Delete room" onPress={() => setConfirmDelete(true)} />
      </View>

      <SectionHeader title="Photos" subtitle={`${room.photos.length} saved`} />
      {room.photos.length === 0 ? (
        <EmptyState
          title="No photos yet"
          message="Add gallery or camera photos to use in AI design."
          actionLabel="Add photos"
          onAction={() => router.push(routes.roomUpload(project.id, room.id))}
        />
      ) : (
        <View style={styles.photos}>
          {room.photos.map((photo) => (
            <Image key={photo.id} source={{ uri: photo.uri }} style={styles.photo} contentFit="cover" />
          ))}
        </View>
      )}

      <ConfirmationModal
        visible={confirmDelete}
        title="Delete room?"
        message="This removes the room and its local photos from the project."
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          void deleteRoom(project.id, room.id).then(() => {
            setConfirmDelete(false);
            showToast({ title: 'Room deleted', tone: 'success' });
            router.replace(routes.projectDetails(project.id));
          });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    ...typography.h1,
  },
  meta: {
    ...typography.bodySmall,
    marginTop: spacing.xs,
  },
  notes: {
    ...typography.body,
    marginTop: spacing.md,
  },
  summary: {
    marginTop: spacing.xl,
    marginBottom: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  summaryTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  summaryLine: {
    ...typography.bodySmall,
  },
  actions: {
    gap: spacing.sm,
    marginBottom: spacing['2xl'],
  },
  viewerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  photos: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    paddingBottom: spacing['3xl'],
  },
  photo: {
    width: '48%',
    aspectRatio: 1,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
});
