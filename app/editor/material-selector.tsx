import { useEffect } from 'react';
import { FlatList, StyleSheet, Text } from 'react-native';

import { MaterialCard, MockModeBanner, Screen } from '@/components';
import { RoomGLView } from '@/features/editor/RoomGLView';
import { useEditorStore, useMaterialStore, useToastStore } from '@/store';
import { spacing, typography } from '@/theme';

export default function MaterialSelectorScreen() {
  const scene = useEditorStore((s) => s.scene);
  const applyMaterial = useEditorStore((s) => s.applyMaterial);
  const hydrate = useMaterialStore((s) => s.hydrate);
  const items = useMaterialStore((s) => s.items);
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

  return (
    <Screen padded={false}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <>
            <MockModeBanner compact message="Sample finishes — applying paint creates a mock wall zone." />
            <RoomGLView scene={scene} height={200} />
            <Text style={styles.title}>Apply material / paint</Text>
            <Text style={styles.body}>
              Wall materials apply to the active wall ({scene.activeWall}) as a paint zone. Sample
              prices only.
            </Text>
          </>
        }
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <MaterialCard
            material={{
              id: item.id,
              name: item.name,
              category: item.category,
              unit: item.unit,
              priceLabel: `${item.currency} ${item.samplePrice.toLocaleString()}`,
              imageUri: item.imageUri,
              colour: item.colour,
            }}
            onPress={() => {
              applyMaterial(item);
              showToast({
                title: `Applied ${item.name}`,
                message:
                  item.surface === 'wall' || item.surface === 'accent'
                    ? `Paint zone set on ${scene.activeWall} wall (mock).`
                    : undefined,
                tone: 'success',
              });
            }}
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { ...typography.body, padding: spacing.lg },
  title: { ...typography.h3, marginTop: spacing.lg },
  body: { ...typography.bodySmall, marginBottom: spacing.md },
  list: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing['4xl'] },
});
