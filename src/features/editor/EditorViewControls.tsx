import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Platform, StyleSheet, View } from 'react-native';

import { PressableScale } from '@/components/motion/PressableScale';
import type { EditorCameraMode } from '@/features/editor/camera';
import { useTheme } from '@/theme';

interface EditorViewControlsProps {
  cameraMode: EditorCameraMode;
  onToggle2d3d: () => void;
  onTopView: () => void;
  onResetCamera: () => void;
}

export function EditorViewControls({
  cameraMode,
  onToggle2d3d,
  onTopView,
  onResetCamera,
}: EditorViewControlsProps) {
  const { colors, radius, isDark } = useTheme();

  const btn = (
    icon: keyof typeof Ionicons.glyphMap,
    label: string,
    onPress: () => void,
    active?: boolean,
  ) => (
    <PressableScale
      accessibilityLabel={label}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={[
        styles.btn,
        {
          backgroundColor: active ? colors.accentMuted : colors.surface,
          borderColor: active ? colors.accent : colors.border,
          borderRadius: radius.sm,
        },
      ]}
    >
      <Ionicons name={icon} size={20} color={active ? colors.accent : colors.textPrimary} />
    </PressableScale>
  );

  return (
    <View style={styles.wrap} pointerEvents="box-none">
      <View style={[styles.stack, { borderRadius: radius.lg, borderColor: colors.border }]}>
        {Platform.OS === 'ios' ? (
          <BlurView
            intensity={50}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.tabBar }]} />
        )}
        {btn(
          cameraMode === 'top' ? 'cube-outline' : 'map-outline',
          cameraMode === 'top' ? 'Switch to 3D view' : 'Switch to 2D top view',
          onToggle2d3d,
          cameraMode === 'top',
        )}
        {btn('scan-outline', 'Top view', onTopView, cameraMode === 'top')}
        {btn('refresh-outline', 'Reset camera', onResetCamera)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: 16,
    top: '38%',
    zIndex: 18,
  },
  stack: {
    gap: 8,
    padding: 8,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  btn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
});
