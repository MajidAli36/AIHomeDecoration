import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { PrimaryButton, Screen, TextInput } from '@/components';
import { analyticsService } from '@/services/analytics';
import { feedbackService } from '@/services/feedback';
import { useToastStore } from '@/store';
import { colors, spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function FeedbackScreen() {
  const showToast = useToastStore((s) => s.showToast);
  const [message, setMessage] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (message.trim().length < 5) {
      showToast({ title: 'Add a bit more detail', tone: 'warning' });
      return;
    }
    setBusy(true);
    try {
      await feedbackService.submit({ message, email });
      analyticsService.track('feedback_submitted');
      setMessage('');
      showToast({ title: 'Feedback saved locally', message: 'Mock storage only.', tone: 'success' });
    } catch (error) {
      showToast({
        title: 'Could not save',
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
        Feedback stays on this device in mock mode. Nothing is emailed to a server.
      </Text>
      <TextInput
        label="Message"
        value={message}
        onChangeText={setMessage}
        multiline
        style={{ minHeight: 120, textAlignVertical: 'top' }}
      />
      <TextInput
        label="Email (optional)"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <PrimaryButton label="Submit" loading={busy} onPress={() => void submit()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { ...typography.bodySmall, color: colors.textSecondary, marginBottom: spacing.xl },
});
