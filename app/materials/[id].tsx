import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, EmptyState, PrimaryButton, Screen, SecondaryButton } from '@/components';
import { features, isFeaturePreview } from '@/config/features';
import { routes } from '@/constants/routes';
import {
  useEditorStore,
  useMaterialStore,
  useProjectStore,
  useToastStore,
} from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { formatPrice } from '@/utils/format';

export default function MaterialDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const item = useMaterialStore((s) => (id ? s.getById(id) : undefined));
  const toggleFavourite = useMaterialStore((s) => s.toggleFavourite);
  const selectMaterial = useMaterialStore((s) => s.selectMaterial);
  const applyMaterial = useEditorStore((s) => s.applyMaterial);
  const scene = useEditorStore((s) => s.scene);
  const projects = useProjectStore((s) => s.projects);
  const showToast = useToastStore((s) => s.showToast);

  if (!item) {
    return (
      <Screen>
        <EmptyState title="Material not found" actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Image source={{ uri: item.imageUri }} style={styles.image} contentFit="cover" />
      <View style={[styles.swatch, { backgroundColor: item.colour }]} />
      <Text style={styles.title}>{item.name}</Text>
      <Badge label={item.category} tone="primary" />
      <Text style={styles.price}>{formatPrice(item.samplePrice, item.currency, item.unit)}</Text>
      <Text style={styles.body}>Sample price</Text>
      <Text style={styles.body}>{item.description}</Text>
      <Text style={styles.body}>Supplier ref: {item.supplierRef}</Text>
      {item.textureRef ? <Text style={styles.body}>Texture: {item.textureRef}</Text> : null}
      <Text style={styles.body}>Surface target: {item.surface}</Text>

      <View style={styles.actions}>
        <PrimaryButton
          label={item.isFavourite ? 'Remove favourite' : 'Save favourite'}
          onPress={() => void toggleFavourite(item.id)}
        />
        {features.roomViewer3D ? (
          <SecondaryButton
            label={
              isFeaturePreview('roomViewer3D')
                ? 'Select / apply in room viewer (Preview)'
                : 'Select / apply in room viewer'
            }
            onPress={() => {
              selectMaterial(item.id);
              if (scene) {
                applyMaterial(item);
                showToast({ title: `Applied ${item.name}`, tone: 'success' });
                return;
              }
              const room = projects[0]?.rooms[0];
              if (room) {
                showToast({
                  title: 'Material selected',
                  message: 'Opening 3D Room Viewer — apply it from the Materials tool.',
                  tone: 'info',
                });
                router.push(routes.editor(projects[0]!.id, room.id));
                return;
              }
              showToast({
                title: 'No room available',
                message: 'Create a project room first, then apply this material.',
                tone: 'warning',
              });
              router.push(routes.projectsTab);
            }}
          />
        ) : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  image: {
    width: '100%',
    height: 200,
    borderRadius: radius.xl,
    marginBottom: spacing.md,
    backgroundColor: colors.primaryLight,
  },
  swatch: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  title: { ...typography.h1 },
  price: { ...typography.h3, color: colors.primaryDark, marginVertical: spacing.sm },
  body: { ...typography.bodySmall, marginTop: spacing.xs },
  actions: { gap: spacing.sm, marginTop: spacing.xl, marginBottom: spacing['3xl'] },
});
