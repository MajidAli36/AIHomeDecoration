import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { EmptyState, LoadingState, ProgressIndicator, Screen, SecondaryButton } from '@/components';
import { isFeatureEnabled } from '@/config/features';
import { routes } from '@/constants/routes';
import { MockRoomScanningService } from '@/services/scanning/MockRoomScanningService';
import { useProjectStore, useSubscriptionStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { toMetres } from '@/utils/measurements';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function ScanCameraScreen() {
  const { projectId, roomId } = useLocalSearchParams<{ projectId: string; roomId: string }>();
  const getProject = useProjectStore((s) => s.getProject);
  const projectsStatus = useProjectStore((s) => s.status);
  const hydrate = useProjectStore((s) => s.hydrate);
  const updateRoom = useProjectStore((s) => s.updateRoom);
  const consumeCredits = useSubscriptionStore((s) => s.consume);
  const showToast = useToastStore((s) => s.showToast);
  const project = projectId ? getProject(projectId) : undefined;
  const room = project?.rooms.find((r) => r.id === roomId);
  const [message, setMessage] = useState('Preparing simulated scan…');
  const [progress, setProgress] = useState(0);
  const [unsupported, setUnsupported] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!isFeatureEnabled('roomScanAR')) return;
    if (!project || !room || started.current) return;
    started.current = true;

    void (async () => {
      const supported = await MockRoomScanningService.isSupported();
      setUnsupported(!supported);
      try {
        await consumeCredits('scan_simulate', `Simulated room scan (${room.name})`);
        const result = await MockRoomScanningService.startSimulatedScan({
          roomId: room.id,
          widthM: toMetres(room.width, room.unit),
          lengthM: toMetres(room.length, room.unit),
          heightM: toMetres(room.height, room.unit),
          onProgress: (p) => {
            setProgress(p.percent);
            setMessage(p.message);
          },
        });
        await updateRoom(project.id, room.id, {
          measurements: result.measurements,
          scanId: result.scanId,
        });
        router.replace(routes.scanResult(project.id, room.id));
      } catch (error) {
        showToast({
          title: 'Scan failed',
          message: getUserFacingErrorMessage(error),
          tone: 'error',
        });
        router.replace(routes.roomDetails(project.id, room.id));
      }
    })();
  }, [consumeCredits, project, room, showToast, updateRoom]);

  if (!isFeatureEnabled('roomScanAR')) {
    return <Redirect href={routes.tabs} />;
  }

  if (projectsStatus === 'idle' || projectsStatus === 'loading') {
    return <LoadingState fullScreen message="Loading room…" />;
  }

  if (!project || !room) {
    return (
      <Screen>
        <EmptyState
          title="Room not found"
          actionLabel="Back"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  return (
    <Screen contentStyle={styles.content}>
      <View style={styles.preview}>
        <Text style={styles.previewLabel}>Camera preview placeholder</Text>
        <Text style={styles.previewHint}>Simulated · not live AR</Text>
      </View>

      {unsupported ? (
        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>Native scanning unavailable</Text>
          <Text style={styles.noticeBody}>
            This device/session is using the mock scanner. ARKit/ARCore will require a future
            development build.
          </Text>
        </View>
      ) : null}

      <Text style={styles.message}>{message}</Text>
      <ProgressIndicator progress={progress} label="Scan progress" />
      <SecondaryButton
        label="Cancel and enter manually"
        onPress={() => router.replace(routes.measurements(project.id, room.id))}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  preview: {
    height: 280,
    borderRadius: radius.xl,
    backgroundColor: '#1B2735',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  previewLabel: {
    ...typography.h3,
    color: colors.white,
  },
  previewHint: {
    ...typography.caption,
    color: colors.accent,
  },
  notice: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.xs,
    borderWidth: 1,
    borderColor: colors.border,
  },
  noticeTitle: {
    ...typography.label,
    color: colors.primaryDark,
  },
  noticeBody: {
    ...typography.bodySmall,
  },
  message: {
    ...typography.body,
  },
});
