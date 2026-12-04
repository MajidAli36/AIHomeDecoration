import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { MockModeBanner, PrimaryButton, Screen, SecondaryButton } from '@/components';
import { routes } from '@/constants/routes';
import { RoomGLView } from '@/features/editor/RoomGLView';
import { useEditorStore, useToastStore } from '@/store';
import { colors, spacing, typography } from '@/theme';

const COLOURS = ['#EAF5FF', '#F5F0E6', '#E8DED2', '#FFFFFF', '#D7E3CF', '#FDECEC'];

export default function WallEditorScreen() {
  const params = useLocalSearchParams<{ projectId?: string; roomId?: string }>();
  const scene = useEditorStore((s) => s.scene);
  const setWallColour = useEditorStore((s) => s.setWallColour);
  const setPaintZone = useEditorStore((s) => s.setPaintZone);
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
      <MockModeBanner compact message="Sample wall colours — not market paint SKUs." />
      <RoomGLView scene={scene} height={220} />
      <Text style={styles.title}>Wall colour / paint zone</Text>
      <Text style={styles.meta}>
        Applies to active wall ({scene.activeWall}) as a mock paint zone, and updates the room wall
        colour preview.
      </Text>
      <View style={styles.row}>
        {COLOURS.map((colour) => (
          <PrimaryButton
            key={colour}
            label={colour}
            onPress={() => {
              setWallColour(colour);
              setPaintZone({
                wall: scene.activeWall,
                colour,
                label: 'Wall paint sample',
              });
              showToast({ title: 'Wall paint zone updated', tone: 'success' });
            }}
            style={{
              backgroundColor: colour === '#FFFFFF' ? colors.primary : colour,
              marginBottom: spacing.sm,
            }}
          />
        ))}
      </View>
      {params.projectId && params.roomId ? (
        <View style={styles.links}>
          <SecondaryButton
            label="Open wall studio"
            onPress={() => router.push(routes.wallStudio(params.projectId!, params.roomId!))}
          />
          <SecondaryButton
            label="Material catalogue"
            onPress={() =>
              router.push(routes.editorTool('material-selector', params.projectId!, params.roomId!))
            }
          />
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { ...typography.body },
  title: { ...typography.h3, marginVertical: spacing.lg },
  meta: { ...typography.caption, marginBottom: spacing.md },
  row: { gap: spacing.sm, paddingBottom: spacing.xl },
  links: { gap: spacing.sm, paddingBottom: spacing['3xl'] },
});
