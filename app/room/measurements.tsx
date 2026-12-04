import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  Badge,
  EmptyState,
  FilterChips,
  PrimaryButton,
  RoomFloorPlan,
  Screen,
  SecondaryButton,
  TextInput,
} from '@/components';
import { useProjectStore, useToastStore } from '@/store';
import type { LinearUnit, MeasurementSet, OpeningMeasurement } from '@/types/measurement';
import { colors, radius, spacing, typography } from '@/theme';
import { createId } from '@/utils/id';
import {
  calculateNetWallArea,
  calculateRectangleArea,
  calculateWallArea,
  formatArea,
  formatLinear,
  fromMetres,
  toMetres,
} from '@/utils/measurements';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function MeasurementsScreen() {
  const { projectId, roomId } = useLocalSearchParams<{ projectId: string; roomId: string }>();
  const getProject = useProjectStore((s) => s.getProject);
  const updateRoom = useProjectStore((s) => s.updateRoom);
  const showToast = useToastStore((s) => s.showToast);

  const project = useMemo(
    () => (projectId ? getProject(projectId) : undefined),
    [getProject, projectId],
  );
  const room = project?.rooms.find((r) => r.id === roomId);
  const measurements = room?.measurements;

  const [unit, setUnit] = useState<LinearUnit>(measurements?.displayUnit ?? 'm');
  const [width, setWidth] = useState(
    measurements ? String(fromMetres(measurements.wallWidth, unit).toFixed(2)) : '',
  );
  const [length, setLength] = useState(room ? String(room.length) : '');
  const [height, setHeight] = useState(
    measurements ? String(fromMetres(measurements.wallHeight, unit).toFixed(2)) : '',
  );
  const [openings, setOpenings] = useState<OpeningMeasurement[]>(measurements?.openings ?? []);
  const [openingType, setOpeningType] = useState<'door' | 'window'>('door');
  const [openingW, setOpeningW] = useState('0.9');
  const [openingH, setOpeningH] = useState('2.1');
  const [exporting, setExporting] = useState(false);

  if (!project || !room || !measurements) {
    return (
      <Screen>
        <EmptyState title="No measurements" message="Add a room first." />
      </Screen>
    );
  }

  const widthM = toMetres(Number(width), unit);
  const lengthM = toMetres(Number(length), unit);
  const heightM = toMetres(Number(height), unit);

  const addOpening = () => {
    const w = Number(openingW);
    const h = Number(openingH);
    if (![w, h].every((v) => Number.isFinite(v) && v > 0)) {
      showToast({
        title: 'Invalid opening',
        message: 'Enter positive width and height in metres.',
        tone: 'error',
      });
      return;
    }
    if (w >= widthM || h >= heightM) {
      showToast({
        title: 'Opening too large',
        message: 'Door/window must be smaller than the wall width and height.',
        tone: 'warning',
      });
      return;
    }
    setOpenings((prev) => [
      ...prev,
      {
        id: createId('open'),
        type: openingType,
        width: w,
        height: h,
        source: 'manual',
        confidence: 1,
        status: 'verified',
      },
    ]);
  };

  const saveVerified = async () => {
    if (![widthM, lengthM, heightM].every((v) => Number.isFinite(v) && v > 0)) {
      showToast({
        title: 'Check dimensions',
        message: 'Width, length, and height must be positive numbers.',
        tone: 'error',
      });
      return;
    }

    const floorArea = calculateRectangleArea(widthM, lengthM);
    const wallArea = calculateNetWallArea(
      calculateWallArea(widthM, lengthM, heightM),
      openings,
    );

    const next: MeasurementSet = {
      ...measurements,
      wallWidth: widthM,
      wallLength: lengthM,
      wallHeight: heightM,
      floorArea,
      ceilingArea: floorArea,
      wallArea,
      displayUnit: unit,
      verified: true,
      updatedAt: new Date().toISOString(),
      openings,
      items: measurements.items.map((item) => {
        if (item.label.toLowerCase().includes('width')) {
          return { ...item, verifiedValue: widthM, status: 'verified', source: 'manual', confidence: 1 };
        }
        if (item.label.toLowerCase().includes('length')) {
          return { ...item, verifiedValue: lengthM, status: 'verified', source: 'manual', confidence: 1 };
        }
        if (item.label.toLowerCase().includes('height')) {
          return { ...item, verifiedValue: heightM, status: 'verified', source: 'manual', confidence: 1 };
        }
        if (item.label.toLowerCase().includes('floor')) {
          return {
            ...item,
            verifiedValue: floorArea,
            status: 'verified',
            source: 'calculated',
            confidence: 1,
          };
        }
        if (item.label.toLowerCase().includes('wall')) {
          return {
            ...item,
            verifiedValue: wallArea,
            status: 'verified',
            source: 'calculated',
            confidence: 1,
          };
        }
        return item;
      }),
    };

    await updateRoom(project.id, room.id, {
      width: Number(width),
      length: Number(length),
      height: Number(height),
      unit,
      measurements: next,
    });
    showToast({ title: 'Measurements verified', tone: 'success' });
  };

  const exportPlan = async () => {
    setExporting(true);
    try {
      const html = `<!doctype html><html><body style="font-family:sans-serif;padding:24px">
        <h1>AIHomeDecoration floor plan</h1>
        <p>${room.name} · ${widthM.toFixed(2)} × ${lengthM.toFixed(2)} m · sample plan</p>
        <div style="margin:24px auto;width:280px;height:${Math.round(280 * (lengthM / Math.max(widthM, 0.1)))}px;border:4px solid #244A40;position:relative;background:#F7F7F5">
          <div style="position:absolute;top:8px;left:0;right:0;text-align:center">${widthM.toFixed(2)} m</div>
          <div style="position:absolute;left:8px;top:40%">${lengthM.toFixed(2)} m</div>
        </div>
        <p>Openings: ${openings.map((o) => `${o.type} ${o.width}×${o.height}m`).join(', ') || 'none'}</p>
        <p style="color:#6B6B6F">Placeholder export — not a construction drawing.</p>
      </body></html>`;
      const file = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
      } else {
        showToast({ title: 'Plan exported', message: file.uri, tone: 'success' });
      }
    } catch (error) {
      showToast({
        title: 'Export failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setExporting(false);
    }
  };

  return (
    <Screen scroll>
      <View style={styles.row}>
        <Text style={styles.title}>Measurements</Text>
        <Badge
          label={measurements.verified ? 'Verified' : 'Estimated'}
          tone={measurements.verified ? 'success' : 'warning'}
        />
      </View>
      <Text style={styles.lead}>
        Manual entry is the primary path. Verified values feed estimates and the 3D viewer. AR scan
        stays behind a feature flag.
      </Text>

      <FilterChips
        options={[
          { label: 'm', value: 'm' },
          { label: 'cm', value: 'cm' },
          { label: 'ft', value: 'ft' },
          { label: 'in', value: 'in' },
        ]}
        selected={[unit]}
        onChange={(next) => {
          const nextUnit = (next[0] as LinearUnit) ?? 'm';
          setWidth(String(fromMetres(toMetres(Number(width) || 0, unit), nextUnit).toFixed(2)));
          setLength(String(fromMetres(toMetres(Number(length) || 0, unit), nextUnit).toFixed(2)));
          setHeight(String(fromMetres(toMetres(Number(height) || 0, unit), nextUnit).toFixed(2)));
          setUnit(nextUnit);
        }}
      />

      <View style={styles.form}>
        <TextInput
          label={`Width (${unit})`}
          value={width}
          onChangeText={setWidth}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`Length (${unit})`}
          value={length}
          onChangeText={setLength}
          keyboardType="decimal-pad"
        />
        <TextInput
          label={`Height (${unit})`}
          value={height}
          onChangeText={setHeight}
          keyboardType="decimal-pad"
        />
      </View>

      {Number.isFinite(widthM) && Number.isFinite(lengthM) && widthM > 0 && lengthM > 0 ? (
        <RoomFloorPlan widthM={widthM} lengthM={lengthM} openings={openings} />
      ) : null}

      <Text style={styles.cardTitle}>Doors & windows</Text>
      <FilterChips
        options={[
          { label: 'Door', value: 'door' },
          { label: 'Window', value: 'window' },
        ]}
        selected={[openingType]}
        onChange={(next) => setOpeningType((next[0] as 'door' | 'window') ?? 'door')}
      />
      <View style={styles.form}>
        <TextInput
          label="Opening width (m)"
          value={openingW}
          onChangeText={setOpeningW}
          keyboardType="decimal-pad"
        />
        <TextInput
          label="Opening height (m)"
          value={openingH}
          onChangeText={setOpeningH}
          keyboardType="decimal-pad"
        />
      </View>
      <SecondaryButton label="Add opening" onPress={addOpening} />
      {openings.map((o) => (
        <Text key={o.id} style={styles.line}>
          · {o.type} {o.width} × {o.height} m
        </Text>
      ))}

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Calculated areas</Text>
        <Text style={styles.line}>
          Floor {formatArea(calculateRectangleArea(Math.max(widthM, 0), Math.max(lengthM, 0)), 'm2')}
        </Text>
        <Text style={styles.line}>
          Net walls{' '}
          {formatArea(
            calculateNetWallArea(
              calculateWallArea(Math.max(widthM, 0), Math.max(lengthM, 0), Math.max(heightM, 0)),
              openings,
            ),
            'm2',
          )}
        </Text>
      </View>

      <Text style={styles.cardTitle}>Items</Text>
      <View style={styles.stack}>
        {measurements.items.map((item) => (
          <View key={item.id} style={styles.item}>
            <View style={styles.row}>
              <Text style={styles.itemTitle}>{item.label}</Text>
              <Badge
                label={item.status}
                tone={item.status === 'verified' ? 'success' : 'warning'}
              />
            </View>
            <Text style={styles.line}>
              Original:{' '}
              {item.kind === 'area'
                ? formatArea(item.originalValue, 'm2')
                : formatLinear(item.originalValue, 'm')}
            </Text>
            <Text style={styles.line}>
              Verified:{' '}
              {item.kind === 'area'
                ? formatArea(item.verifiedValue, 'm2')
                : formatLinear(item.verifiedValue, 'm')}
            </Text>
          </View>
        ))}
      </View>

      <PrimaryButton label="Save verified measurements" onPress={() => void saveVerified()} />
      <SecondaryButton
        label="Export 2D plan"
        loading={exporting}
        onPress={() => void exportPlan()}
        style={{ marginTop: spacing.sm, marginBottom: spacing['3xl'] }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: { ...typography.h2 },
  lead: { ...typography.bodySmall, marginVertical: spacing.md },
  form: { gap: spacing.md, marginVertical: spacing.lg },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.xs,
    marginVertical: spacing.xl,
  },
  cardTitle: { ...typography.h3, marginTop: spacing.lg, marginBottom: spacing.sm },
  line: { ...typography.bodySmall, marginTop: spacing.xs },
  stack: { gap: spacing.md, marginBottom: spacing.xl },
  item: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
  itemTitle: { ...typography.label },
});
