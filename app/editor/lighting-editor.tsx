import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen } from '@/components';
import { RoomGLView } from '@/features/editor/RoomGLView';
import { useEditorStore, useToastStore } from '@/store';
import { spacing, typography } from '@/theme';

const OPTIONS = ['ambient', 'cove', 'recessed', 'pendant'] as const;

export default function LightingEditorScreen() {
  const scene = useEditorStore((s) => s.scene);
  const setLighting = useEditorStore((s) => s.setLighting);
  const showToast = useToastStore((s) => s.showToast);

  if (!scene) {
    return (
      <Screen>
        <Text style={styles.empty}>Open the 3D Room Viewer from a room first.</Text>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <RoomGLView scene={scene} height={220} />
      <Text style={styles.title}>Lighting mode</Text>
      <Text style={styles.body}>
        Lighting currently adjusts the GL camera height/feel. Cove, recessed, and pendant are
        foundation modes for future fixture meshes.
      </Text>
      <View style={styles.row}>
        {OPTIONS.map((option) => (
          <PrimaryButton
            key={option}
            label={`${option}${scene.surfaces.lighting === option ? ' ✓' : ''}`}
            onPress={() => {
              setLighting(option);
              showToast({ title: `Lighting: ${option}`, tone: 'success' });
            }}
            style={{ marginBottom: spacing.sm }}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { ...typography.body },
  title: { ...typography.h3, marginTop: spacing.lg },
  body: { ...typography.bodySmall, marginVertical: spacing.md },
  row: { gap: spacing.sm, paddingBottom: spacing['3xl'] },
});
