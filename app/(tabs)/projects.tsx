import { router, useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  ErrorState,
  FilterChips,
  LoadingState,
  PrimaryButton,
  ProjectCard,
  Screen,
  SearchBar,
} from '@/components';
import { routes } from '@/constants/routes';
import { useProjectStore } from '@/store';
import { PROPERTY_TYPES, PROJECT_STATUSES } from '@/types/project';
import { spacing, typography } from '@/theme';
import { formatLocaleDate } from '@/utils/format';

export default function ProjectsScreen() {
  const status = useProjectStore((s) => s.status);
  const error = useProjectStore((s) => s.error);
  const search = useProjectStore((s) => s.search);
  const propertyFilter = useProjectStore((s) => s.propertyFilter);
  const statusFilter = useProjectStore((s) => s.statusFilter);
  const sortKey = useProjectStore((s) => s.sortKey);
  const hydrate = useProjectStore((s) => s.hydrate);
  const setSearch = useProjectStore((s) => s.setSearch);
  const setPropertyFilter = useProjectStore((s) => s.setPropertyFilter);
  const setStatusFilter = useProjectStore((s) => s.setStatusFilter);
  const setSortKey = useProjectStore((s) => s.setSortKey);
  const getFilteredProjects = useProjectStore((s) => s.getFilteredProjects);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
    }, [hydrate]),
  );

  const projects = getFilteredProjects();

  if (status === 'loading' || status === 'idle') {
    return <LoadingState fullScreen message="Loading projects…" />;
  }

  if (status === 'error') {
    return (
      <ErrorState
        fullScreen
        message={error ?? 'Could not load projects.'}
        onRetry={() => void hydrate()}
      />
    );
  }

  return (
    <Screen padded={false}>
      <View style={styles.header}>
        <Text style={styles.title}>Projects</Text>
        <PrimaryButton
          label="New project"
          onPress={() => router.push(routes.projectCreate)}
          fullWidth={false}
          style={styles.newButton}
        />
      </View>

      <View style={styles.filters}>
        <SearchBar value={search} onChangeText={setSearch} placeholder="Search projects…" />
        <FilterChips
          options={[
            { label: 'All types', value: 'All' },
            ...PROPERTY_TYPES.map((v) => ({ label: v, value: v })),
          ]}
          selected={[propertyFilter]}
          onChange={(next) => setPropertyFilter((next[0] as typeof propertyFilter) ?? 'All')}
        />
        <FilterChips
          options={[
            { label: 'All status', value: 'All' },
            ...PROJECT_STATUSES.map((v) => ({ label: v, value: v })),
          ]}
          selected={[statusFilter]}
          onChange={(next) => setStatusFilter((next[0] as typeof statusFilter) ?? 'All')}
        />
        <FilterChips
          options={[
            { label: 'Recent', value: 'updated' },
            { label: 'Title', value: 'title' },
            { label: 'Status', value: 'status' },
          ]}
          selected={[sortKey]}
          onChange={(next) => setSortKey((next[0] as typeof sortKey) ?? 'updated')}
        />
      </View>

      <FlatList
        data={projects}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <EmptyState
            title="No projects found"
            message="Create a project to start adding rooms and designs."
            actionLabel="Create project"
            onAction={() => router.push(routes.projectCreate)}
          />
        }
        renderItem={({ item }) => (
          <ProjectCard
            project={{
              id: item.id,
              title: item.title,
              propertyType: item.propertyType,
              location: item.location,
              status: item.status,
              coverUri: item.coverUri,
              roomCount: item.rooms.length,
              updatedAtLabel: formatLocaleDate(item.updatedAt),
            }}
            onPress={() => router.push(routes.projectDetails(item.id))}
          />
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: {
    ...typography.h2,
    flex: 1,
  },
  newButton: {
    minWidth: 130,
    minHeight: 44,
    paddingHorizontal: spacing.lg,
  },
  filters: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    gap: spacing.sm,
  },
  list: {
    padding: spacing.lg,
    gap: spacing.md,
    flexGrow: 1,
  },
});
