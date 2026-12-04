import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useToastStore, ToastTone } from '@/store/toastStore';
import { colors, radius, shadows, spacing, typography } from '@/theme';

const toneBorder: Record<ToastTone, string> = {
  info: colors.primary,
  success: colors.success,
  warning: colors.warning,
  error: colors.error,
};

export function ToastHost() {
  const insets = useSafeAreaInsets();
  const toasts = useToastStore((s) => s.toasts);
  const dismissToast = useToastStore((s) => s.dismissToast);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.host, { top: insets.top + spacing.sm }]}
    >
      {toasts.map((toast) => (
        <ToastItem
          key={toast.id}
          id={toast.id}
          title={toast.title}
          message={toast.message}
          tone={toast.tone}
          durationMs={toast.durationMs}
          onDismiss={dismissToast}
        />
      ))}
    </View>
  );
}

function ToastItem({
  id,
  title,
  message,
  tone,
  durationMs,
  onDismiss,
}: {
  id: string;
  title: string;
  message?: string;
  tone: ToastTone;
  durationMs: number;
  onDismiss: (id: string) => void;
}) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), durationMs);
    return () => clearTimeout(timer);
  }, [durationMs, id, onDismiss]);

  return (
    <Pressable
      onPress={() => onDismiss(id)}
      style={[styles.toast, { borderLeftColor: toneBorder[tone] }]}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
    >
      <Text style={styles.title}>{title}</Text>
      {message ? <Text style={styles.message}>{message}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: spacing.lg,
    right: spacing.lg,
    zIndex: 1000,
    gap: spacing.sm,
  },
  toast: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderLeftWidth: 4,
    padding: spacing.lg,
    ...shadows.md,
  },
  title: {
    ...typography.label,
  },
  message: {
    ...typography.caption,
    marginTop: 2,
  },
});
