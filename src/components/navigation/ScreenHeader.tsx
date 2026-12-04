import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  type SharedValue,
  useAnimatedStyle,
} from 'react-native-reanimated';

import { Avatar } from '@/components/common/Avatar';
import { PressableScale } from '@/components/motion/PressableScale';
import { routes } from '@/constants/routes';
import { useTheme } from '@/theme';

interface ScreenHeaderProps {
  title: string;
  subtitle?: string;
  avatarName?: string | null;
  avatarUri?: string | null;
  showSettings?: boolean;
  showAvatar?: boolean;
  scrollY?: SharedValue<number>;
  onAvatarPress?: () => void;
  onSettingsPress?: () => void;
}

export function ScreenHeader({
  title,
  subtitle,
  avatarName,
  avatarUri,
  showSettings = true,
  showAvatar = true,
  scrollY,
  onAvatarPress,
  onSettingsPress,
}: ScreenHeaderProps) {
  const { colors, spacing, typography, radius } = useTheme();

  const collapsedStyle = useAnimatedStyle(() => {
    if (!scrollY) return { opacity: 0, transform: [{ translateY: -8 }] };
    const opacity = interpolate(scrollY.value, [40, 88], [0, 1], Extrapolation.CLAMP);
    return { opacity, transform: [{ translateY: interpolate(scrollY.value, [40, 88], [-8, 0], Extrapolation.CLAMP) }] };
  });

  const largeStyle = useAnimatedStyle(() => {
    if (!scrollY) return { opacity: 1 };
    const opacity = interpolate(scrollY.value, [0, 56], [1, 0], Extrapolation.CLAMP);
    return { opacity };
  });

  return (
    <View style={{ paddingHorizontal: spacing.screen, paddingTop: spacing.sm }}>
      <Animated.View style={[styles.collapsedBar, collapsedStyle, { borderBottomColor: colors.border }]}>
        <Text style={[typography.headline, { color: colors.textPrimary, textAlign: 'center' }]} numberOfLines={1}>
          {title}
        </Text>
      </Animated.View>

      <Animated.View style={[styles.row, largeStyle]}>
        <View style={styles.titleBlock}>
          {subtitle ? (
            <Text style={[typography.footnote, { color: colors.textSecondary, marginBottom: 2 }]}>
              {subtitle}
            </Text>
          ) : null}
          <Text
            style={[typography.largeTitle, { color: colors.textPrimary }]}
            accessibilityRole="header"
            maxFontSizeMultiplier={1.3}
          >
            {title}
          </Text>
        </View>

        <View style={styles.actions}>
          {showSettings ? (
            <PressableScale
              accessibilityLabel="Settings"
              onPress={onSettingsPress ?? (() => router.push(routes.settingsIndex))}
              style={[
                styles.iconBtn,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                  borderRadius: radius.sm,
                },
              ]}
            >
              <Ionicons name="settings-outline" size={22} color={colors.textPrimary} />
            </PressableScale>
          ) : null}
          {showAvatar ? (
            <PressableScale
              accessibilityLabel="Profile"
              onPress={onAvatarPress ?? (() => router.push(routes.profileTab))}
            >
              <Avatar name={avatarName ?? undefined} uri={avatarUri ?? undefined} size={36} />
            </PressableScale>
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  collapsedBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    zIndex: 2,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    minHeight: 56,
  },
  titleBlock: {
    flex: 1,
    paddingRight: 8,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
  },
  iconBtn: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
  },
});
