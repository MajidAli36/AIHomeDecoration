import { Image } from 'expo-image';
import { useCallback, useState } from 'react';
import {
  LayoutChangeEvent,
  PanResponder,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, radius, spacing, typography } from '@/theme';

interface BeforeAfterSliderProps {
  beforeUri: string;
  afterUri: string;
  height?: number;
}

/** Drag (or tap) to reveal before vs simulated after. */
export function BeforeAfterSlider({
  beforeUri,
  afterUri,
  height = 260,
}: BeforeAfterSliderProps) {
  const [width, setWidth] = useState(0);
  const [split, setSplit] = useState(0.5);

  const clampSplit = useCallback(
    (x: number) => {
      if (width <= 0) return;
      setSplit(Math.max(0.08, Math.min(0.92, x / width)));
    },
    [width],
  );

  const pan = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (e) => clampSplit(e.nativeEvent.locationX),
    onPanResponderMove: (e) => clampSplit(e.nativeEvent.locationX),
  });

  const onLayout = (e: LayoutChangeEvent) => {
    setWidth(e.nativeEvent.layout.width);
  };

  const reveal = Math.round(width * split);

  return (
    <View style={[styles.wrap, { height }]} onLayout={onLayout} {...pan.panHandlers}>
      <Image source={{ uri: afterUri }} style={StyleSheet.absoluteFill} contentFit="cover" />
      <View style={[styles.beforeClip, { width: reveal }]}>
        <Image
          source={{ uri: beforeUri }}
          style={{ width: width || 1, height }}
          contentFit="cover"
        />
      </View>
      <View style={[styles.handle, { left: Math.max(0, reveal - 1) }]}>
        <View style={styles.handleBar} />
        <View style={styles.handleKnob}>
          <Text style={styles.handleText}>‹ ›</Text>
        </View>
      </View>
      <Text style={[styles.badge, styles.badgeLeft]}>Before</Text>
      <Text style={[styles.badge, styles.badgeRight]}>After</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: '100%',
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.primaryLight,
  },
  beforeClip: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  handle: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 2,
    alignItems: 'center',
  },
  handleBar: {
    flex: 1,
    width: 2,
    backgroundColor: colors.white,
  },
  handleKnob: {
    position: 'absolute',
    top: '45%',
    width: 36,
    height: 36,
    marginLeft: -17,
    borderRadius: 18,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  handleText: {
    ...typography.caption,
    color: colors.textPrimary,
  },
  badge: {
    position: 'absolute',
    bottom: spacing.sm,
    ...typography.caption,
    color: colors.white,
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
    overflow: 'hidden',
  },
  badgeLeft: { left: spacing.sm },
  badgeRight: { right: spacing.sm },
});
