import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

import {
  BeforeAfterSlider,
  EmptyState,
  PrimaryButton,
  Screen,
  SecondaryButton,
  TextInput,
} from '@/components';
import { routes } from '@/constants/routes';
import {
  useDesignStore,
  useFurnitureStore,
  useMaterialStore,
  useStyleStore,
  useToastStore,
} from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { formatPrice } from '@/utils/format';
import { getUserFacingErrorMessage } from '@/utils/errors';
import { shopThisLook } from '@/utils/shopThisLook';

export default function AiResultScreen() {
  const activeJob = useDesignStore((s) => s.activeJob);
  const saveActiveJob = useDesignStore((s) => s.saveActiveJob);
  const clearActiveJob = useDesignStore((s) => s.clearActiveJob);
  const stylesList = useStyleStore((s) => s.styles);
  const furnitureItems = useFurnitureStore((s) => s.items);
  const materialItems = useMaterialStore((s) => s.items);
  const showToast = useToastStore((s) => s.showToast);
  const [title, setTitle] = useState(activeJob ? `${activeJob.styleName} redesign` : '');
  const [saving, setSaving] = useState(false);

  const styleTags = useMemo(() => {
    if (!activeJob) return [];
    return stylesList.find((s) => s.id === activeJob.styleId)?.tags ?? [];
  }, [activeJob, stylesList]);

  const look = useMemo(() => {
    if (!activeJob) return { furniture: [], materials: [] };
    return shopThisLook(activeJob.styleName ?? '', styleTags, {
      furniture: furnitureItems,
      materials: materialItems,
    });
  }, [activeJob, furnitureItems, materialItems, styleTags]);

  const resultUri = activeJob?.resultUri ?? activeJob?.resultUrl;
  if (!activeJob || activeJob.status !== 'completed' || !resultUri) {
    return (
      <Screen>
        <EmptyState
          title="No result yet"
          message="Generate a design first."
          actionLabel="Start AI design"
          onAction={() => router.replace(routes.aiIntro())}
        />
      </Screen>
    );
  }

  const save = async () => {
    setSaving(true);
    try {
      const saved = await saveActiveJob(title);
      showToast({ title: 'Design saved', tone: 'success' });
      clearActiveJob();
      router.replace(routes.designComparison(saved.id));
    } catch (error) {
      showToast({
        title: 'Save failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>AI result</Text>
        <Text style={styles.bannerBody}>
          Drag the handle to compare before and after. Room measurements stay authoritative.
        </Text>
      </View>

      <BeforeAfterSlider beforeUri={activeJob.photoUri ?? ''} afterUri={resultUri} />

      <TextInput
        label="Save as"
        value={title}
        onChangeText={setTitle}
        style={{ marginTop: spacing.lg }}
      />

      <Text style={styles.section}>Shop this look</Text>
      <Text style={styles.sectionBody}>
        Suggested catalogue matches for {activeJob.styleName}. Sample prices only.
      </Text>

      {look.furniture.map((item) => (
        <View key={item.id} style={styles.shopRow}>
          <Image source={{ uri: item.imageUri }} style={styles.thumb} contentFit="cover" />
          <View style={{ flex: 1 }}>
            <Text style={styles.shopTitle}>{item.name}</Text>
            <Text style={styles.meta}>
              {item.category} · {formatPrice(item.samplePrice, item.currency)}
            </Text>
          </View>
          <SecondaryButton
            label="View"
            onPress={() => router.push(routes.furnitureDetails(item.id))}
            style={styles.shopBtn}
          />
        </View>
      ))}

      {look.materials.map((item) => (
        <View key={item.id} style={styles.shopRow}>
          <Image source={{ uri: item.imageUri }} style={styles.thumb} contentFit="cover" />
          <View style={{ flex: 1 }}>
            <Text style={styles.shopTitle}>{item.name}</Text>
            <Text style={styles.meta}>
              {item.category} · {formatPrice(item.samplePrice, item.currency)}
            </Text>
          </View>
          <SecondaryButton
            label="View"
            onPress={() => router.push(routes.materialDetails(item.id))}
            style={styles.shopBtn}
          />
        </View>
      ))}

      <View style={styles.actions}>
        <PrimaryButton label="Save design" onPress={() => void save()} loading={saving} />
        <SecondaryButton
          label="Share link"
          onPress={() =>
            void Share.share({
              message: `AIHomeDecoration simulated design (${activeJob.styleName}): ${activeJob.resultUri}`,
            })
          }
        />
        <SecondaryButton
          label="Generate another"
          onPress={() => {
            clearActiveJob();
            router.replace(routes.aiIntro(activeJob.projectId, activeJob.roomId));
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: colors.warningSurface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.xs,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bannerTitle: {
    ...typography.h3,
    color: colors.warning,
  },
  bannerBody: {
    ...typography.bodySmall,
  },
  section: {
    ...typography.h3,
    marginTop: spacing.xl,
    marginBottom: spacing.xs,
  },
  sectionBody: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    marginBottom: spacing.md,
  },
  shopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.md,
    padding: spacing.sm,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
  shopTitle: {
    ...typography.label,
    color: colors.textPrimary,
  },
  meta: {
    ...typography.caption,
    color: colors.textSecondary,
    marginTop: 2,
  },
  shopBtn: {
    paddingHorizontal: spacing.md,
    minHeight: 36,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.xl,
    marginBottom: spacing['3xl'],
  },
});
