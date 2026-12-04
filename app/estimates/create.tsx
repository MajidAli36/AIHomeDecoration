import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  FilterChips,
  LoadingState,
  PrimaryButton,
  RoomCostCard,
  Screen,
  TextInput,
} from '@/components';
import { ESTIMATE_MARKET_VARIANCE_PERCENT, marketVarianceBand } from '@/constants/estimateVariance';
import { SAMPLE_RATES_PKR } from '@/constants/sampleRates';
import { routes } from '@/constants/routes';
import { estimatesService } from '@/services/estimates';
import {
  useEstimateStore,
  usePreferencesStore,
  useProjectStore,
  useToastStore,
} from '@/store';
import type { EstimateCurrency, EstimateQualityTier } from '@/types/estimate';
import type { CountryCode } from '@/types/preferences';
import { colors, radius, spacing, typography } from '@/theme';
import { buildRenovationEstimate } from '@/utils/estimates';
import { getUserFacingErrorMessage } from '@/utils/errors';
import { formatDate } from '@/utils/format';
import { toMetres } from '@/utils/measurements';

const TIER_OPTIONS = [
  { label: 'Economy', value: 'economy' },
  { label: 'Standard', value: 'standard' },
  { label: 'Premium', value: 'premium' },
] as const;

export default function CreateEstimateScreen() {
  const { projectId, roomId } = useLocalSearchParams<{ projectId: string; roomId: string }>();
  const getProject = useProjectStore((s) => s.getProject);
  const projectsStatus = useProjectStore((s) => s.status);
  const hydrateProjects = useProjectStore((s) => s.hydrate);
  const createEstimate = useEstimateStore((s) => s.createEstimate);
  const preferences = usePreferencesStore((s) => s.preferences);
  const hydratePrefs = usePreferencesStore((s) => s.hydrate);
  const showToast = useToastStore((s) => s.showToast);

  useFocusEffect(
    useCallback(() => {
      void hydrateProjects();
      void hydratePrefs();
    }, [hydratePrefs, hydrateProjects]),
  );

  const project = useMemo(
    () => (projectId ? getProject(projectId) : undefined),
    [getProject, projectId],
  );
  const room = project?.rooms.find((r) => r.id === roomId);

  const countryCode = (preferences?.countryCode ?? 'PK') as CountryCode;
  const [rateCard, setRateCard] = useState(() => estimatesService.getRateCard(countryCode));
  const rates = SAMPLE_RATES_PKR;
  const scopeOptions = [
    { label: rateCard.scopeLabels.structure, value: 'structure' },
    { label: rateCard.scopeLabels.interior, value: 'interior' },
    { label: rateCard.scopeLabels.exterior, value: 'exterior' },
  ];

  const [title, setTitle] = useState(room ? `${room.name} renovation` : 'Room estimate');
  const [currency, setCurrency] = useState<EstimateCurrency>(
    preferences?.currency ?? rateCard.currency,
  );
  const [scope, setScope] = useState<string[]>(['structure', 'interior', 'exterior']);
  const [tier, setTier] = useState<EstimateQualityTier>('standard');
  const [contingency, setContingency] = useState('10');

  const pickRate = (id: string, fallback: number) => {
    const line = rateCard.rates.find((r) => r.id === id);
    if (!line) return fallback;
    return line[tier];
  };
  const rateLabel = (id: string, fallback: string) =>
    rateCard.rates.find((r) => r.id === id)?.name ?? fallback;
  const rateUnit = (id: string, fallback: string) =>
    rateCard.rates.find((r) => r.id === id)?.unit ?? fallback;

  const [wastage, setWastage] = useState(String(rates.wastagePercent));
  const [curtainFullness, setCurtainFullness] = useState('2');
  const [paintPrice, setPaintPrice] = useState(String(rates.wallPaintPerLitre));
  const [tilePrice, setTilePrice] = useState(String(rates.floorTilePerSqm));
  const [ceilingPrice, setCeilingPrice] = useState(String(rates.ceilingPerSqm));
  const [wallpaperPrice, setWallpaperPrice] = useState(String(rates.wallpaperPerRoll));
  const [skirtingPrice, setSkirtingPrice] = useState(String(rates.skirtingPerMeter));
  const [curtainPrice, setCurtainPrice] = useState(String(rates.curtainPerMeterWidth));
  const [brickPrice, setBrickPrice] = useState(String(rates.brickPerPiece));
  const [cementPrice, setCementPrice] = useState(String(rates.cementBag));
  const [sandPrice, setSandPrice] = useState(String(rates.sandCft));
  const [bajriPrice, setBajriPrice] = useState(String(rates.aggregateCft));
  const [steelPrice, setSteelPrice] = useState(String(rates.steelKg));
  const [exteriorPaintPrice, setExteriorPaintPrice] = useState(
    String(rates.exteriorPaintPerLitre),
  );
  const [laborRate, setLaborRate] = useState(String(rates.laborFinisherPerHour));
  const [laborHours, setLaborHours] = useState('40');
  const [additional, setAdditional] = useState(String(rates.additionalCharges));
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setCurrency(preferences?.currency ?? rateCard.currency);
  }, [preferences?.currency, rateCard.currency]);

  useEffect(() => {
    void estimatesService.prefetchRateCard(countryCode).then(setRateCard);
  }, [countryCode]);

  useEffect(() => {
    setBrickPrice(String(pickRate('brick', rates.brickPerPiece)));
    setCementPrice(String(pickRate('cement', rates.cementBag)));
    setSandPrice(String(pickRate('sand', rates.sandCft)));
    setBajriPrice(String(pickRate('bajri', rates.aggregateCft)));
    setSteelPrice(String(pickRate('steel_g60', pickRate('steel_g40', rates.steelKg))));
    setPaintPrice(String(pickRate('wall_paint', rates.wallPaintPerLitre)));
    setTilePrice(String(pickRate('floor_tile', rates.floorTilePerSqm)));
    setCeilingPrice(String(pickRate('ceiling', rates.ceilingPerSqm)));
    setWallpaperPrice(String(pickRate('wallpaper', rates.wallpaperPerRoll)));
    setSkirtingPrice(String(pickRate('skirting', rates.skirtingPerMeter)));
    setCurtainPrice(String(pickRate('curtain', rates.curtainPerMeterWidth)));
    setExteriorPaintPrice(String(pickRate('exterior_paint', rates.exteriorPaintPerLitre)));
    setLaborRate(String(pickRate('labour_finisher', rates.laborFinisherPerHour)));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional country/tier rate sync
  }, [tier, countryCode, rateCard]);

  if (projectsStatus === 'idle' || projectsStatus === 'loading') {
    return <LoadingState fullScreen message="Loading room…" />;
  }

  if (!project || !room) {
    return (
      <Screen>
        <EmptyState title="Room not found" actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  const openings = room.measurements?.openings ?? [];
  const doors = openings
    .filter((o) => o.type === 'door')
    .map((d) => ({ width: d.width, height: d.height }));
  const windows = openings
    .filter((o) => o.type === 'window')
    .map((w) => ({ width: w.width, height: w.height }));
  const doorOpenings = doors.length ? doors : [{ width: 0.9, height: 2.1 }];
  const windowOpenings = windows.length ? windows : [{ width: 1.2, height: 1.4 }];

  const widthM = toMetres(room.width, room.unit);
  const lengthM = toMetres(room.length, room.unit);
  const heightM = toMetres(room.height, room.unit);

  const includeStructure = scope.includes('structure');
  const includeInterior = scope.includes('interior');
  const includeExterior = scope.includes('exterior');

  const baseAdditional = Number(additional) || 0;
  const contingencyPct = Math.min(25, Math.max(0, Number(contingency) || 0));

  const previewBase = buildRenovationEstimate({
    projectId: project.id,
    roomId: room.id,
    title,
    currency,
    countryCode,
    qualityTier: tier,
    roomWidthM: widthM,
    roomLengthM: lengthM,
    roomHeightM: heightM,
    doorOpenings,
    windowOpenings,
    wastagePercent: Number(wastage) || 0,
    curtainFullness: Number(curtainFullness) || 1,
    wallPaintPricePerLitre: Number(paintPrice) || 0,
    paintCoverageSqmPerLitre: rates.paintCoverageSqmPerLitre,
    wallpaperPricePerRoll: Number(wallpaperPrice) || 0,
    wallpaperCoverageSqmPerRoll: rates.wallpaperCoverageSqmPerRoll,
    floorTilePricePerSqm: Number(tilePrice) || 0,
    ceilingPricePerSqm: Number(ceilingPrice) || 0,
    skirtingPricePerMeter: Number(skirtingPrice) || 0,
    curtainPricePerMeterWidth: Number(curtainPrice) || 0,
    brickPrice: Number(brickPrice) || rates.brickPerPiece,
    cementBagPrice: Number(cementPrice) || rates.cementBag,
    sandCftPrice: Number(sandPrice) || rates.sandCft,
    bajriCftPrice: Number(bajriPrice) || rates.aggregateCft,
    steelKgPrice: Number(steelPrice) || rates.steelKg,
    exteriorPaintPricePerLitre: Number(exteriorPaintPrice) || rates.exteriorPaintPerLitre,
    laborHourlyRate: Number(laborRate) || 0,
    laborHours: Number(laborHours) || 0,
    additionalCharges: 0,
    includeStructure,
    includeInterior,
    includeExterior,
  });
  const contingencyAmount = Math.round(
    ((previewBase.materialSubtotal + previewBase.laborSubtotal) * contingencyPct) / 100,
  );
  const grandTotal =
    previewBase.materialSubtotal +
    previewBase.laborSubtotal +
    baseAdditional +
    contingencyAmount;
  const variance = marketVarianceBand(grandTotal, ESTIMATE_MARKET_VARIANCE_PERCENT);
  const livePreview = {
    ...previewBase,
    additionalCharges: baseAdditional + contingencyAmount,
    grandTotal,
    variancePercent: variance.percent,
    grandTotalLow: variance.low,
    grandTotalHigh: variance.high,
  };

  const onCreate = async () => {
    if (!scope.length) {
      showToast({
        title: 'Select at least one scope',
        message: `${rateCard.scopeLabels.structure}, ${rateCard.scopeLabels.interior}, or ${rateCard.scopeLabels.exterior}.`,
        tone: 'error',
      });
      return;
    }
    setBusy(true);
    try {
      const estimate = await createEstimate({
        projectId: project.id,
        roomId: room.id,
        title,
        currency,
        countryCode,
        qualityTier: tier,
        roomWidthM: widthM,
        roomLengthM: lengthM,
        roomHeightM: heightM,
        doorOpenings,
        windowOpenings,
        wastagePercent: Number(wastage) || 0,
        curtainFullness: Number(curtainFullness) || 1,
        wallPaintPricePerLitre: Number(paintPrice) || 0,
        paintCoverageSqmPerLitre: rates.paintCoverageSqmPerLitre,
        wallpaperPricePerRoll: Number(wallpaperPrice) || 0,
        wallpaperCoverageSqmPerRoll: rates.wallpaperCoverageSqmPerRoll,
        floorTilePricePerSqm: Number(tilePrice) || 0,
        ceilingPricePerSqm: Number(ceilingPrice) || 0,
        skirtingPricePerMeter: Number(skirtingPrice) || 0,
        curtainPricePerMeterWidth: Number(curtainPrice) || 0,
        brickPrice: Number(brickPrice) || rates.brickPerPiece,
        cementBagPrice: Number(cementPrice) || rates.cementBag,
        sandCftPrice: Number(sandPrice) || rates.sandCft,
        bajriCftPrice: Number(bajriPrice) || rates.aggregateCft,
        steelKgPrice: Number(steelPrice) || rates.steelKg,
        exteriorPaintPricePerLitre: Number(exteriorPaintPrice) || rates.exteriorPaintPerLitre,
        laborHourlyRate: Number(laborRate) || 0,
        laborHours: Number(laborHours) || 0,
        additionalCharges: livePreview.additionalCharges,
        includeStructure,
        includeInterior,
        includeExterior,
        notes: `${rateCard.countryLabel} country rates · ${tier} · contingency ${contingencyPct}% · ±${ESTIMATE_MARKET_VARIANCE_PERCENT}% market band · updated ${formatDate(rateCard.lastUpdated)}. Not a contractor quote.`,
      });
      showToast({ title: 'Estimate saved', tone: 'success' });
      router.replace(routes.estimateDetails(estimate.id));
    } catch (error) {
      showToast({
        title: 'Could not create estimate',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <View style={[styles.banner, { backgroundColor: colors.warningSurface }]}>
        <Text style={styles.bannerTitle}>{rateCard.countryLabel} market rates</Text>
        <Text style={styles.bannerBody}>
          Country book in {rateCard.currency} · last updated {formatDate(rateCard.lastUpdated)}.
          Material names follow {rateCard.countryLabel} trade wording. Final total includes a ±
          {ESTIMATE_MARKET_VARIANCE_PERCENT}% planning band vs local quotes.
          {rateCard.sourceNote ? ` ${rateCard.sourceNote}` : ''}
        </Text>
      </View>

      <RoomCostCard estimate={livePreview} />

      <TextInput label="Title" value={title} onChangeText={setTitle} />
      <Text style={styles.label}>Quality tier</Text>
      <FilterChips
        options={[...TIER_OPTIONS]}
        selected={[tier]}
        onChange={(next) => setTier((next[0] as EstimateQualityTier) ?? 'standard')}
      />
      <Text style={styles.label}>Currency</Text>
      <FilterChips
        options={[
          { label: 'PKR', value: 'PKR' },
          { label: 'USD', value: 'USD' },
          { label: 'AED', value: 'AED' },
          { label: 'GBP', value: 'GBP' },
        ]}
        selected={[currency]}
        onChange={(next) => setCurrency((next[0] as EstimateCurrency) ?? rateCard.currency)}
      />

      <Text style={styles.label}>Include in estimate</Text>
      <FilterChips multi options={scopeOptions} selected={scope} onChange={setScope} />

      <View style={styles.form}>
        <Text style={styles.groupLabel}>{rateCard.scopeLabels.structure}</Text>
        <TextInput
          label={`${rateLabel('brick', 'Brick')} / ${rateUnit('brick', 'pcs')}`}
          value={brickPrice}
          onChangeText={setBrickPrice}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`${rateLabel('cement', 'Cement')} / ${rateUnit('cement', 'bag')}`}
          value={cementPrice}
          onChangeText={setCementPrice}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`${rateLabel('sand', 'Sand')} / ${rateUnit('sand', 'cft')}`}
          value={sandPrice}
          onChangeText={setSandPrice}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`${rateLabel('bajri', rateCard.quantityLabels.aggregate)} / ${rateUnit('bajri', 'cft')}`}
          value={bajriPrice}
          onChangeText={setBajriPrice}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`${rateLabel('steel_g60', rateCard.quantityLabels.steel)} / ${rateUnit('steel_g60', 'kg')}`}
          value={steelPrice}
          onChangeText={setSteelPrice}
          keyboardType="decimal-pad"
        />

        <Text style={styles.groupLabel}>{rateCard.scopeLabels.interior}</Text>
        <TextInput
          label={`${rateLabel('wall_paint', 'Paint')} / ${rateUnit('wall_paint', 'litre')}`}
          value={paintPrice}
          onChangeText={setPaintPrice}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`${rateLabel('wallpaper', 'Wallpaper')} / ${rateUnit('wallpaper', 'roll')}`}
          value={wallpaperPrice}
          onChangeText={setWallpaperPrice}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`${rateLabel('floor_tile', 'Floor tiles')} / ${rateUnit('floor_tile', 'sqm')}`}
          value={tilePrice}
          onChangeText={setTilePrice}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`${rateLabel('ceiling', 'Ceiling')} / ${rateUnit('ceiling', 'sqm')}`}
          value={ceilingPrice}
          onChangeText={setCeilingPrice}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`${rateLabel('skirting', 'Skirting')} / ${rateUnit('skirting', 'm')}`}
          value={skirtingPrice}
          onChangeText={setSkirtingPrice}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`${rateLabel('curtain', 'Curtains')} / ${rateUnit('curtain', 'm width')}`}
          value={curtainPrice}
          onChangeText={setCurtainPrice}
          keyboardType="decimal-pad"
        />
        <TextInput
          label="Curtain fullness"
          value={curtainFullness}
          onChangeText={setCurtainFullness}
          keyboardType="decimal-pad"
        />

        <Text style={styles.groupLabel}>{rateCard.scopeLabels.exterior}</Text>
        <TextInput
          label={`${rateLabel('exterior_paint', 'Exterior paint')} / ${rateUnit('exterior_paint', 'litre')}`}
          value={exteriorPaintPrice}
          onChangeText={setExteriorPaintPrice}
          keyboardType="decimal-pad"
        />

        <Text style={styles.groupLabel}>{rateCard.scopeLabels.labour} & extras</Text>
        <TextInput
          label="Wastage %"
          value={wastage}
          onChangeText={setWastage}
          keyboardType="decimal-pad"
        />
        <TextInput
          label="Contingency % (0–25)"
          value={contingency}
          onChangeText={setContingency}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`${rateLabel('labour_finisher', 'Labour')} hourly rate`}
          value={laborRate}
          onChangeText={setLaborRate}
          keyboardType="decimal-pad"
        />
        <TextInput
          label="Labour hours"
          value={laborHours}
          onChangeText={setLaborHours}
          keyboardType="decimal-pad"
        />
        <TextInput
          label="Additional charges"
          value={additional}
          onChangeText={setAdditional}
          keyboardType="decimal-pad"
        />
      </View>

      <PrimaryButton label="Calculate & save" onPress={() => void onCreate()} loading={busy} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.xs,
    marginBottom: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  bannerTitle: { ...typography.h3, color: colors.warning },
  bannerBody: { ...typography.bodySmall },
  label: { ...typography.label, marginTop: spacing.md, marginBottom: spacing.sm },
  groupLabel: {
    ...typography.h3,
    marginTop: spacing.md,
    marginBottom: spacing.xs,
  },
  form: { gap: spacing.md, marginVertical: spacing.lg, paddingBottom: spacing.xl },
});
