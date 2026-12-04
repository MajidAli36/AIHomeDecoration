import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

import {
  ConfirmationModal,
  EmptyState,
  PrimaryButton,
  Screen,
  SecondaryButton,
} from '@/components';
import { features } from '@/config/features';
import { routes } from '@/constants/routes';
import { useEstimateStore, useToastStore } from '@/store';
import type { EstimateLineCategory, RenovationEstimate } from '@/types/estimate';
import { colors, radius, spacing, typography } from '@/theme';
import { ESTIMATE_MARKET_VARIANCE_PERCENT } from '@/constants/estimateVariance';
import { shareEstimatePdf } from '@/utils/estimatePdf';
import { formatPKR, formatPKRCompact, formatPrice } from '@/utils/format';
import { getUserFacingErrorMessage } from '@/utils/errors';

const GROUP_ORDER: EstimateLineCategory[] = [
  'Structure',
  'Interior',
  'Exterior',
  'Openings',
  'Finishes',
  'Labour',
  'Other',
];

export default function EstimateReportScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const hydrate = useEstimateStore((s) => s.hydrate);
  const loadDetail = useEstimateStore((s) => s.loadDetail);
  const estimates = useEstimateStore((s) => s.estimates);
  const deleteEstimate = useEstimateStore((s) => s.deleteEstimate);
  const showToast = useToastStore((s) => s.showToast);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!id) return;
    const current = useEstimateStore.getState().estimates.find((e) => e.id === id);
    if (!current || current.materials.length === 0) {
      void loadDetail(id);
    }
  }, [id, loadDetail]);

  const estimate = useMemo(() => estimates.find((e) => e.id === id), [estimates, id]);

  if (!estimate) {
    return (
      <Screen>
        <EmptyState
          title="Estimate not found"
          actionLabel="Estimates"
          onAction={() => router.replace(routes.estimatesIndex)}
        />
      </Screen>
    );
  }

  const q = estimate.quantitySummary ?? {
    floorAreaSqm: 0,
    wallAreaGrossSqm: 0,
    wallAreaNetSqm: 0,
    exteriorWallAreaSqm: 0,
    brickCount: 0,
    cementBags: 0,
    sandCft: 0,
    bajriCft: 0,
    steelKg: 0,
    doors: 0,
    windows: 0,
  };
  const materialGroups = groupMaterials(estimate);
  const laborByGroup = groupLabor(estimate);
  const scopes = estimate.scopeLabels ?? {
    structure: 'Structure',
    interior: 'Interior',
    exterior: 'Exterior',
    labour: 'Labour',
  };
  const qtyLabels = estimate.quantityLabels ?? {
    brick: 'Bricks',
    cement: 'Cement',
    sand: 'Sand',
    aggregate: 'Aggregate',
    steel: 'Steel',
  };
  const groupLabel = (group: EstimateLineCategory): string => {
    if (group === 'Structure') return scopes.structure;
    if (group === 'Interior') return scopes.interior;
    if (group === 'Exterior') return scopes.exterior;
    if (group === 'Labour') return scopes.labour;
    return group;
  };
  const variancePct = estimate.variancePercent ?? ESTIMATE_MARKET_VARIANCE_PERCENT;
  const low = estimate.grandTotalLow ?? estimate.grandTotal * (1 - variancePct / 100);
  const high = estimate.grandTotalHigh ?? estimate.grandTotal * (1 + variancePct / 100);

  const reportText = [
    `AIHomeDecoration sample estimate — ${estimate.title}`,
    `Market: ${estimate.countryLabel ?? 'Country'} · Currency: ${estimate.currency}`,
    estimate.fromImageMock ? 'Source: room photo / scan dimensions (mock — not image CV)' : '',
    '',
    'Quantities:',
    `- Floor ${q.floorAreaSqm.toFixed(1)} m² · Gross walls ${q.wallAreaGrossSqm.toFixed(1)} m² · Net walls ${q.wallAreaNetSqm.toFixed(1)} m²`,
    `- Exterior walls ${q.exteriorWallAreaSqm.toFixed(1)} m²`,
    `- ${qtyLabels.brick} ~${q.brickCount} · ${qtyLabels.cement} ~${q.cementBags} · ${qtyLabels.sand} ~${q.sandCft}`,
    `- ${qtyLabels.aggregate} ~${q.bajriCft ?? 0} · ${qtyLabels.steel} ~${q.steelKg ?? 0}`,
    `- Doors ${q.doors} · Windows ${q.windows}`,
    '',
    'Materials (sample prices):',
    ...estimate.materials.map(
      (m) =>
        `- [${m.group}] ${m.name}: ${m.quantity} ${m.unit} × ${m.unitPrice} = ${m.total}`,
    ),
    '',
    'Labour (sample rates):',
    ...estimate.labor.map(
      (l) => `- [${l.group}] ${l.description}: ${l.hours}h × ${l.hourlyRate} = ${l.total}`,
    ),
    '',
    `${scopes.structure}: ${estimate.structureSubtotal}`,
    `${scopes.interior}: ${estimate.interiorSubtotal}`,
    `${scopes.exterior}: ${estimate.exteriorSubtotal}`,
    `Materials: ${estimate.materialSubtotal}`,
    `${scopes.labour}: ${estimate.laborSubtotal}`,
    `Additional: ${estimate.additionalCharges}`,
    `Grand total: ${estimate.grandTotal}`,
    `Likely range ±${variancePct}%: ${low} – ${high}`,
    '',
    'All unit prices are sample country rates for planning only.',
  ]
    .filter(Boolean)
    .join('\n');

  return (
    <Screen scroll>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>
          {estimate.countryLabel ?? 'Country'} sample report
        </Text>
        <Text style={styles.bannerBody}>
          Country-wise rates with local material names. Mid estimate includes a ±{variancePct}%
          planning band vs local quotes — not a contractor bid.
          {estimate.fromImageMock
            ? ' Generated from room photo/scan sizes (mock — no image material detection).'
            : ''}
        </Text>
      </View>

      <Text style={styles.title}>{estimate.title}</Text>
      <Text style={styles.total}>{formatPrice(estimate.grandTotal, estimate.currency)}</Text>
      <Text style={styles.meta}>
        Likely range ±{variancePct}%: {formatPrice(low, estimate.currency)} –{' '}
        {formatPrice(high, estimate.currency)}
      </Text>
      <Text style={styles.meta}>{formatPKRCompact(estimate.grandTotal)}</Text>
      {q.floorAreaSqm > 0 ? (
        <Text style={styles.meta}>
          ≈ {formatPKR(estimate.grandTotal / (q.floorAreaSqm * 10.7639))} / sq ft (sample)
        </Text>
      ) : null}

      <View style={styles.summary}>
        <Text style={styles.sectionInline}>Cost groups</Text>
        <Text style={styles.meta}>
          {scopes.structure} {formatPrice(estimate.structureSubtotal ?? 0, estimate.currency)}
        </Text>
        <Text style={styles.meta}>
          {scopes.interior} {formatPrice(estimate.interiorSubtotal ?? 0, estimate.currency)}
        </Text>
        <Text style={styles.meta}>
          {scopes.exterior} {formatPrice(estimate.exteriorSubtotal ?? 0, estimate.currency)}
        </Text>
        <Text style={styles.meta}>
          {scopes.labour} {formatPrice(estimate.laborSubtotal, estimate.currency)}
        </Text>
        <Text style={styles.meta}>
          Additional {formatPrice(estimate.additionalCharges, estimate.currency)}
        </Text>
      </View>

      <View style={styles.summary}>
        <Text style={styles.sectionInline}>Quantities from walls</Text>
        <Text style={styles.meta}>
          Floor {q.floorAreaSqm.toFixed(1)} m² · Gross walls {q.wallAreaGrossSqm.toFixed(1)} m² ·
          Net {q.wallAreaNetSqm.toFixed(1)} m²
        </Text>
        <Text style={styles.meta}>
          Exterior walls {q.exteriorWallAreaSqm.toFixed(1)} m² · Doors {q.doors} · Windows{' '}
          {q.windows}
        </Text>
        <Text style={styles.meta}>
          {qtyLabels.brick} ~{q.brickCount.toLocaleString()} · {qtyLabels.cement} ~{q.cementBags} ·{' '}
          {qtyLabels.sand} ~{q.sandCft}
        </Text>
        <Text style={styles.meta}>
          {qtyLabels.aggregate} ~{(q.bajriCft ?? 0).toLocaleString()} · {qtyLabels.steel} ~
          {(q.steelKg ?? 0).toLocaleString()}
        </Text>
      </View>

      {GROUP_ORDER.map((group) => {
        const lines = materialGroups[group] ?? [];
        if (!lines.length) return null;
        return (
          <View key={group}>
            <Text style={styles.section}>{groupLabel(group)}</Text>
            {lines.map((line) => (
              <View key={line.id} style={styles.line}>
                <Text style={styles.lineTitle}>{line.name}</Text>
                <Text style={styles.meta}>
                  {line.quantity} {line.unit} × {line.unitPrice} = {line.total} · sample
                </Text>
              </View>
            ))}
          </View>
        );
      })}

      <SecondaryButton
        label="Edit material lines"
        onPress={() => router.push(routes.estimateMaterials(estimate.id))}
      />

      <Text style={styles.section}>Labour</Text>
      {GROUP_ORDER.map((group) => {
        const lines = laborByGroup[group] ?? [];
        if (!lines.length) return null;
        return lines.map((line) => (
          <View key={line.id} style={styles.line}>
            <Text style={styles.lineTitle}>
              {line.description}
              <Text style={styles.meta}> · {group}</Text>
            </Text>
            <Text style={styles.meta}>
              {line.hours}h × {line.hourlyRate} = {line.total} · sample
            </Text>
          </View>
        ));
      })}

      <SecondaryButton
        label="Edit labour"
        onPress={() => router.push(routes.estimateLabor(estimate.id))}
      />

      <View style={styles.summary}>
        <Text style={styles.lineTitle}>
          Total {formatPrice(estimate.grandTotal, estimate.currency)}
        </Text>
        {estimate.notes ? <Text style={styles.meta}>{estimate.notes}</Text> : null}
      </View>

      <View style={[styles.summary, { backgroundColor: colors.warningSurface }]}>
        <Text style={styles.sectionInline}>Assumptions</Text>
        <Text style={styles.meta}>Wastage {estimate.wastagePercent}% · sample unit rates</Text>
        <Text style={styles.meta}>{estimate.notes || 'Not a contractor quote.'}</Text>
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          label="Export PDF"
          loading={pdfBusy}
          onPress={() => {
            setPdfBusy(true);
            void shareEstimatePdf(estimate, {
              countryLabel: estimate.countryLabel,
              tier: estimate.qualityTier,
            })
              .catch((error) => {
                showToast({
                  title: 'PDF failed',
                  message: getUserFacingErrorMessage(error),
                  tone: 'error',
                });
              })
              .finally(() => setPdfBusy(false));
          }}
        />
        {features.contractors ? (
          <SecondaryButton
            label="Get contractor quotes"
            onPress={() => router.push(routes.contractorQuote(estimate.id))}
          />
        ) : null}
        {features.budgetTracker ? (
          <SecondaryButton
            label="Open budget tracker"
            onPress={() => router.push(routes.budgetTracker(estimate.projectId))}
          />
        ) : null}
        <SecondaryButton
          label="Share text (WhatsApp)"
          onPress={() => void Share.share({ message: reportText, title: estimate.title })}
        />
        <SecondaryButton label="Delete estimate" onPress={() => setConfirmDelete(true)} />
      </View>

      <ConfirmationModal
        visible={confirmDelete}
        title="Delete estimate?"
        message="This removes the local estimate report."
        confirmLabel="Delete"
        destructive
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          void deleteEstimate(estimate.id).then(() => {
            setConfirmDelete(false);
            showToast({ title: 'Estimate deleted', tone: 'success' });
            router.replace(routes.estimatesIndex);
          });
        }}
      />
    </Screen>
  );
}

function groupMaterials(estimate: RenovationEstimate) {
  const map: Partial<Record<EstimateLineCategory, typeof estimate.materials>> = {};
  for (const line of estimate.materials) {
    const key = (line.group ?? 'Other') as EstimateLineCategory;
    map[key] = [...(map[key] ?? []), line];
  }
  return map;
}

function groupLabor(estimate: RenovationEstimate) {
  const map: Partial<Record<EstimateLineCategory, typeof estimate.labor>> = {};
  for (const line of estimate.labor) {
    const key = (line.group ?? 'Labour') as EstimateLineCategory;
    map[key] = [...(map[key] ?? []), line];
  }
  return map;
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
  bannerTitle: { ...typography.h3 },
  bannerBody: { ...typography.bodySmall },
  title: { ...typography.h1 },
  total: { ...typography.h2, color: colors.primaryDark, marginVertical: spacing.sm },
  section: { ...typography.h3, marginTop: spacing.xl, marginBottom: spacing.sm },
  sectionInline: { ...typography.h3, marginBottom: spacing.xs },
  line: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
    gap: 2,
  },
  lineTitle: { ...typography.label },
  meta: { ...typography.bodySmall },
  summary: {
    marginTop: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.xs,
  },
  actions: { gap: spacing.sm, marginTop: spacing.xl, marginBottom: spacing['3xl'] },
});
