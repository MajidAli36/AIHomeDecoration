import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/motion/PressableScale';
import { useTheme } from '@/theme';

export interface EditorRoomOption {
  id: string;
  name: string;
}

interface EditorTopBarProps {
  roomName: string;
  rooms: EditorRoomOption[];
  canUndo: boolean;
  canRedo: boolean;
  saveLabel?: string | null;
  onUndo: () => void;
  onRedo: () => void;
  onSelectRoom: (roomId: string) => void;
  onShare?: () => void;
  onExport?: () => void;
  onSettings?: () => void;
  onResetRoom?: () => void;
}

export function EditorTopBar({
  roomName,
  rooms,
  canUndo,
  canRedo,
  saveLabel,
  onUndo,
  onRedo,
  onSelectRoom,
  onShare,
  onExport,
  onSettings,
  onResetRoom,
}: EditorTopBarProps) {
  const { colors, typography, radius, spacing, isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const [roomMenuOpen, setRoomMenuOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const iconBtn = (
    icon: keyof typeof Ionicons.glyphMap,
    label: string,
    onPress: () => void,
    disabled?: boolean,
  ) => (
    <PressableScale
      accessibilityLabel={label}
      disabled={disabled}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={[
        styles.iconBtn,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.sm,
          opacity: disabled ? 0.35 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={20} color={colors.textPrimary} />
    </PressableScale>
  );

  return (
    <View style={[styles.wrap, { paddingTop: Math.max(insets.top, 8) }]} pointerEvents="box-none">
      <View style={[styles.bar, { borderRadius: radius.lg, borderColor: colors.border }]}>
        {Platform.OS === 'ios' ? (
          <BlurView
            intensity={55}
            tint={isDark ? 'dark' : 'light'}
            style={StyleSheet.absoluteFill}
          />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.tabBar }]} />
        )}

        {iconBtn('chevron-back', 'Go back', () => router.back())}

        <PressableScale
          accessibilityLabel={`Room ${roomName}. Change room`}
          onPress={() => setRoomMenuOpen(true)}
          style={styles.roomBtn}
        >
          <Text style={[typography.headline, { color: colors.textPrimary }]} numberOfLines={1}>
            {roomName}
          </Text>
          <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
        </PressableScale>

        {saveLabel ? (
          <Text style={[typography.caption, { color: colors.textTertiary, marginRight: 4 }]}>
            {saveLabel}
          </Text>
        ) : null}

        {iconBtn('arrow-undo-outline', 'Undo', onUndo, !canUndo)}
        {iconBtn('arrow-redo-outline', 'Redo', onRedo, !canRedo)}
        {iconBtn('ellipsis-horizontal', 'More options', () => setMoreOpen(true))}
      </View>

      <Modal visible={roomMenuOpen} transparent animationType="fade" onRequestClose={() => setRoomMenuOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setRoomMenuOpen(false)}>
          <View
            style={[
              styles.menu,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                marginTop: insets.top + 56,
                marginHorizontal: spacing.screen,
              },
            ]}
          >
            {rooms.map((r) => (
              <Pressable
                key={r.id}
                accessibilityLabel={r.name}
                style={[styles.menuRow, { borderBottomColor: colors.divider }]}
                onPress={() => {
                  setRoomMenuOpen(false);
                  onSelectRoom(r.id);
                }}
              >
                <Text style={[typography.body, { color: colors.textPrimary }]}>{r.name}</Text>
                {r.name === roomName ? (
                  <Ionicons name="checkmark" size={18} color={colors.accent} />
                ) : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>

      <Modal visible={moreOpen} transparent animationType="fade" onRequestClose={() => setMoreOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setMoreOpen(false)}>
          <View
            style={[
              styles.menu,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                marginTop: insets.top + 56,
                marginHorizontal: spacing.screen,
              },
            ]}
          >
            {[
              { label: 'Share', action: onShare },
              { label: 'Export image', action: onExport },
              { label: 'Settings', action: onSettings },
              { label: 'Reset room', action: onResetRoom },
            ].map((item) => (
              <Pressable
                key={item.label}
                accessibilityLabel={item.label}
                style={[styles.menuRow, { borderBottomColor: colors.divider }]}
                onPress={() => {
                  setMoreOpen(false);
                  item.action?.();
                }}
              >
                <Text style={[typography.body, { color: colors.textPrimary }]}>{item.label}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 20,
    paddingHorizontal: 16,
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 52,
    paddingHorizontal: 8,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
  roomBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 44,
    paddingHorizontal: 4,
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  menu: {
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
  menuRow: {
    minHeight: 48,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
});
