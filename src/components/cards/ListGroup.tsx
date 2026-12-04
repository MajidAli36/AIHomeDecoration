import { PropsWithChildren } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/theme';

interface ListGroupProps extends PropsWithChildren {
  title?: string;
}

export function ListGroup({ title, children }: ListGroupProps) {
  const { colors, typography, radius, spacing, shadows } = useTheme();

  return (
    <View style={{ marginBottom: spacing['2xl'] }}>
      {title ? (
        <Text
          style={[
            typography.footnote,
            {
              color: colors.textSecondary,
              textTransform: 'uppercase',
              letterSpacing: 0.4,
              marginBottom: spacing.sm,
              marginLeft: spacing.xs,
              fontWeight: '600',
            },
          ]}
        >
          {title}
        </Text>
      ) : null}
      <View
        style={[
          styles.group,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            ...shadows.sm,
          },
        ]}
      >
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
  },
});
