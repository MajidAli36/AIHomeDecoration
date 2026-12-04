import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Share, StyleSheet, Text, View } from 'react-native';

import { EmptyState, PrimaryButton, Screen, SecondaryButton } from '@/components';
import { routes } from '@/constants/routes';
import { furnitureApi } from '@/services/api/furnitureApi';
import { moodBoardsService } from '@/services/moodBoards';
import { useMoodBoardStore, useToastStore } from '@/store';
import type { MoodBoard } from '@/types/planner';
import { colors, radius, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function MoodBoardDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const remove = useMoodBoardStore((s) => s.remove);
  const showToast = useToastStore((s) => s.showToast);
  const [board, setBoard] = useState<MoodBoard | null>(null);

  useFocusEffect(
    useCallback(() => {
      void moodBoardsService.get(id).then(setBoard);
    }, [id]),
  );

  if (!board) {
    return (
      <Screen>
        <EmptyState
          title="Board not found"
          actionLabel="Mood boards"
          onAction={() => router.replace(routes.moodBoardsIndex)}
        />
      </Screen>
    );
  }

  const addFurnitureLook = async () => {
    try {
      const items = await furnitureApi.list();
      const item = items[0];
      if (!item) {
        showToast({ title: 'No furniture', message: 'Catalogue is empty.', tone: 'info' });
        return;
      }
      const next = await moodBoardsService.update(board.id, {
        itemUris: [...board.itemUris, item.imageUri],
      });
      setBoard(next);
    } catch (error) {
      showToast({
        title: 'Could not add image',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.title}>{board.title}</Text>
      <View style={styles.swatches}>
        {board.colors.map((c) => (
          <View key={c} style={[styles.swatch, { backgroundColor: c }]} />
        ))}
      </View>
      {board.itemUris.map((uri) => (
        <Image key={uri} source={{ uri }} style={styles.image} contentFit="cover" />
      ))}
      <View style={styles.actions}>
        <PrimaryButton label="Add catalogue image" onPress={() => void addFurnitureLook()} />
        <SecondaryButton
          label="Share board"
          onPress={() =>
            void Share.share({
              message: `AIHomeDecoration mood board “${board.title}” · colours ${board.colors.join(', ')} · ${board.itemUris.length} images`,
            })
          }
        />
        <SecondaryButton
          label="Delete"
          onPress={() => {
            void remove(board.id)
              .then(() => router.replace(routes.moodBoardsIndex))
              .catch((error) =>
                showToast({
                  title: 'Delete failed',
                  message: getUserFacingErrorMessage(error),
                  tone: 'error',
                }),
              );
          }}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h2, marginBottom: spacing.md },
  swatches: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  swatch: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: colors.border },
  image: {
    width: '100%',
    height: 180,
    borderRadius: radius.xl,
    marginBottom: spacing.md,
    backgroundColor: colors.primaryLight,
  },
  actions: { gap: spacing.sm, marginBottom: spacing['3xl'] },
});
