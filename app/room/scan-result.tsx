import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { EmptyState, MockModeBanner, PrimaryButton, Screen, SecondaryButton } from '@/components';
import { isFeatureEnabled } from '@/config/features';
import { routes } from '@/constants/routes';
import { useProjectStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { formatArea, formatLinear } from '@/utils/measurements';

export default function ScanResultScreen() {
  const { projectId, roomId } = useLocalSearchParams<{ projectId: string; roomId: string }>();
  const project = useProjectStore((s) => (projectId ? s.getProject(projectId) : undefined));
  const room = project?.rooms.find((r) => r.id === roomId);
  const measurements = room?.measurements;

  if (!isFeatureEnabled('roomScanAR')) {
    return <Redirect href={routes.tabs} />;
  }

  if (!project || !room || !measurements) {
    return (
      <Screen>
        <EmptyState title="No scan result" actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  const walls = measurements.walls ?? [];
  const lengthM = measurements.wallLength ?? measurements.wallWidth;

  return (
    <Screen scroll>
      <MockModeBanner message="Simulated scan — not live AR. Dimensions are mock estimates." />

      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Dimension report</Text>
        <Text style={styles.bannerBody}>
          Wall-by-wall lengths, openings, floor and ceiling areas from the simulated scan. Verify
          before renovation planning.
        </Text>
      </View>

      <Text style={styles.title}>{room.name}</Text>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Room envelope</Text>
        <Text style={styles.line}>
          Width {formatLinear(measurements.wallWidth, 'm')} · Length {formatLinear(lengthM, 'm')} ·
          Height {formatLinear(measurements.wallHeight, 'm')}
        </Text>
        <Text style={styles.line}>Floor {formatArea(measurements.floorArea, 'm2')}</Text>
        <Text style={styles.line}>Ceiling {formatArea(measurements.ceilingArea, 'm2')}</Text>
        <Text style={styles.line}>Net walls {formatArea(measurements.wallArea, 'm2')}</Text>
      </View>

      <Text style={styles.section}>Walls</Text>
      {walls.length === 0 ? (
        <Text style={styles.meta}>No per-wall breakdown on this scan.</Text>
      ) : (
        walls.map((wall) => (
          <View key={wall.id} style={styles.card}>
            <Text style={styles.cardTitle}>{wall.label}</Text>
            <Text style={styles.line}>
              Length {formatLinear(wall.lengthM, 'm')} · Height {formatLinear(wall.heightM, 'm')}
            </Text>
            <Text style={styles.line}>
              Gross {formatArea(wall.grossAreaM2, 'm2')} · Net {formatArea(wall.netAreaM2, 'm2')}
            </Text>
            <Text style={styles.meta}>
              {wall.openingCount} opening{wall.openingCount === 1 ? '' : 's'} · confidence{' '}
              {Math.round(wall.confidence * 100)}%
            </Text>
          </View>
        ))
      )}

      <Text style={styles.section}>Openings</Text>
      <View style={styles.card}>
        {measurements.openings.map((opening) => (
          <Text key={opening.id} style={styles.line}>
            {opening.type === 'door' ? 'Door' : 'Window'}
            {opening.wallId ? ` · ${opening.wallId}` : ''} · {formatLinear(opening.width, 'm')} ×{' '}
            {formatLinear(opening.height, 'm')}
          </Text>
        ))}
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          label="Open wall studio"
          onPress={() => router.push(routes.wallStudio(project.id, room.id))}
        />
        <SecondaryButton
          label="Review / edit measurements"
          onPress={() => router.replace(routes.measurements(project.id, room.id))}
        />
        <SecondaryButton
          label="Back to room"
          onPress={() => router.replace(routes.roomDetails(project.id, room.id))}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#FFF6E8',
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.sm,
    marginTop: spacing.md,
    marginBottom: spacing.xl,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bannerTitle: {
    ...typography.h3,
    color: colors.warning,
  },
  bannerBody: {
    ...typography.bodySmall,
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.md,
  },
  section: {
    ...typography.h3,
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  meta: {
    ...typography.caption,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
    marginBottom: spacing.md,
  },
  cardTitle: {
    ...typography.h3,
    marginBottom: spacing.xs,
  },
  line: {
    ...typography.bodySmall,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.xl,
    marginBottom: spacing['3xl'],
  },
});
