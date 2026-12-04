import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  Badge,
  BottomSheet,
  EmptyState,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { features, isFeaturePreview } from '@/config/features';
import { routes } from '@/constants/routes';
import {
  useCatalogueExtrasStore,
  useEditorStore,
  useFurnitureStore,
  useProjectStore,
  useToastStore,
} from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { formatDimensionsCm, formatPrice } from '@/utils/format';
import { checkFurnitureFit } from '@/utils/furnitureFit';
import { toMetres } from '@/utils/measurements';

export default function FurnitureDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useFurnitureStore((s) => (id ? s.getById(id) : undefined));
  const toggleFavourite = useFurnitureStore((s) => s.toggleFavourite);
  const projects = useProjectStore((s) => s.projects);
  const hydrateProjects = useProjectStore((s) => s.hydrate);
  const addFurniture = useEditorStore((s) => s.addFurniture);
  const scene = useEditorStore((s) => s.scene);
  const markViewed = useCatalogueExtrasStore((s) => s.markViewed);
  const compareIds = useCatalogueExtrasStore((s) => s.compareIds);
  const toggleCompare = useCatalogueExtrasStore((s) => s.toggleCompare);
  const hydrateExtras = useCatalogueExtrasStore((s) => s.hydrate);
  const showToast = useToastStore((s) => s.showToast);
  const [roomKey, setRoomKey] = useState<string | null>(null);
  const [roomSheet, setRoomSheet] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void hydrateProjects();
      void hydrateExtras();
      if (id) void markViewed(id);
    }, [hydrateExtras, hydrateProjects, id, markViewed]),
  );

  const rooms = useMemo(
    () =>
      projects.flatMap((p) =>
        p.rooms.map((r) => ({
          key: `${p.id}:${r.id}`,
          label: `${p.title} · ${r.name}`,
          projectId: p.id,
          room: r,
        })),
      ),
    [projects],
  );

  const selected = rooms.find((r) => r.key === roomKey) ?? rooms[0];

  const fit = selected
    ? checkFurnitureFit(
        {
          widthM: toMetres(selected.room.width, selected.room.unit),
          lengthM: toMetres(selected.room.length, selected.room.unit),
        },
        { widthCm: item?.widthCm ?? 0, depthCm: item?.depthCm ?? 0 },
      )
    : null;

  if (!item) {
    return (
      <Screen>
        <EmptyState title="Furniture not found" actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  const askWhatsApp = () => {
    showToast({
      title: 'Vendor contact soon',
      message: 'Live vendor WhatsApp links will appear when the vendors API is connected.',
      tone: 'info',
    });
  };

  return (
    <Screen scroll>
      {item.imageUri ? (
        <Image source={{ uri: item.imageUri }} style={styles.image} contentFit="cover" />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.meta}>No image</Text>
        </View>
      )}
      <Text style={styles.title}>{item.name}</Text>
      <Badge label={item.category} tone="primary" />
      <Text style={styles.meta}>
        {formatDimensionsCm(item.widthCm, item.heightCm, item.depthCm)}
      </Text>
      <Text style={styles.price}>{formatPrice(item.samplePrice, item.currency)}</Text>
      <Text style={styles.meta}>Sample price</Text>
      <Text style={styles.body}>
        Material: {item.material} · Colour: {item.colour}
      </Text>
      {item.cityId ? <Text style={styles.body}>City: {item.cityId}</Text> : null}

      <SecondaryButton
        label={selected ? `Fits my room? · ${selected.label}` : 'Choose a room'}
        onPress={() => setRoomSheet(true)}
        style={{ marginTop: spacing.lg }}
      />

      {fit ? (
        <View
          style={[
            styles.fit,
            fit.status === 'fits'
              ? styles.fitOk
              : fit.status === 'tight'
                ? styles.fitTight
                : styles.fitBad,
          ]}
        >
          <Text style={styles.fitTitle}>
            {fit.status === 'fits'
              ? 'Fits this room'
              : fit.status === 'tight'
                ? 'Tight fit'
                : 'Does not fit'}
          </Text>
          <Text style={styles.body}>{fit.message}</Text>
          <Text style={styles.body}>
            Needs {fit.requiredWidthM.toFixed(2)} × {fit.requiredDepthM.toFixed(2)} m in a{' '}
            {fit.roomWidthM.toFixed(2)} × {fit.roomLengthM.toFixed(2)} m room.
          </Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        <PrimaryButton
          label={item.isFavourite ? 'Remove wishlist' : 'Add to wishlist'}
          onPress={() => void toggleFavourite(item.id)}
        />
        <SecondaryButton
          label={compareIds.includes(item.id) ? 'Remove from compare' : 'Add to compare'}
          onPress={() => void toggleCompare(item.id)}
        />
        <SecondaryButton label="Ask on WhatsApp" onPress={askWhatsApp} />
        <SecondaryButton
          label="Open compare"
          onPress={() => router.push(routes.furnitureCompare)}
        />
        {features.roomViewer3D ? (
          <SecondaryButton
            label={
              isFeaturePreview('roomViewer3D')
                ? 'Add to room viewer (Preview)'
                : 'Add to room viewer'
            }
            onPress={() => {
              if (!scene) {
                if (selected) {
                  router.push(routes.editor(selected.projectId, selected.room.id));
                  return;
                }
                showToast({
                  title: 'No room available',
                  message: 'Create a project room first.',
                  tone: 'warning',
                });
                return;
              }
              const result = addFurniture(item);
              showToast({
                title: result.ok ? 'Added' : 'Cannot add',
                message: result.message,
                tone: result.ok ? 'success' : 'warning',
              });
            }}
          />
        ) : null}
      </View>

      <BottomSheet visible={roomSheet} title="Choose room" onClose={() => setRoomSheet(false)}>
        {rooms.map((entry) => (
          <PrimaryButton
            key={entry.key}
            label={entry.label}
            onPress={() => {
              setRoomKey(entry.key);
              setRoomSheet(false);
            }}
            style={{ marginBottom: spacing.sm }}
          />
        ))}
      </BottomSheet>
    </Screen>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 220,
    borderRadius: radius.xl,
    marginBottom: spacing.lg,
    backgroundColor: colors.primaryLight,
  },
  placeholder: { alignItems: 'center', justifyContent: 'center' },
  title: { ...typography.h1 },
  meta: { ...typography.bodySmall, marginTop: spacing.sm },
  price: { ...typography.h3, color: colors.primaryDark, marginVertical: spacing.sm },
  body: { ...typography.bodySmall, marginTop: spacing.xs },
  fit: {
    marginTop: spacing.xl,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  fitOk: { backgroundColor: colors.successSurface },
  fitTight: { backgroundColor: colors.warningSurface },
  fitBad: { backgroundColor: colors.errorSurface },
  fitTitle: { ...typography.label },
  actions: { gap: spacing.sm, marginTop: spacing.xl, marginBottom: spacing['3xl'] },
});
