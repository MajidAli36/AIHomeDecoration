import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  EmptyState,
  PrimaryButton,
  Screen,
  SecondaryButton,
  TextInput,
} from '@/components';
import { routes } from '@/constants/routes';
import { useMoodBoardStore, useStyleStore, useToastStore } from '@/store';
import { colors, radius, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function MoodBoardsIndexScreen() {
  const hydrate = useMoodBoardStore((s) => s.hydrate);
  const boards = useMoodBoardStore((s) => s.boards);
  const create = useMoodBoardStore((s) => s.create);
  const hydrateStyles = useStyleStore((s) => s.hydrate);
  const stylesList = useStyleStore((s) => s.styles);
  const showToast = useToastStore((s) => s.showToast);
  const [title, setTitle] = useState('');
  const [busy, setBusy] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void hydrate();
      void hydrateStyles();
    }, [hydrate, hydrateStyles]),
  );

  const make = async () => {
    setBusy(true);
    try {
      const style = stylesList[0];
      const board = await create({
        title: title || 'New mood board',
        itemUris: style ? [style.previewUri] : [],
        colors: style?.colourPalette ?? ['#F7F3EE', '#2F5D50'],
      });
      setTitle('');
      router.push(routes.moodBoardDetails(board.id));
    } catch (error) {
      showToast({
        title: 'Could not create board',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen scroll>
      <Text style={styles.lead}>
        Collect AI looks, catalogue images, and colour chips. Sharing exports a text summary for now.
      </Text>
      <TextInput label="Board title" value={title} onChangeText={setTitle} placeholder="Living mood" />
      <PrimaryButton label="Create board" loading={busy} onPress={() => void make()} />

      {!boards.length ? (
        <EmptyState title="No boards yet" message="Create one to start collecting ideas." />
      ) : (
        boards.map((board) => (
          <View key={board.id} style={styles.card}>
            <Text style={styles.title}>{board.title}</Text>
            <View style={styles.swatches}>
              {board.colors.map((c) => (
                <View key={c} style={[styles.swatch, { backgroundColor: c }]} />
              ))}
            </View>
            {board.itemUris[0] ? (
              <Image source={{ uri: board.itemUris[0] }} style={styles.thumb} contentFit="cover" />
            ) : null}
            <SecondaryButton
              label="Open"
              onPress={() => router.push(routes.moodBoardDetails(board.id))}
              style={{ marginTop: spacing.sm }}
            />
          </View>
        ))
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing.lg },
  card: {
    marginTop: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    padding: spacing.lg,
    backgroundColor: colors.surface,
  },
  title: { ...typography.h3 },
  swatches: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.sm },
  swatch: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  thumb: { width: '100%', height: 120, borderRadius: radius.lg, backgroundColor: colors.primaryLight },
});
