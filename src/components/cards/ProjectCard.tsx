import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { Chip } from '@/components/cards/Chip';
import { PressableScale } from '@/components/motion/PressableScale';
import { useTheme } from '@/theme';
import { pluralize } from '@/utils/format';

export interface ProjectCardData {
  id: string;
  title: string;
  propertyType: string;
  location?: string;
  status: string;
  coverUri?: string | null;
  roomCount?: number;
  updatedAtLabel?: string;
}

interface ProjectCardProps {
  project: ProjectCardData;
  onPress?: () => void;
}

export function ProjectCard({ project, onPress }: ProjectCardProps) {
  const { colors, typography, spacing, radius, shadows } = useTheme();

  return (
    <PressableScale
      onPress={onPress}
      accessibilityLabel={project.title}
      testID={`project-card-${project.id}`}
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radius.lg,
          borderWidth: StyleSheet.hairlineWidth,
          borderColor: colors.border,
          overflow: 'hidden',
          ...shadows.sm,
        },
      ]}
    >
      {project.coverUri ? (
        <Image
          source={{ uri: project.coverUri }}
          style={{ width: '100%', height: 140, backgroundColor: colors.surfaceMuted }}
          contentFit="cover"
          transition={200}
          accessibilityLabel={`${project.title} cover`}
        />
      ) : (
        <View style={{ width: '100%', height: 140, backgroundColor: colors.surfaceMuted }} />
      )}
      <View style={{ padding: spacing.lg, gap: spacing.xs }}>
        <View style={styles.topRow}>
          <Text
            style={[typography.headline, { color: colors.textPrimary, flex: 1 }]}
            numberOfLines={2}
          >
            {project.title}
          </Text>
          <Chip label={project.status} tone="accent" />
        </View>
        <Text style={[typography.footnote, { color: colors.textSecondary }]} numberOfLines={1}>
          {project.propertyType}
          {project.location ? ` · ${project.location}` : ''}
        </Text>
        <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.xs }]}>
          {typeof project.roomCount === 'number'
            ? pluralize(project.roomCount, 'room')
            : 'No rooms'}
          {project.updatedAtLabel ? ` · ${project.updatedAtLabel}` : ''}
        </Text>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
});
