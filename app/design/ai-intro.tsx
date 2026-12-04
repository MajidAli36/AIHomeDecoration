import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  BottomSheet,
  FilterChips,
  PaywallSheet,
  PrimaryButton,
  Screen,
  SecondaryButton,
  SelectInput,
  TextInput,
} from '@/components';
import { routes } from '@/constants/routes';
import { aiDesignService } from '@/services/ai';
import { useDesignStore, useProjectStore, useStyleStore, useToastStore } from '@/store';
import type { AiBudgetLevel } from '@/types/design';
import { colors, radius, spacing, typography } from '@/theme';

const BUDGET_OPTIONS = [
  { label: 'Economy', value: 'economy' },
  { label: 'Standard', value: 'standard' },
  { label: 'Premium', value: 'premium' },
];

const COLOR_PRESETS = [
  { label: 'Warm neutrals', value: 'Warm neutrals' },
  { label: 'Cool greys', value: 'Cool greys' },
  { label: 'Greens', value: 'Greens' },
  { label: 'Wood tones', value: 'Wood tones' },
];

export default function AiIntroScreen() {
  const params = useLocalSearchParams<{ projectId?: string; roomId?: string }>();
  const projects = useProjectStore((s) => s.projects);
  const hydrateProjects = useProjectStore((s) => s.hydrate);
  const stylesList = useStyleStore((s) => s.styles);
  const selectedStyleId = useStyleStore((s) => s.selectedStyleId);
  const selectStyle = useStyleStore((s) => s.selectStyle);
  const hydrateStyles = useStyleStore((s) => s.hydrate);
  const hydrateDesigns = useDesignStore((s) => s.hydrate);
  const creditBalance = useDesignStore((s) => s.creditBalance);
  const showToast = useToastStore((s) => s.showToast);

  const [projectId, setProjectId] = useState(params.projectId ?? '');
  const [roomId, setRoomId] = useState(params.roomId ?? '');
  const [photoUri, setPhotoUri] = useState('');
  const [prompt, setPrompt] = useState('');
  const [budgetLevel, setBudgetLevel] = useState<AiBudgetLevel>('standard');
  const [keepFurniture, setKeepFurniture] = useState(true);
  const [colorsSelected, setColorsSelected] = useState<string[]>(['Warm neutrals']);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [projectSheet, setProjectSheet] = useState(false);
  const [roomSheet, setRoomSheet] = useState(false);
  const [styleSheet, setStyleSheet] = useState(false);
  const [photoSheet, setPhotoSheet] = useState(false);

  useEffect(() => {
    void hydrateProjects();
    void hydrateStyles();
    void hydrateDesigns();
  }, [hydrateDesigns, hydrateProjects, hydrateStyles]);

  const project = useMemo(
    () => projects.find((p) => p.id === projectId),
    [projectId, projects],
  );
  const room = project?.rooms.find((r) => r.id === roomId);
  const style = stylesList.find((s) => s.id === selectedStyleId) ?? stylesList[0];
  const creditCost = aiDesignService.estimateCredits({ budgetLevel });

  useEffect(() => {
    if (!projectId && projects[0]) {
      setProjectId(projects[0].id);
    }
  }, [projectId, projects]);

  useEffect(() => {
    if (project && !roomId && project.rooms[0]) {
      setRoomId(project.rooms[0].id);
    }
  }, [project, roomId]);

  useEffect(() => {
    if (room?.photos[0] && !photoUri) {
      setPhotoUri(room.photos[0].uri);
    }
  }, [photoUri, room]);

  useEffect(() => {
    if (!selectedStyleId && stylesList[0]) {
      selectStyle(stylesList[0].id);
    }
  }, [selectStyle, selectedStyleId, stylesList]);

  const continueGenerate = () => {
    if (!project || !room || !style || !photoUri) {
      showToast({
        title: 'Missing details',
        message: 'Select a project, room, photo, and style.',
        tone: 'warning',
      });
      return;
    }
    if (creditBalance < creditCost) {
      setPaywallOpen(true);
      return;
    }
    router.push({
      pathname: '/design/ai-generate',
      params: {
        projectId: project.id,
        roomId: room.id,
        styleId: style.id,
        styleName: style.name,
        photoUri,
        prompt,
        creditCost: String(creditCost),
        budgetLevel,
        keepFurniture: keepFurniture ? '1' : '0',
        colors: colorsSelected.join('|'),
      },
    } as never);
  };

  return (
    <Screen scroll>
      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Simulated AI generation</Text>
        <Text style={styles.bannerBody}>
          Providers are never called from this app. Results are mock images until a backend exists.
        </Text>
      </View>

      <Text style={styles.credits}>
        Credits: {creditBalance} · This run costs {creditCost}
        {creditBalance < creditCost ? ' · Not enough credits' : ''}
      </Text>

      <View style={styles.form}>
        <SelectInput
          label="Project"
          value={project?.title ?? null}
          options={projects.map((p) => ({ label: p.title, value: p.title }))}
          onPress={() => setProjectSheet(true)}
          placeholder="Select project"
        />
        <SelectInput
          label="Room"
          value={room?.name ?? null}
          options={(project?.rooms ?? []).map((r) => ({ label: r.name, value: r.name }))}
          onPress={() => setRoomSheet(true)}
          placeholder="Select room"
        />
        <SelectInput
          label="Room photo"
          value={photoUri ? 'Photo selected' : null}
          options={[]}
          onPress={() => setPhotoSheet(true)}
          placeholder="Select a photo"
        />
        <SelectInput
          label="Design style"
          value={style?.name ?? null}
          options={stylesList.map((s) => ({ label: s.name, value: s.name }))}
          onPress={() => setStyleSheet(true)}
        />

        <View>
          <Text style={styles.fieldLabel}>Budget level</Text>
          <FilterChips
            options={BUDGET_OPTIONS}
            selected={[budgetLevel]}
            onChange={(next) => {
              const value = (next[0] as AiBudgetLevel | undefined) ?? 'standard';
              setBudgetLevel(value);
            }}
          />
        </View>

        <Pressable
          onPress={() => setKeepFurniture((v) => !v)}
          style={[styles.toggle, keepFurniture && styles.toggleOn]}
        >
          <Text style={styles.toggleTitle}>Keep existing furniture</Text>
          <Text style={styles.toggleMeta}>{keepFurniture ? 'On' : 'Off'}</Text>
        </Pressable>

        <View>
          <Text style={styles.fieldLabel}>Keep colour feel</Text>
          <FilterChips
            options={COLOR_PRESETS}
            selected={colorsSelected}
            onChange={setColorsSelected}
            multi
          />
        </View>

        <TextInput
          label="Optional instructions"
          value={prompt}
          onChangeText={setPrompt}
          placeholder="Warmer lighting, hide clutter…"
          multiline
          style={{ minHeight: 90, textAlignVertical: 'top' }}
        />
      </View>

      <PrimaryButton
        label={creditBalance < creditCost ? 'Get credits to continue' : 'Review & generate'}
        onPress={continueGenerate}
      />
      <SecondaryButton
        label="Browse styles"
        onPress={() => router.push(routes.exploreTab)}
        style={{ marginTop: spacing.sm }}
      />

      <PaywallSheet visible={paywallOpen} onClose={() => setPaywallOpen(false)} />

      <BottomSheet visible={projectSheet} title="Project" onClose={() => setProjectSheet(false)}>
        {projects.map((item) => (
          <PrimaryButton
            key={item.id}
            label={item.title}
            onPress={() => {
              setProjectId(item.id);
              setRoomId(item.rooms[0]?.id ?? '');
              setPhotoUri(item.rooms[0]?.photos[0]?.uri ?? '');
              setProjectSheet(false);
            }}
            style={{ marginBottom: spacing.sm }}
          />
        ))}
      </BottomSheet>

      <BottomSheet visible={roomSheet} title="Room" onClose={() => setRoomSheet(false)}>
        {(project?.rooms ?? []).map((item) => (
          <PrimaryButton
            key={item.id}
            label={item.name}
            onPress={() => {
              setRoomId(item.id);
              setPhotoUri(item.photos[0]?.uri ?? '');
              setRoomSheet(false);
            }}
            style={{ marginBottom: spacing.sm }}
          />
        ))}
      </BottomSheet>

      <BottomSheet visible={styleSheet} title="Style" onClose={() => setStyleSheet(false)}>
        {stylesList.map((item) => (
          <PrimaryButton
            key={item.id}
            label={item.name}
            onPress={() => {
              selectStyle(item.id);
              setStyleSheet(false);
            }}
            style={{ marginBottom: spacing.sm }}
          />
        ))}
      </BottomSheet>

      <BottomSheet visible={photoSheet} title="Room photo" onClose={() => setPhotoSheet(false)}>
        {(room?.photos ?? []).length === 0 ? (
          <Text style={styles.bannerBody}>No photos on this room yet.</Text>
        ) : (
          room?.photos.map((photo, index) => (
            <PrimaryButton
              key={photo.id}
              label={`Photo ${index + 1} (${photo.source})`}
              onPress={() => {
                setPhotoUri(photo.uri);
                setPhotoSheet(false);
              }}
              style={{ marginBottom: spacing.sm }}
            />
          ))
        )}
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
  bannerTitle: {
    ...typography.h3,
    color: colors.warning,
  },
  bannerBody: {
    ...typography.bodySmall,
  },
  credits: {
    ...typography.label,
    color: colors.primaryDark,
    marginBottom: spacing.lg,
  },
  form: {
    gap: spacing.lg,
    marginBottom: spacing.xl,
  },
  fieldLabel: {
    ...typography.label,
    marginBottom: spacing.sm,
  },
  toggle: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  toggleOn: {
    borderColor: colors.primaryDark,
    backgroundColor: colors.primaryLight,
  },
  toggleTitle: {
    ...typography.body,
    color: colors.textPrimary,
  },
  toggleMeta: {
    ...typography.label,
    color: colors.primaryDark,
  },
});
