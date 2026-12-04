import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { EmptyState, PrimaryButton, Screen, SecondaryButton } from '@/components';
import { isFeatureEnabled } from '@/config/features';
import { routes } from '@/constants/routes';
import { useProjectStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function ScanIntroScreen() {
  const { projectId, roomId } = useLocalSearchParams<{ projectId: string; roomId: string }>();
  const project = useProjectStore((s) => (projectId ? s.getProject(projectId) : undefined));
  const room = project?.rooms.find((r) => r.id === roomId);

  if (!isFeatureEnabled('roomScanAR')) {
    return <Redirect href={routes.tabs} />;
  }

  if (!project || !room) {
    return (
      <Screen>
        <EmptyState title="Room not found" />
      </Screen>
    );
  }

  return (
    <Screen scroll contentStyle={styles.content}>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Simulated scanning</Text>
        <Text style={styles.bannerBody}>
          Accurate metric room measurement with ARCore/ARKit is not available in Expo Go.
          This flow uses mock scan data and should not be treated as real measurements.
        </Text>
      </View>

      <Text style={styles.title}>Scan {room.name}</Text>
      <Text style={styles.body}>
        This demo walkthrough simulates walls, floor, ceiling, doors, and windows. Results are
        generated locally and are not accurate architectural measurements.
      </Text>

      <View style={styles.actions}>
        <PrimaryButton
          label="Start simulated scan"
          onPress={() => router.push(routes.scanCamera(project.id, room.id))}
        />
        <SecondaryButton label="Enter measurements manually" onPress={() => router.push(routes.measurements(project.id, room.id))} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.lg,
  },
  banner: {
    backgroundColor: '#FFF6E8',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  bannerTitle: {
    ...typography.h3,
    color: colors.warning,
  },
  bannerBody: {
    ...typography.bodySmall,
  },
  title: {
    ...typography.h1,
  },
  body: {
    ...typography.body,
    color: colors.textSecondary,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
});
