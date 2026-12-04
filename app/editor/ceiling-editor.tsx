import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, Screen } from '@/components';
import { RoomGLView } from '@/features/editor/RoomGLView';
import { useEditorStore, useToastStore } from '@/store';
import { spacing, typography } from '@/theme';

const COLOURS = ['#FFFFFF', '#F8FAFC', '#EEF2FF', '#F5F5F4'];

export default function CeilingEditorScreen() {
  const scene = useEditorStore((s) => s.scene);
  const setCeilingColour = useEditorStore((s) => s.setCeilingColour);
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
      <Text style={styles.title}>Ceiling colour</Text>
      <View style={styles.row}>
        {COLOURS.map((colour) => (
          <PrimaryButton
            key={colour}
            label={colour}
            onPress={() => {
              setCeilingColour(colour);
              showToast({ title: 'Ceiling updated', tone: 'success' });
            }}
            style={{ backgroundColor: colour === '#FFFFFF' ? '#64A9E8' : colour, marginBottom: spacing.sm }}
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
