import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeInDown,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';

import {
  ActionTile,
  ImageCard,
  LoadingState,
  PressableScale,
  PrimaryButton,
  ProductCard,
  Screen,
  ScreenHeader,
  SectionHeader,
  TextButton,
} from '@/components';
import { features, isFeaturePreview } from '@/config/features';
import { routes } from '@/constants/routes';
import {
  useAuthStore,
  useDesignStore,
  useFurnitureStore,
  useMaterialStore,
  usePreferencesStore,
  useProjectStore,
  useStyleStore,
  useSubscriptionStore,
  useToastStore,
} from '@/store';
import { useTheme } from '@/theme';
import {
  formatLocaleDate,
  formatPrice,
  greetingForHour,
  pluralize,
  sentenceCase,
} from '@/utils/format';

const HERO_IMAGE =
  'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80';

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

export default function HomeScreen() {
  const { colors, spacing, typography, radius, shadows } = useTheme();
  const user = useAuthStore((s) => s.user);
  const preferences = usePreferencesStore((s) => s.preferences);
  const hydratePrefs = usePreferencesStore((s) => s.hydrate);
  const showToast = useToastStore((s) => s.showToast);
  const planningIntent = preferences?.planningIntent ?? user?.planningIntent;
  const projects = useProjectStore((s) => s.projects);
  const projectsStatus = useProjectStore((s) => s.status);
  const hydrateProjects = useProjectStore((s) => s.hydrate);
  const designsStatus = useDesignStore((s) => s.status);
  const creditBalance = useDesignStore((s) => s.creditBalance);
  const hydrateDesigns = useDesignStore((s) => s.hydrate);
  const subscription = useSubscriptionStore((s) => s.current);
  const plans = useSubscriptionStore((s) => s.plans);
  const hydrateSubscription = useSubscriptionStore((s) => s.hydrate);
  const hydrateFurniture = useFurnitureStore((s) => s.hydrate);
  const hydrateMaterials = useMaterialStore((s) => s.hydrate);
  const hydrateStyles = useStyleStore((s) => s.hydrate);
  const furnitureItems = useFurnitureStore((s) => s.items);
  const materialItems = useMaterialStore((s) => s.items);
  const styleItems = useStyleStore((s) => s.styles);
  const [refreshing, setRefreshing] = useState(false);
  const scrollY = useSharedValue(0);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await Promise.all([
        hydrateProjects(),
        hydrateDesigns(),
        hydrateSubscription(),
        hydrateFurniture(),
        hydrateMaterials(),
        hydrateStyles(),
      ]);
    } finally {
      setRefreshing(false);
    }
  }, [
    hydrateDesigns,
    hydrateFurniture,
    hydrateMaterials,
    hydrateProjects,
    hydrateStyles,
    hydrateSubscription,
  ]);

  useFocusEffect(
    useCallback(() => {
      void hydrateProjects();
      void hydrateFurniture();
      void hydrateMaterials();
      void hydrateStyles();
      void hydrateDesigns();
      void hydrateSubscription();
      void hydratePrefs();
    }, [
      hydrateDesigns,
      hydrateFurniture,
      hydrateMaterials,
      hydratePrefs,
      hydrateProjects,
      hydrateStyles,
      hydrateSubscription,
    ]),
  );

  const recentProject = projects[0];
  const firstRoom = recentProject?.rooms[0];
  const planName = plans.find((p) => p.id === subscription?.planId)?.name ?? 'Starter';
  const credits = subscription?.creditBalance ?? creditBalance;
  const firstName = (user?.fullName ?? 'Designer').split(' ')[0] ?? 'Designer';
  const greeting = `${greetingForHour()}, ${firstName}`;

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const needRoom = useCallback(
    (message: string) => {
      router.push(routes.projectsTab);
      showToast({ title: 'Add a room first', message, tone: 'info' });
    },
    [showToast],
  );

  const booting =
    (projectsStatus === 'idle' || projectsStatus === 'loading') &&
    (designsStatus === 'idle' || designsStatus === 'loading') &&
    projects.length === 0;

  if (booting) {
    return <LoadingState fullScreen message="Loading your workspace…" />;
  }

  return (
    <Screen padded={false} style={{ backgroundColor: colors.background }}>
      <ScreenHeader
        title={greeting}
        avatarName={user?.fullName}
        avatarUri={user?.avatarUri}
        scrollY={scrollY}
      />

      <AnimatedScrollView
        contentContainerStyle={{ paddingBottom: spacing['5xl'] }}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void refresh()}
            tintColor={colors.accent}
          />
        }
      >
        <Animated.View entering={FadeInDown.duration(280).delay(40)} style={styles.pad}>
          <View
            style={[
              styles.creditsPill,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
                borderRadius: radius.pill,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm,
              },
            ]}
          >
            <Text style={[typography.footnote, { color: colors.textSecondary, flex: 1 }]}>
              {credits.toLocaleString('en-US')} credits · {planName}
            </Text>
            <TextButton label="Upgrade" onPress={() => router.push(routes.subscriptionPlans)} />
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.duration(280).delay(80)}
          style={[styles.pad, { marginTop: spacing.xl }]}
        >
          <View
            style={[
              styles.hero,
              {
                borderRadius: radius.lg,
                borderColor: colors.border,
                backgroundColor: colors.surfaceMuted,
                ...shadows.md,
              },
            ]}
          >
            <Image
              source={{ uri: HERO_IMAGE }}
              style={StyleSheet.absoluteFill}
              contentFit="cover"
              transition={250}
            />
            <View style={[StyleSheet.absoluteFill, styles.heroScrim]} />
            <View style={{ padding: spacing.xl, gap: spacing.sm }}>
              <Text style={[typography.title2, { color: colors.white }]}>
                Design a room with AI
              </Text>
              <Text style={[typography.subhead, { color: 'rgba(255,255,255,0.88)' }]}>
                Generate calm, styled concepts from your room in minutes.
              </Text>
              <PrimaryButton
                label="Start AI design"
                onPress={() =>
                  router.push(
                    firstRoom
                      ? routes.aiIntro(recentProject!.id, firstRoom.id)
                      : routes.aiIntro(),
                  )
                }
                fullWidth={false}
                style={{ alignSelf: 'flex-start', marginTop: spacing.sm }}
              />
            </View>
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.duration(280).delay(120)}
          style={[styles.pad, { marginTop: spacing['2xl'] }]}
        >
          <SectionHeader title="Quick actions" />
          <View style={styles.actionsWrap}>
            {features.roomScanAR ? (
              <ActionTile
                label="Scan room"
                icon="scan-outline"
                badge={isFeaturePreview('roomScanAR') ? 'Preview' : undefined}
                onPress={() => {
                  if (firstRoom) {
                    router.push(routes.scanIntro(recentProject!.id, firstRoom.id));
                    return;
                  }
                  needRoom('Create a project and room to start scanning.');
                }}
              />
            ) : null}
            <ActionTile
              label="Measurements"
              icon="resize-outline"
              onPress={() => {
                if (firstRoom) {
                  router.push(routes.measurements(recentProject!.id, firstRoom.id));
                  return;
                }
                needRoom('Create a project and room to add measurements.');
              }}
            />
            {features.roomViewer3D ? (
              <ActionTile
                label="3D viewer"
                icon="cube-outline"
                badge={isFeaturePreview('roomViewer3D') ? 'Preview' : undefined}
                onPress={() => {
                  if (firstRoom) {
                    router.push(routes.editor(recentProject!.id, firstRoom.id));
                    return;
                  }
                  needRoom('Create a project and room to open the 3D Room Viewer.');
                }}
              />
            ) : null}
            <ActionTile
              label={
                planningIntent === 'single_room'
                  ? 'AI redesign'
                  : planningIntent === 'new_house'
                    ? 'Structure estimate'
                    : 'Estimate cost'
              }
              icon="calculator-outline"
              onPress={() => {
                if (planningIntent === 'single_room') {
                  router.push(
                    firstRoom
                      ? routes.aiIntro(recentProject!.id, firstRoom.id)
                      : routes.aiIntro(),
                  );
                  return;
                }
                if (firstRoom) {
                  router.push(routes.estimateCreate(recentProject!.id, firstRoom.id));
                  return;
                }
                needRoom('Create a room to start an estimate.');
              }}
            />
            {features.propertyStudio ? (
              <ActionTile
                label="Studio"
                icon="business-outline"
                onPress={() => router.push(routes.studioTab)}
              />
            ) : null}
            <ActionTile
              label="Furniture"
              icon="bed-outline"
              onPress={() => router.push(routes.furnitureIndex)}
            />
            <ActionTile
              label="Materials"
              icon="color-palette-outline"
              onPress={() => router.push(routes.materialsIndex)}
            />
            {features.planner ? (
              <ActionTile
                label="Planner"
                icon="checkbox-outline"
                onPress={() => router.push(routes.plannerIndex)}
              />
            ) : null}
            {features.contractors ? (
              <ActionTile
                label="Contractors"
                icon="people-outline"
                onPress={() => router.push(routes.contractorsIndex)}
              />
            ) : null}
            {features.moodBoards ? (
              <ActionTile
                label="Mood boards"
                icon="images-outline"
                onPress={() => router.push(routes.moodBoardsIndex)}
              />
            ) : null}
            {features.guides ? (
              <ActionTile
                label="Guides"
                icon="book-outline"
                onPress={() => router.push(routes.guidesIndex)}
              />
            ) : null}
            {features.budgetTracker ? (
              <ActionTile
                label="Budget"
                icon="wallet-outline"
                onPress={() => {
                  if (recentProject) {
                    router.push(routes.budgetTracker(recentProject.id));
                    return;
                  }
                  needRoom('Create a project first to open the budget tracker.');
                }}
              />
            ) : null}
          </View>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.duration(280).delay(160)}
          style={[styles.pad, { marginTop: spacing['2xl'] }]}
        >
          <SectionHeader
            title="Continue working"
            actionLabel="See all"
            onAction={() => router.push(routes.projectsTab)}
          />
          {recentProject ? (
            <ImageCard
              title={recentProject.title}
              meta={`${pluralize(recentProject.rooms.length, 'room')} · Updated ${formatLocaleDate(recentProject.updatedAt)}`}
              imageUri={recentProject.coverUri}
              chipLabel={sentenceCase(recentProject.status)}
              onPress={() => router.push(routes.projectDetails(recentProject.id))}
            />
          ) : (
            <PrimaryButton
              label="Create your first project"
              onPress={() => router.push(routes.projectCreate)}
            />
          )}
        </Animated.View>

        <Animated.View
          entering={FadeInDown.duration(280).delay(200)}
          style={{ marginTop: spacing['2xl'] }}
        >
          <View style={styles.pad}>
            <SectionHeader
              title="Explore styles"
              actionLabel="See all"
              onAction={() => router.push(routes.exploreTab)}
            />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: spacing.screen, gap: spacing.md }}
          >
            {styleItems.slice(0, 6).map((style) => (
              <PressableScale
                key={style.id}
                accessibilityLabel={style.name}
                onPress={() => router.push(routes.styleDetails(style.id))}
                style={{ width: 148 }}
              >
                <View
                  style={{
                    aspectRatio: 4 / 3,
                    borderRadius: radius.md,
                    overflow: 'hidden',
                    backgroundColor: colors.surfaceMuted,
                    borderWidth: StyleSheet.hairlineWidth,
                    borderColor: colors.border,
                  }}
                >
                  <Image
                    source={{ uri: style.previewUri }}
                    style={StyleSheet.absoluteFill}
                    contentFit="cover"
                    transition={200}
                  />
                </View>
                <Text
                  style={[
                    typography.subhead,
                    { color: colors.textPrimary, fontWeight: '600', marginTop: spacing.sm },
                  ]}
                  numberOfLines={1}
                >
                  {style.name}
                </Text>
              </PressableScale>
            ))}
          </ScrollView>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.duration(280).delay(240)}
          style={{ marginTop: spacing['2xl'] }}
        >
          <View style={styles.pad}>
            <SectionHeader
              title="Recommended furniture"
              subtitle="Sample prices"
              actionLabel="See all"
              onAction={() => router.push(routes.furnitureIndex)}
            />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: spacing.screen, gap: spacing.md }}
          >
            {furnitureItems.slice(0, 6).map((item) => (
              <ProductCard
                key={item.id}
                name={item.name}
                category={item.category}
                priceLabel={formatPrice(item.samplePrice, item.currency)}
                imageUri={item.imageUri}
                onPress={() => router.push(routes.furnitureDetails(item.id))}
              />
            ))}
          </ScrollView>
        </Animated.View>

        <Animated.View
          entering={FadeInDown.duration(280).delay(280)}
          style={{ marginTop: spacing['2xl'] }}
        >
          <View style={styles.pad}>
            <SectionHeader
              title="Materials"
              subtitle="Sample prices"
              actionLabel="See all"
              onAction={() => router.push(routes.materialsIndex)}
            />
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: spacing.screen, gap: spacing.md }}
          >
            {materialItems.slice(0, 6).map((item) => (
              <ProductCard
                key={item.id}
                name={item.name}
                category={item.category}
                priceLabel={formatPrice(item.samplePrice, item.currency, item.unit)}
                imageUri={item.imageUri}
                onPress={() => router.push(routes.materialDetails(item.id))}
              />
            ))}
          </ScrollView>
        </Animated.View>

      </AnimatedScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  pad: {
    paddingHorizontal: 20,
  },
  creditsPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    marginTop: 8,
  },
  hero: {
    minHeight: 220,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: 'flex-end',
  },
  heroScrim: {
    backgroundColor: 'rgba(17,17,17,0.38)',
  },
  actionsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
});
