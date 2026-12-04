import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { EmptyState, PrimaryButton, Screen } from '@/components';
import { routes } from '@/constants/routes';
import { useProjectStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function PlannerIndexScreen() {
  const projects = useProjectStore((s) => s.projects);
  const hydrate = useProjectStore((s) => s.hydrate);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  if (!projects.length) {
    return (
      <Screen>
        <EmptyState
          title="No projects yet"
          message="Create a project to unlock renovation checklists."
          actionLabel="Projects"
          onAction={() => router.push(routes.projectsTab)}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={styles.lead}>
        Phase checklists with local due-date reminders (mock — no push notifications yet).
      </Text>
      {projects.map((project) => (
        <View key={project.id} style={styles.card}>
          <Text style={styles.title}>{project.title}</Text>
          <Text style={styles.meta}>{project.rooms.length} rooms</Text>
          <PrimaryButton
            label="Open checklist"
            onPress={() => router.push(routes.plannerProject(project.id))}
            style={{ marginTop: spacing.md }}
          />
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing.lg },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    backgroundColor: colors.surface,
  },
  title: { ...typography.h3 },
  meta: { ...typography.caption, color: colors.textSecondary, marginTop: spacing.xs },
});
