import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton, SecondaryButton } from '@/components/buttons';
import { ESTIMATE_MARKET_VARIANCE_PERCENT } from '@/constants/estimateVariance';
import { useTheme } from '@/theme';
import type { RenovationEstimate } from '@/types/estimate';
import { formatPrice } from '@/utils/format';

interface RoomCostCardProps {
  estimate: RenovationEstimate;
  onFullEstimate?: () => void;
  onFromPhoto?: () => void;
}

/** Live sample cost breakdown for a room (structure → finishes). */
export function RoomCostCard({ estimate, onFullEstimate, onFromPhoto }: RoomCostCardProps) {
  const { colors, typography, spacing, radius, shadows } = useTheme();
  const q = estimate.quantitySummary;
  const labels = estimate.quantityLabels ?? {
    brick: 'Bricks',
    cement: 'Cement',
    sand: 'Sand',
    aggregate: 'Aggregate',
    steel: 'Steel',
  };
  const scopes = estimate.scopeLabels ?? {
    structure: 'Structure',
    interior: 'Interior',
    exterior: 'Exterior',
    labour: 'Labour',
  };
  const variancePct = estimate.variancePercent ?? ESTIMATE_MARKET_VARIANCE_PERCENT;
  const low = estimate.grandTotalLow ?? estimate.grandTotal * (1 - variancePct / 100);
  const high = estimate.grandTotalHigh ?? estimate.grandTotal * (1 + variancePct / 100);
  const showActions = Boolean(onFullEstimate || onFromPhoto);
  const market = estimate.countryLabel ? `${estimate.countryLabel} rates` : 'Country rates';

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderRadius: radius.lg,
          padding: spacing.lg,
          ...shadows.sm,
        },
      ]}
    >
      <Text style={[typography.headline, { color: colors.textPrimary }]}>
        Estimated room cost
      </Text>
      <Text style={[typography.footnote, { color: colors.textSecondary, marginTop: 4 }]}>
        {market} · sample pricing only — not a contractor quote.
      </Text>

      <Text
        style={[typography.title2, { color: colors.accent, marginTop: spacing.md }]}
        accessibilityLabel={`Estimated total ${estimate.grandTotal}`}
      >
        {formatPrice(estimate.grandTotal, estimate.currency)}
      </Text>
      <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
        Likely range ±{variancePct}%:{' '}
        {formatPrice(low, estimate.currency)} – {formatPrice(high, estimate.currency)}
      </Text>

      <View style={[styles.grid, { marginTop: spacing.md }]}>
        <Row label={scopes.structure} value={formatPrice(estimate.structureSubtotal, estimate.currency)} />
        <Row label={scopes.interior} value={formatPrice(estimate.interiorSubtotal, estimate.currency)} />
        <Row label={scopes.exterior} value={formatPrice(estimate.exteriorSubtotal, estimate.currency)} />
        <Row label={scopes.labour} value={formatPrice(estimate.laborSubtotal, estimate.currency)} />
      </View>

      <View style={[styles.metaBox, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>
          Walls {q.wallAreaGrossSqm.toFixed(1)} m² · {labels.brick} ~{q.brickCount.toLocaleString()} ·{' '}
          {labels.cement} ~{q.cementBags} · {labels.sand} ~{q.sandCft}
        </Text>
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4 }]}>
          {labels.aggregate} ~{(q.bajriCft ?? 0).toLocaleString()} · {labels.steel} ~
          {(q.steelKg ?? 0).toLocaleString()} · Doors {q.doors} · Windows {q.windows} · Floor{' '}
          {q.floorAreaSqm.toFixed(1)} m²
        </Text>
      </View>

      {showActions ? (
        <View style={{ gap: spacing.sm, marginTop: spacing.lg }}>
          {onFullEstimate ? (
            <PrimaryButton label="Create full estimate" onPress={onFullEstimate} />
          ) : null}
          {onFromPhoto ? (
            <SecondaryButton label="Estimate from room photo" onPress={onFromPhoto} />
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  const { colors, typography } = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[typography.subhead, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[typography.subhead, { color: colors.textPrimary, fontWeight: '600' }]}>
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  grid: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaBox: {
    marginTop: 12,
    padding: 12,
  },
});
