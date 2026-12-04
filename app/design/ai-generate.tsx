import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  PaywallSheet,
  ProgressIndicator,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { routes } from '@/constants/routes';
import { useDesignStore, useToastStore } from '@/store';
import type { AiBudgetLevel } from '@/types/design';
import { colors, radius, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function AiGenerateScreen() {
  const params = useLocalSearchParams<{
    projectId: string;
    roomId: string;
    styleId: string;
    styleName: string;
    photoUri: string;
    prompt?: string;
    creditCost?: string;
    budgetLevel?: string;
    keepFurniture?: string;
    colors?: string;
  }>();
  const generate = useDesignStore((s) => s.generate);
  const cancelGeneration = useDesignStore((s) => s.cancelGeneration);
  const activeJob = useDesignStore((s) => s.activeJob);
  const creditBalance = useDesignStore((s) => s.creditBalance);
  const showToast = useToastStore((s) => s.showToast);
  const [running, setRunning] = useState(false);
  const [paywallOpen, setPaywallOpen] = useState(false);

  const creditCost = Number(params.creditCost ?? 10);
  const colorsList = (params.colors ?? '')
    .split('|')
    .map((c) => c.trim())
    .filter(Boolean);

  const start = async () => {
    if (creditBalance < creditCost) {
      setPaywallOpen(true);
      return;
    }
    setRunning(true);
    try {
      const job = await generate({
        projectId: params.projectId,
        roomId: params.roomId,
        styleId: params.styleId,
        styleName: params.styleName,
        photoUri: params.photoUri,
        prompt: params.prompt ?? '',
        creditCost,
        budgetLevel: (params.budgetLevel as AiBudgetLevel | undefined) ?? 'standard',
        keepFurniture: params.keepFurniture !== '0',
        colors: colorsList,
      });
      if (job.status === 'cancelled') {
        showToast({ title: 'Generation cancelled', tone: 'info' });
        return;
      }
      router.replace(routes.aiResult);
    } catch (error) {
      const message = getUserFacingErrorMessage(error);
      if (message.toLowerCase().includes('credit')) {
        setPaywallOpen(true);
      }
      showToast({
        title: 'Generation failed',
        message,
        tone: 'error',
      });
    } finally {
      setRunning(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Confirm simulated generation</Text>
        <Text style={styles.bannerBody}>
          This will deduct {creditCost} mock AI credits and return a sample result image. Original
          room photo is never overwritten.
        </Text>
      </View>

      <Image source={{ uri: params.photoUri }} style={styles.preview} contentFit="cover" />
      <Text style={styles.meta}>Style: {params.styleName}</Text>
      <Text style={styles.meta}>Budget: {params.budgetLevel ?? 'standard'}</Text>
      <Text style={styles.meta}>
        Keep furniture: {params.keepFurniture === '0' ? 'No' : 'Yes'}
      </Text>
      {colorsList.length ? (
        <Text style={styles.meta}>Colours: {colorsList.join(', ')}</Text>
      ) : null}
      {params.prompt ? <Text style={styles.meta}>Prompt: {params.prompt}</Text> : null}

      {running || activeJob?.status === 'running' || activeJob?.status === 'queued' ? (
        <View style={styles.progressWrap}>
          <ProgressIndicator progress={activeJob?.progress ?? 0.1} label="Generating…" />
          <SecondaryButton label="Cancel" onPress={cancelGeneration} />
        </View>
      ) : (
        <View style={styles.actions}>
          <PrimaryButton label="Generate design" onPress={() => void start()} />
          <SecondaryButton label="Back" onPress={() => router.back()} />
        </View>
      )}

      <PaywallSheet visible={paywallOpen} onClose={() => setPaywallOpen(false)} />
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
  preview: {
    width: '100%',
    height: 220,
    borderRadius: radius.xl,
    marginBottom: spacing.md,
    backgroundColor: colors.primaryLight,
  },
  meta: {
    ...typography.bodySmall,
    marginBottom: spacing.xs,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  progressWrap: {
    gap: spacing.md,
    marginTop: spacing.xl,
  },
});
