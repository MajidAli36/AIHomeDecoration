import { router } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen, SecondaryButton } from '@/components';
import { routes } from '@/constants/routes';
import { RoomGLView } from '@/features/editor/RoomGLView';
import { useEditorStore, useFurnitureStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function FurniturePlacementScreen() {
  const scene = useEditorStore((s) => s.scene);
  const addFurniture = useEditorStore((s) => s.addFurniture);
  const selectFurniture = useEditorStore((s) => s.selectFurniture);
  const rotateSelected = useEditorStore((s) => s.rotateSelected);
  const moveSelected = useEditorStore((s) => s.moveSelected);
  const removeSelected = useEditorStore((s) => s.removeSelected);
  const hydrate = useFurnitureStore((s) => s.hydrate);
  const items = useFurnitureStore((s) => s.items);
  const showToast = useToastStore((s) => s.showToast);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  if (!scene) {
    return (
      <Screen>
        <Text style={styles.empty}>Open the 3D Room Viewer from a room first.</Text>
      </Screen>
    );
  }

  const selected = scene.furniture.find((f) => f.id === scene.selectedFurnitureId);

  return (
    <Screen scroll>
      <RoomGLView scene={scene} height={220} />
      <Text style={styles.title}>Placement</Text>
      <Text style={styles.body}>
        Pieces are placed as plan footprints in the GL scene. Fit checks use room dimensions.
      </Text>

      <View style={styles.quick}>
        {items.slice(0, 4).map((item) => (
          <SecondaryButton
            key={item.id}
            label={`Add ${item.name}`}
            onPress={() => {
              const result = addFurniture(item);
              showToast({
                title: result.ok ? 'Placed' : 'Cannot place',
                message: result.message,
                tone: result.ok ? 'success' : 'warning',
              });
            }}
          />
        ))}
      </View>

      <SecondaryButton
        label="Browse full catalogue"
        onPress={() => router.push(routes.furnitureIndex)}
      />

      <Text style={styles.subtitle}>In room</Text>
      {scene.furniture.length === 0 ? (
        <Text style={styles.body}>No furniture placed yet.</Text>
      ) : (
        scene.furniture.map((item) => (
          <Pressable
            key={item.id}
            style={[styles.item, selected?.id === item.id && styles.itemSelected]}
            onPress={() => selectFurniture(item.id)}
          >
            <Text style={styles.itemTitle}>{item.name}</Text>
            <Text style={styles.body}>
              {item.widthCm}×{item.depthCm} cm · rot {item.rotationDeg}°
            </Text>
          </Pressable>
        ))
      )}

      {selected ? (
        <View style={styles.controls}>
          <PrimaryButton label="Rotate +15°" onPress={() => rotateSelected(15)} />
          <SecondaryButton
            label="Nudge left"
            onPress={() => {
              const result = moveSelected(selected.x - 0.2, selected.z);
              if (!result.ok) showToast({ title: 'Blocked', message: result.message, tone: 'warning' });
            }}
          />
          <SecondaryButton
            label="Nudge right"
            onPress={() => {
              const result = moveSelected(selected.x + 0.2, selected.z);
              if (!result.ok) showToast({ title: 'Blocked', message: result.message, tone: 'warning' });
            }}
          />
          <SecondaryButton
            label="Nudge forward"
            onPress={() => {
              const result = moveSelected(selected.x, selected.z + 0.2);
              if (!result.ok) showToast({ title: 'Blocked', message: result.message, tone: 'warning' });
            }}
          />
          <SecondaryButton
            label="Nudge back"
            onPress={() => {
              const result = moveSelected(selected.x, selected.z - 0.2);
              if (!result.ok) showToast({ title: 'Blocked', message: result.message, tone: 'warning' });
            }}
          />
          <PrimaryButton label="Remove selected" onPress={removeSelected} />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { ...typography.body },
  title: { ...typography.h3, marginTop: spacing.lg },
  subtitle: { ...typography.h3, marginTop: spacing.xl, marginBottom: spacing.sm },
  body: { ...typography.bodySmall, marginBottom: spacing.md },
  quick: { gap: spacing.sm, marginBottom: spacing.md },
  item: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  itemSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  itemTitle: { ...typography.label },
  controls: { gap: spacing.sm, marginTop: spacing.lg, paddingBottom: spacing['3xl'] },
});
