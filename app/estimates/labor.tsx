import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { EmptyState, PrimaryButton, Screen, TextInput } from '@/components';
import { useEstimateStore, useToastStore } from '@/store';
import { spacing, typography } from '@/theme';
import { lineTotal } from '@/utils/estimates';

export default function EstimateLaborScreen() {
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
  const labor = estimate?.labor[0];
  const [hours, setHours] = useState(labor ? String(labor.hours) : '0');
  const [rate, setRate] = useState(labor ? String(labor.hourlyRate) : '0');
  const [additional, setAdditional] = useState(
    estimate ? String(estimate.additionalCharges) : '0',
  );

  useEffect(() => {
    if (!estimate?.labor[0]) return;
    setHours(String(estimate.labor[0].hours));
    setRate(String(estimate.labor[0].hourlyRate));
    setAdditional(String(estimate.additionalCharges));
  }, [estimate]);

  if (!estimate || !labor) {
    return (
      <Screen>
        <EmptyState title="Estimate not found" />
      </Screen>
    );
  }

  const save = async () => {
    const nextHours = Number(hours) || 0;
    const nextRate = Number(rate) || 0;
    const nextAdditional = Number(additional) || 0;
    const laborLines = [
      {
        ...labor,
        hours: nextHours,
        hourlyRate: nextRate,
        total: lineTotal(nextHours, nextRate),
      },
    ];
    const laborSubtotal = laborLines[0]!.total;
    const grandTotal =
      Math.round((estimate.materialSubtotal + laborSubtotal + nextAdditional) * 100) / 100;
    await updateEstimate({
      ...estimate,
      labor: laborLines,
      laborSubtotal,
      additionalCharges: nextAdditional,
      grandTotal,
    });
    showToast({ title: 'Labour updated', tone: 'success' });
    router.back();
  };

  return (
    <Screen scroll>
      <Text style={styles.lead}>Labour rates are sample values for demo calculations.</Text>
      <TextInput label="Hours" value={hours} onChangeText={setHours} keyboardType="decimal-pad" />
      <TextInput
        label="Hourly rate (sample)"
        value={rate}
        onChangeText={setRate}
        keyboardType="decimal-pad"
      />
      <TextInput
        label="Additional charges"
        value={additional}
        onChangeText={setAdditional}
        keyboardType="decimal-pad"
      />
      <PrimaryButton label="Save labour" onPress={() => void save()} style={{ marginTop: spacing.xl }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { ...typography.bodySmall, marginBottom: spacing.lg },
});
