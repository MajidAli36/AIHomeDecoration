import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  BottomSheet,
  PrimaryButton,
  Screen,
  SecondaryButton,
  SelectInput,
  TextInput,
} from '@/components';
import { routes } from '@/constants/routes';
import { useContractorStore, useEstimateStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { formatPrice } from '@/utils/format';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function ContractorQuoteScreen() {
  const params = useLocalSearchParams<{ estimateId?: string }>();
  const hydrateEstimates = useEstimateStore((s) => s.hydrate);
  const estimates = useEstimateStore((s) => s.estimates);
  const hydrateContractors = useContractorStore((s) => s.hydrate);
  const contractors = useContractorStore((s) => s.contractors);
  const requestQuotes = useContractorStore((s) => s.requestQuotes);
  const showToast = useToastStore((s) => s.showToast);

  const [estimateId, setEstimateId] = useState(params.estimateId ?? '');
  const [selected, setSelected] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [estimateSheet, setEstimateSheet] = useState(false);
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void hydrateEstimates();
      hydrateContractors();
    }, [hydrateContractors, hydrateEstimates]),
  );

  const estimate = useMemo(
    () => estimates.find((e) => e.id === estimateId) ?? estimates[0] ?? null,
    [estimateId, estimates],
  );

  useFocusEffect(
    useCallback(() => {
      if (!estimateId && estimates[0]) setEstimateId(estimates[0].id);
    }, [estimateId, estimates]),
  );

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length >= 4 ? prev : [...prev, id],
    );
  };

  const submit = async () => {
    if (!estimate) {
      showToast({ title: 'Pick an estimate', tone: 'warning' });
      return;
    }
    if (!selected.length) {
      showToast({ title: 'Select contractors', tone: 'warning' });
      return;
    }
    setBusy(true);
    try {
      const { request } = await requestQuotes({
        estimateId: estimate.id,
        projectId: estimate.projectId,
        contractorIds: selected,
        message,
        estimateTotal: estimate.grandTotal,
      });
      showToast({ title: 'Mock quotes received', tone: 'success' });
      router.replace(routes.contractorCompare(request.id));
    } catch (error) {
      showToast({
        title: 'Request failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Mock quote request</Text>
        <Text style={styles.bannerBody}>
          Sends a local simulated request and invents sample quotes. No contractor is contacted.
        </Text>
      </View>

      <SelectInput
        label="Estimate"
        value={
          estimate
            ? `${estimate.title} · ${formatPrice(estimate.grandTotal, estimate.currency)}`
            : null
        }
        options={estimates.map((e) => ({ label: e.title, value: e.id }))}
        onPress={() => setEstimateSheet(true)}
        placeholder="Select estimate"
      />

      <Text style={styles.section}>Contractors (up to 4)</Text>
      {contractors.map((c) => {
        const on = selected.includes(c.id);
        return (
          <Pressable
            key={c.id}
            onPress={() => toggle(c.id)}
            style={[styles.row, on && styles.rowOn]}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{c.name}</Text>
              <Text style={styles.meta}>
                {c.category} · {c.cityLabel}
              </Text>
            </View>
            <Text style={styles.check}>{on ? 'Selected' : 'Select'}</Text>
          </Pressable>
        );
      })}

      <TextInput
        label="Message"
        value={message}
        onChangeText={setMessage}
        placeholder="Share scope notes for this mock request…"
        multiline
        style={{ minHeight: 90, textAlignVertical: 'top', marginTop: spacing.lg }}
      />

      <PrimaryButton
        label="Send mock request"
        loading={busy}
        onPress={() => void submit()}
        style={{ marginTop: spacing.xl }}
      />
      <SecondaryButton
        label="Browse directory"
        onPress={() => router.push(routes.contractorsIndex)}
        style={{ marginTop: spacing.sm }}
      />

      <BottomSheet
        visible={estimateSheet}
        title="Estimate"
        onClose={() => setEstimateSheet(false)}
      >
        {estimates.map((item) => (
          <PrimaryButton
            key={item.id}
            label={`${item.title} · ${formatPrice(item.grandTotal, item.currency)}`}
            onPress={() => {
              setEstimateId(item.id);
              setEstimateSheet(false);
            }}
            style={{ marginBottom: spacing.sm }}
          />
        ))}
      </BottomSheet>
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
  bannerTitle: { ...typography.h3, color: colors.warning },
  bannerBody: { ...typography.bodySmall },
  section: { ...typography.label, marginTop: spacing.xl, marginBottom: spacing.sm },
  row: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
  },
  rowOn: {
    borderColor: colors.primaryDark,
    backgroundColor: colors.primaryLight,
  },
  name: { ...typography.label },
  meta: { ...typography.caption, color: colors.textSecondary, marginTop: 2 },
  check: { ...typography.caption, color: colors.primaryDark },
});
