import { StyleSheet, Text } from 'react-native';

import { Screen } from '@/components';
import { spacing, typography } from '@/theme';

export default function PrivacyScreen() {
  return (
    <Screen scroll>
      <Text style={styles.title}>Privacy</Text>
      <Text style={styles.body}>
        AIHomeDecoration currently stores account, project, design, preference, and subscription mock data
        on this device only (AsyncStorage / SecureStore). Nothing is uploaded to a production
        backend in this build.
      </Text>
      <Text style={styles.body}>
        Camera and photo library access are used only when you choose to capture or select images.
        Simulated AI and scanning stay on-device and never call third-party AI providers from the
        app.
      </Text>
      <Text style={styles.body}>
        When a future ASP.NET API is connected, privacy notices and data processing terms will be
        updated to reflect server-side storage and processing.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { ...typography.h2, marginBottom: spacing.lg },
  body: { ...typography.body, marginBottom: spacing.md },
});
