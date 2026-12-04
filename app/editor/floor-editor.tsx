import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen } from '@/components';
import { RoomGLView } from '@/features/editor/RoomGLView';
import { useEditorStore, useToastStore } from '@/store';
import { spacing, typography } from '@/theme';
const COLOURS = ['#D9E2EC', '#C2A278', '#E5E7EB', '#BFA894', '#D9D3C7', '#8C8C8C'];

export default function FloorEditorScreen() {
  const scene = useEditorStore((s) => s.scene);
  const setFloorColour = useEditorStore((s) => s.setFloorColour);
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
      <Text style={styles.title}>Floor finish colour</Text>
      <View style={styles.row}>
        {COLOURS.map((colour) => (
          <PrimaryButton
            key={colour}
            label={colour}
            onPress={() => {
              setFloorColour(colour);
              showToast({ title: 'Floor updated', tone: 'success' });
            }}
            style={{ backgroundColor: colour, marginBottom: spacing.sm }}
          />
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { ...typography.body },
  title: { ...typography.h3, marginVertical: spacing.lg },
  row: { gap: spacing.sm, paddingBottom: spacing['3xl'] },
});
