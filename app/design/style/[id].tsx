import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { EmptyState, PrimaryButton, Screen, SecondaryButton } from '@/components';
import { routes } from '@/constants/routes';
import { useStyleStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';

export default function StyleDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const style = useStyleStore((s) => (id ? s.getById(id) : undefined));
  const toggleFavourite = useStyleStore((s) => s.toggleFavourite);
  const selectStyle = useStyleStore((s) => s.selectStyle);
  const showToast = useToastStore((s) => s.showToast);

  if (!style) {
    return (
      <Screen>
        <EmptyState title="Style not found" actionLabel="Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Image source={{ uri: style.previewUri }} style={styles.hero} contentFit="cover" />
      <Text style={styles.title}>{style.name}</Text>
      <Text style={styles.body}>{style.description}</Text>

      <Text style={styles.section}>Colour palette</Text>
      <View style={styles.palette}>
        {style.colourPalette.map((hex) => (
          <View key={hex} style={[styles.swatch, { backgroundColor: hex }]} />
        ))}
      </View>

      <Text style={styles.section}>Materials</Text>
      <Text style={styles.body}>{style.materials.join(' · ')}</Text>

      <Text style={styles.section}>Furniture characteristics</Text>
      <Text style={styles.body}>{style.furnitureCharacteristics.join(' · ')}</Text>

      <View style={styles.actions}>
        <PrimaryButton
          label="Use this style"
          onPress={() => {
            selectStyle(style.id);
            showToast({ title: `${style.name} selected`, tone: 'success' });
            router.push(routes.aiIntro());
          }}
        />
        <SecondaryButton
          label={style.isFavourite ? 'Remove favourite' : 'Save favourite'}
          onPress={() => void toggleFavourite(style.id)}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    height: 220,
    borderRadius: radius.xl,
    marginBottom: spacing.lg,
    backgroundColor: colors.primaryLight,
  },
  title: {
    ...typography.h1,
  },
  body: {
    ...typography.body,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  section: {
    ...typography.h3,
    marginTop: spacing.xl,
    marginBottom: spacing.sm,
  },
  palette: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  actions: {
    gap: spacing.sm,
    marginTop: spacing['2xl'],
    marginBottom: spacing['3xl'],
  },
});
