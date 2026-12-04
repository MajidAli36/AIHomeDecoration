import { Stack } from 'expo-router';

import { FeatureRedirect } from '@/components';
import { colors } from '@/theme';

export default function MoodBoardsLayout() {
  return (
    <FeatureRedirect feature="moodBoards">
      <Stack
        screenOptions={{
          headerShadowVisible: false,
          headerTintColor: colors.primaryDark,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.textPrimary, fontWeight: '600' },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Mood boards' }} />
        <Stack.Screen name="[id]" options={{ title: 'Board' }} />
      </Stack>
    </FeatureRedirect>
  );
}
