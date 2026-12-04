import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  Avatar,
  ConfirmationModal,
  ListGroup,
  ListRow,
  PrimaryButton,
  Screen,
  ScreenHeader,
} from '@/components';
import { features } from '@/config/features';
import { routes } from '@/constants/routes';
import { useAuthStore, useSubscriptionStore, useToastStore } from '@/store';
import { useTheme } from '@/theme';

export default function ProfileScreen() {
  const { colors, spacing, typography, radius, shadows } = useTheme();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const showToast = useToastStore((s) => s.showToast);
  const current = useSubscriptionStore((s) => s.current);
  const plans = useSubscriptionStore((s) => s.plans);
  const hydrateSubscription = useSubscriptionStore((s) => s.hydrate);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void hydrateSubscription();
    }, [hydrateSubscription]),
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setConfirmLogout(false);
      showToast({ title: 'Signed out', message: 'Mock session cleared.', tone: 'info' });
      router.replace(routes.login);
    } finally {
      setLoggingOut(false);
    }
  };

  const plan = plans.find((p) => p.id === current?.planId);
  const balance = current?.creditBalance ?? 0;
  const maxCredits = plan?.aiCredits ?? 100;
  const progress = useMemo(
    () => Math.max(0, Math.min(1, maxCredits > 0 ? balance / maxCredits : 0)),
    [balance, maxCredits],
  );

  return (
    <Screen scroll padded={false} contentStyle={{ paddingBottom: spacing['4xl'] }}>
      <ScreenHeader
        title="Profile"
        showAvatar={false}
        showSettings
        onSettingsPress={() => router.push(routes.settingsIndex)}
      />

      <View style={{ paddingHorizontal: spacing.screen, marginTop: spacing.lg }}>
        <View style={styles.identity}>
          <Avatar name={user?.fullName} uri={user?.avatarUri} size={64} />
          <View style={{ flex: 1, gap: 4 }}>
            <Text
              style={[typography.title2, { color: colors.textPrimary }]}
              numberOfLines={2}
              maxFontSizeMultiplier={1.3}
            >
              {user?.fullName ?? 'Guest'}
            </Text>
            <Text
              style={[typography.subhead, { color: colors.textSecondary }]}
              numberOfLines={2}
            >
              {user?.email ?? 'Not signed in'}
            </Text>
          </View>
        </View>

        {current ? (
          <View
            style={[
              styles.subCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                padding: spacing.lg,
                ...shadows.sm,
              },
            ]}
          >
            <View style={styles.subTop}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.headline, { color: colors.textPrimary }]}>
                  {plan?.name ?? 'Starter'}
                </Text>
                <Text style={[typography.footnote, { color: colors.textSecondary }]}>
                  {balance.toLocaleString('en-US')} of {maxCredits.toLocaleString('en-US')} credits
                </Text>
              </View>
              <PrimaryButton
                label="Manage"
                fullWidth={false}
                onPress={() => router.push(routes.subscriptionIndex)}
                style={{ paddingHorizontal: spacing.lg, minHeight: 40 }}
              />
            </View>
            <View
              style={[
                styles.track,
                { backgroundColor: colors.surfaceMuted, borderRadius: radius.pill },
              ]}
            >
              <View
                style={{
                  width: `${Math.round(progress * 100)}%`,
                  height: '100%',
                  backgroundColor: colors.accent,
                  borderRadius: radius.pill,
                }}
              />
            </View>
          </View>
        ) : null}

        <ListGroup title="Workspace">
          {features.propertyStudio ? (
            <ListRow
              label="Studio"
              icon="business-outline"
              onPress={() => router.push(routes.studioTab)}
            />
          ) : null}
          <ListRow
            label="Furniture"
            icon="bed-outline"
            onPress={() => router.push(routes.furnitureIndex)}
          />
          <ListRow
            label="Materials"
            icon="color-fill-outline"
            onPress={() => router.push(routes.materialsIndex)}
          />
          <ListRow
            label="Estimates"
            icon="calculator-outline"
            onPress={() => router.push(routes.estimatesIndex)}
            isLast={!features.contractors}
          />
          {features.contractors ? (
            <ListRow
              label="Contractors"
              icon="people-outline"
              onPress={() => router.push(routes.contractorsIndex)}
              isLast={!features.planner && !features.moodBoards && !features.guides}
            />
          ) : null}
          {features.planner ? (
            <ListRow
              label="Planner"
              icon="checkbox-outline"
              onPress={() => router.push(routes.plannerIndex)}
              isLast={!features.moodBoards && !features.guides}
            />
          ) : null}
          {features.moodBoards ? (
            <ListRow
              label="Mood boards"
              icon="color-palette-outline"
              onPress={() => router.push(routes.moodBoardsIndex)}
              isLast={!features.guides}
            />
          ) : null}
          {features.guides ? (
            <ListRow
              label="Guides"
              icon="book-outline"
              onPress={() => router.push(routes.guidesIndex)}
              isLast
            />
          ) : null}
        </ListGroup>

        <ListGroup title="Account">
          <ListRow
            label="Subscription"
            icon="card-outline"
            onPress={() => router.push(routes.subscriptionIndex)}
          />
          <ListRow
            label="Credit packs"
            icon="sparkles-outline"
            onPress={() => router.push(routes.subscriptionPacks)}
          />
          <ListRow
            label="Referrals"
            icon="gift-outline"
            onPress={() => router.push(routes.subscriptionReferral)}
          />
          <ListRow
            label="Notifications"
            icon="notifications-outline"
            onPress={() => router.push(routes.settingsIndex)}
          />
          <ListRow
            label="Privacy"
            icon="shield-outline"
            onPress={() => router.push(routes.settingsPrivacy)}
            isLast
          />
        </ListGroup>

        <ListGroup title="Support">
          <ListRow
            label="Help"
            icon="help-circle-outline"
            onPress={() => router.push(routes.settingsAbout)}
          />
          <ListRow
            label="About"
            icon="information-circle-outline"
            onPress={() => router.push(routes.settingsAbout)}
            isLast
          />
        </ListGroup>

        <ListGroup>
          <ListRow
            label="Sign out"
            icon="log-out-outline"
            destructive
            showChevron={false}
            isLast
            onPress={() => setConfirmLogout(true)}
          />
        </ListGroup>

      </View>

      <ConfirmationModal
        visible={confirmLogout}
        title="Sign out?"
        message="This ends your session on this device."
        confirmLabel="Sign out"
        destructive
        loading={loggingOut}
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => void handleLogout()}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  subCard: {
    borderWidth: StyleSheet.hairlineWidth,
    gap: 14,
    marginBottom: 28,
  },
  subTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  track: {
    height: 6,
    overflow: 'hidden',
  },
});
