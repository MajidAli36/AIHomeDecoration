import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { EmptyState, PrimaryButton, Screen, TextInput } from '@/components';
import { useEstimateStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { lineTotal } from '@/utils/estimates';

export default function EstimateMaterialsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const hydrate = useEstimateStore((s) => s.hydrate);
  const loadDetail = useEstimateStore((s) => s.loadDetail);
  const estimates = useEstimateStore((s) => s.estimates);
  const updateEstimate = useEstimateStore((s) => s.updateEstimate);
  const showToast = useToastStore((s) => s.showToast);

  useEffect(() => {
    void hydrate();
    if (id) void loadDetail(id);
  }, [hydrate, id, loadDetail]);

  const estimate = useMemo(() => estimates.find((e) => e.id === id), [estimates, id]);
  const [prices, setPrices] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!estimate) return;
    const next: Record<string, string> = {};
    for (const line of estimate.materials) {
      next[line.id] = String(line.unitPrice);
    }
    setPrices(next);
  }, [estimate]);

  if (!estimate) {
    return (
      <Screen>
        <EmptyState title="Estimate not found" />
      </Screen>
    );
  }

  const save = async () => {
    const materials = estimate.materials.map((line) => {
      const unitPrice = Number(prices[line.id] ?? line.unitPrice) || 0;
      return {
        ...line,
        unitPrice,
        total: lineTotal(line.quantity, unitPrice),
      };
    });
    const materialSubtotal =
      Math.round(materials.reduce((sum, m) => sum + m.total, 0) * 100) / 100;
    const grandTotal =
      Math.round(
        (materialSubtotal + estimate.laborSubtotal + estimate.additionalCharges) * 100,
      ) / 100;
    await updateEstimate({
      ...estimate,
      materials,
      materialSubtotal,
      grandTotal,
    });
    showToast({ title: 'Material prices updated', tone: 'success' });
    router.back();
  };

  return (
    <Screen scroll>
      <Text style={styles.lead}>Edit sample unit prices. Quantities stay calculated.</Text>
      <View style={styles.form}>
        {estimate.materials.map((line) => (
          <View key={line.id} style={styles.card}>
            <Text style={styles.title}>{line.name}</Text>
            <Text style={styles.meta}>
              Qty {line.quantity} {line.unit}
            </Text>
            <TextInput
              label="Unit price (sample)"
              value={prices[line.id] ?? String(line.unitPrice)}
              onChangeText={(value) => setPrices((prev) => ({ ...prev, [line.id]: value }))}
              keyboardType="decimal-pad"
            />
          </View>
        ))}
      </View>
      <PrimaryButton label="Save material prices" onPress={() => void save()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { ...typography.bodySmall, marginBottom: spacing.lg },
  form: { gap: spacing.md, paddingBottom: spacing.xl },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  title: { ...typography.label },
  meta: { ...typography.caption },
});
