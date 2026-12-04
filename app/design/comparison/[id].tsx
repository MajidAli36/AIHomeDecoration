import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';

import {
  EmptyState,
  ImageViewer,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { routes } from '@/constants/routes';
import { shareService } from '@/services/media/shareService';
import { useDesignStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function DesignComparisonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const designs = useDesignStore((s) => s.designs);
  const hydrate = useDesignStore((s) => s.hydrate);
  const showToast = useToastStore((s) => s.showToast);
  const [mode, setMode] = useState<'slider' | 'side'>('slider');
  const [viewerUri, setViewerUri] = useState<string | null>(null);
  const [width, setWidth] = useState(0);
  const [busy, setBusy] = useState(false);
  const sliderX = useSharedValue(0);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  const design = useMemo(() => designs.find((d) => d.id === id), [designs, id]);

  useEffect(() => {
    if (width > 0) {
      sliderX.value = width / 2;
    }
  }, [sliderX, width]);

  const pan = Gesture.Pan().onChange((event) => {
    if (width <= 0) return;
    const next = Math.max(24, Math.min(width - 24, sliderX.value + event.changeX));
    sliderX.value = next;
  });

  const dividerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sliderX.value }],
  }));

  const clipStyle = useAnimatedStyle(() => ({
    width: sliderX.value,
  }));

  if (!design) {
    return (
      <Screen>
        <EmptyState
          title="Design not found"
          actionLabel="Designs"
          onAction={() => router.replace(routes.designsTab)}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Before / after</Text>
        <Text style={styles.bannerBody}>
          Original photo is preserved alongside the generated result.
        </Text>
      </View>

      <View style={styles.modeRow}>
        <SecondaryButton
          label="Slider"
          fullWidth={false}
          onPress={() => setMode('slider')}
          style={mode === 'slider' ? styles.modeActive : undefined}
        />
        <SecondaryButton
          label="Side by side"
          fullWidth={false}
          onPress={() => setMode('side')}
          style={mode === 'side' ? styles.modeActive : undefined}
        />
      </View>

      {mode === 'side' ? (
        <View style={styles.sideRow}>
          <View style={styles.sideCard}>
            <Text style={styles.label}>Before</Text>
            <Image source={{ uri: design.originalUri }} style={styles.sideImage} contentFit="cover" />
          </View>
          <View style={styles.sideCard}>
            <Text style={styles.label}>After</Text>
            <Image source={{ uri: design.generatedUri }} style={styles.sideImage} contentFit="cover" />
          </View>
        </View>
      ) : (
        <View
          style={styles.sliderWrap}
          onLayout={(e: LayoutChangeEvent) => setWidth(e.nativeEvent.layout.width)}
        >
          <Image source={{ uri: design.generatedUri }} style={styles.baseImage} contentFit="cover" />
          <Animated.View style={[styles.clip, clipStyle]}>
            <Image
              source={{ uri: design.originalUri }}
              style={[styles.baseImage, width ? { width } : null]}
              contentFit="cover"
            />
          </Animated.View>
          <GestureDetector gesture={pan}>
            <Animated.View style={[styles.divider, dividerStyle]}>
              <View style={styles.handle} />
            </Animated.View>
          </GestureDetector>
        </View>
      )}

      <Text style={styles.title}>{design.title ?? 'Design'}</Text>
      <Text style={styles.meta}>{design.styleName ?? 'Style'}</Text>

      <View style={styles.actions}>
        <PrimaryButton
          label="View generated full screen"
          onPress={() => setViewerUri(design.generatedUri ?? design.resultUrl ?? null)}
        />
        <SecondaryButton
          label="View original full screen"
          onPress={() => setViewerUri(design.originalUri ?? null)}
        />
        <SecondaryButton
          label="Share generated"
          disabled={busy}
          onPress={() => {
            const uri = design.generatedUri ?? design.resultUrl;
            if (!uri) return;
            setBusy(true);
            void shareService
              .shareRemoteImage(uri, design.title ?? 'Design')
              .catch((error) =>
                showToast({
                  title: 'Share failed',
                  message: getUserFacingErrorMessage(error),
                  tone: 'error',
                }),
              )
              .finally(() => setBusy(false));
          }}
        />
        <SecondaryButton
          label="Download to cache"
          disabled={busy}
          onPress={() => {
            const uri = design.generatedUri ?? design.resultUrl;
            if (!uri) return;
            setBusy(true);
            void shareService
              .downloadToCache(uri)
              .then((path) =>
                showToast({
                  title: 'Saved to app cache',
                  message: path,
                  tone: 'success',
                }),
              )
              .catch((error) =>
                showToast({
                  title: 'Download failed',
                  message: getUserFacingErrorMessage(error),
                  tone: 'error',
                }),
              )
              .finally(() => setBusy(false));
          }}
        />
        <SecondaryButton label="Back to designs" onPress={() => router.replace(routes.designsTab)} />
      </View>

      <ImageViewer visible={!!viewerUri} uri={viewerUri} onClose={() => setViewerUri(null)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.primaryLight,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.xs,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bannerTitle: {
    ...typography.h3,
  },
  bannerBody: {
    ...typography.bodySmall,
  },
  modeRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  modeActive: {
    backgroundColor: colors.primaryLight,
  },
  sideRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  sideCard: {
    flex: 1,
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
  },
  sideImage: {
    width: '100%',
    height: 180,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
  },
  sliderWrap: {
    height: 260,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.primaryLight,
  },
  baseImage: {
    ...StyleSheet.absoluteFill,
  },
  clip: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  divider: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 28,
    marginLeft: -14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  handle: {
    width: 4,
    height: '100%',
    backgroundColor: colors.white,
    borderRadius: radius.full,
  },
  title: {
    ...typography.h2,
    marginTop: spacing.lg,
  },
  meta: {
    ...typography.bodySmall,
    marginBottom: spacing.lg,
  },
  actions: {
    gap: spacing.sm,
    marginBottom: spacing['3xl'],
  },
});
