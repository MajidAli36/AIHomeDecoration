import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  LoadingState,
  MockModeBanner,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { features } from '@/config/features';
import { routes } from '@/constants/routes';
import { estimateDevelopment } from '@/services/architecture/developmentEstimate';
import { useArchitectureStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function DevelopmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const hydrate = useArchitectureStore((s) => s.hydrate);
  const status = useArchitectureStore((s) => s.status);
  const developments = useArchitectureStore((s) => s.developments);
  const removeDevelopment = useArchitectureStore((s) => s.removeDevelopment);
  const showToast = useToastStore((s) => s.showToast);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  const development = developments.find((d) => d.id === id);
  const sampleEstimate = useMemo(
    () => (development ? estimateDevelopment(development) : null),
    [development],
  );

  if (status === 'idle' || status === 'loading') {
    return <LoadingState fullScreen message="Loading development…" />;
  }

  if (!development || !sampleEstimate) {
    return (
      <Screen>
        <EmptyState title="Not found" actionLabel="Studio" onAction={() => router.back()} />
      </Screen>
    );
  }

  const building = development.buildings[0];
  const site = development.sites[0];

  return (
    <Screen scroll>
      <MockModeBanner compact />
      <Text style={styles.title}>{development.title}</Text>
      <Text style={styles.meta}>
        {development.categoryId} · v{development.version} · {development.status}
      </Text>
      <Text style={styles.body}>{development.description}</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Hierarchy</Text>
        <Text style={styles.meta}>Site: {site?.name} · {site?.address}</Text>
        <Text style={styles.meta}>
          Plot {site?.plotWidthM}×{site?.plotDepthM} m
        </Text>
        <Text style={styles.meta}>
          Building: {building?.name} ({building?.buildingTypeName})
        </Text>
        <Text style={styles.meta}>Floors: {building?.floors.length}</Text>
        <Text style={styles.meta}>Zones: {building?.zones.length}</Text>
        <Text style={styles.meta}>Rooms / spaces: {building?.rooms.length}</Text>
      </View>

      <Text style={styles.section}>Spaces</Text>
      {building?.rooms.map((r) => (
        <View key={r.id} style={styles.roomRow}>
          <Text style={styles.roomName}>{r.name}</Text>
          <Text style={styles.meta}>
            {r.widthM}×{r.depthM}×{r.heightM} m
          </Text>
        </View>
      ))}

      {features.propertyViewer3D && building?.houseProjectId ? (
        <PrimaryButton
          label="Open 3D Property Viewer"
          onPress={() => router.push(routes.houseWalkthrough(building.houseProjectId!))}
        />
      ) : building?.houseProjectId && !features.propertyViewer3D ? (
        <Text style={styles.meta}>3D Property Viewer is hidden in this build (feature flag).</Text>
      ) : (
        <Text style={styles.meta}>
          No 3D property view attached for this category yet — try Residential, Hospitality, or
          Mixed-use templates for the demo viewer.
        </Text>
      )}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Sample development estimate</Text>
        <Text style={styles.meta}>
          Rooms {sampleEstimate.roomSubtotalPkr.toLocaleString()} PKR · Exterior{' '}
          {sampleEstimate.exteriorSamplePkr.toLocaleString()} PKR · Landscape{' '}
          {sampleEstimate.landscapeSamplePkr.toLocaleString()} PKR
        </Text>
        <Text style={styles.cardTitle}>
          Total sample: {sampleEstimate.totalSamplePkr.toLocaleString()} PKR
        </Text>
        <Text style={styles.meta}>{sampleEstimate.disclaimer}</Text>
      </View>

      <SecondaryButton
        label="AI Design Assistant"
        onPress={() => router.push(routes.studioAiConcepts(development.id))}
      />
      <SecondaryButton label="Room estimates" onPress={() => router.push(routes.estimatesIndex)} />
      <SecondaryButton label="Materials" onPress={() => router.push(routes.materialsIndex)} />
      <SecondaryButton label="Furniture" onPress={() => router.push(routes.furnitureIndex)} />
      <SecondaryButton
        label="Delete development"
        onPress={() => {
          void removeDevelopment(development.id).then(() => {
            showToast({ title: 'Deleted', tone: 'info' });
            router.replace(routes.studioTab);
          });
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h2 },
  body: { ...typography.body, marginTop: spacing.sm },
  meta: { ...typography.caption },
  section: { ...typography.h3, marginTop: spacing.xl, marginBottom: spacing.sm },
  card: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.xs,
  },
  cardTitle: { ...typography.h3 },
  roomRow: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  roomName: { ...typography.label },
});
