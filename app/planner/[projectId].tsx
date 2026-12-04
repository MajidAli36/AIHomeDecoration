import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  FilterChips,
  LoadingState,
  Screen,
  SecondaryButton,
} from '@/components';
import { routes } from '@/constants/routes';
import { usePlannerStore, useProjectStore, useToastStore } from '@/store';
import type { ProjectPhase } from '@/types/planner';
import { colors, radius, spacing, typography } from '@/theme';

const PHASES: ProjectPhase[] = ['Demolition', 'Grey structure', 'Finishing', 'Furnishing'];

export default function PlannerProjectScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const project = useProjectStore((s) => s.getProject(projectId));
  const tasks = usePlannerStore((s) => s.tasks);
  const status = usePlannerStore((s) => s.status);
  const load = usePlannerStore((s) => s.load);
  const toggle = usePlannerStore((s) => s.toggle);
  const setDueDate = usePlannerStore((s) => s.setDueDate);
  const showToast = useToastStore((s) => s.showToast);

  useFocusEffect(
    useCallback(() => {
      if (projectId) void load(projectId, 'renovation');
    }, [load, projectId]),
  );

  const progress = useMemo(() => {
    if (!tasks.length) return 0;
    return tasks.filter((t) => t.done).length / tasks.length;
  }, [tasks]);

  if (!project) {
    return (
      <Screen>
        <EmptyState
          title="Project not found"
          actionLabel="Planner"
          onAction={() => router.replace(routes.plannerIndex)}
        />
      </Screen>
    );
  }

  if (status === 'loading' || status === 'idle') {
    return <LoadingState fullScreen message="Loading checklist…" />;
  }

  return (
    <Screen scroll>
      <Text style={styles.title}>{project.title}</Text>
      <Text style={styles.meta}>{Math.round(progress * 100)}% complete</Text>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
      </View>

      <FilterChips
        options={[
          { label: 'Renovation template', value: 'renovation' },
          { label: 'New build template', value: 'new_build' },
        ]}
        selected={[]}
        onChange={(next) => {
          const kind = (next[0] as 'renovation' | 'new_build' | undefined) ?? 'renovation';
          void load(projectId, kind);
        }}
      />

      {PHASES.map((phase) => {
        const rows = tasks.filter((t) => t.phase === phase);
        if (!rows.length) return null;
        return (
          <View key={phase}>
            <Text style={styles.phase}>{phase}</Text>
            {rows.map((task) => (
              <Pressable
                key={task.id}
                onPress={() => void toggle(task.id)}
                style={[styles.task, task.done && styles.taskDone]}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: task.done }}
                accessibilityLabel={task.title}
              >
                <Text style={styles.taskTitle}>
                  {task.done ? '✓ ' : '○ '}
                  {task.title}
                </Text>
                <SecondaryButton
                  label={task.dueDate ? `Due ${task.dueDate.slice(0, 10)}` : 'Set due +7d'}
                  onPress={() => {
                    const due = new Date();
                    due.setDate(due.getDate() + 7);
                    void setDueDate(task.id, due.toISOString()).then(() =>
                      showToast({
                        title: 'Reminder saved',
                        message: 'Local mock reminder only — no push sent.',
                        tone: 'info',
                      }),
                    );
                  }}
                  style={{ marginTop: spacing.sm }}
                />
              </Pressable>
            ))}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h2 },
  meta: { ...typography.bodySmall, color: colors.textSecondary, marginTop: spacing.xs },
  track: {
    height: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    marginVertical: spacing.lg,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: colors.accent },
  phase: { ...typography.h3, marginTop: spacing.xl, marginBottom: spacing.sm },
  task: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.sm,
    backgroundColor: colors.surface,
  },
  taskDone: { backgroundColor: colors.successSurface },
  taskTitle: { ...typography.body },
});
