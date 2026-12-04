import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Share, StyleSheet, Text } from 'react-native';

import {
  ConfirmationModal,
  CreditCard,
  ErrorState,
  FilterChips,
  LoadingState,
  Screen,
  SettingsRow,
  SettingsSection,
} from '@/components';
import { routes } from '@/constants/routes';
import { REGION_OPTIONS } from '@/config/regions';
import { analyticsService } from '@/services/analytics';
import { applyRegionOverride } from '@/services/region';
import {
  useAuthStore,
  usePreferencesStore,
  useSubscriptionStore,
  useToastStore,
} from '@/store';
import type { ColorSchemePreference, CountryCode } from '@/types/preferences';
import type { EstimateCityId } from '@/types/estimate';
import type { LinearUnit, MarlaStandardSqFt } from '@/types/measurement';
import { spacing, typography } from '@/theme';
import { getUserFacingErrorMessage } from '@/utils/errors';

export default function SettingsIndexScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const deleteAccount = useAuthStore((s) => s.deleteAccount);
  const exportAccountData = useAuthStore((s) => s.exportAccountData);
  const preferences = usePreferencesStore((s) => s.preferences);
  const prefsStatus = usePreferencesStore((s) => s.status);
  const prefsError = usePreferencesStore((s) => s.error);
  const hydratePrefs = usePreferencesStore((s) => s.hydrate);
  const updatePrefs = usePreferencesStore((s) => s.update);
  const current = useSubscriptionStore((s) => s.current);
  const plans = useSubscriptionStore((s) => s.plans);
  const hydrateSub = useSubscriptionStore((s) => s.hydrate);
  const showToast = useToastStore((s) => s.showToast);

  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useFocusEffect(
    useCallback(() => {
      void hydratePrefs();
      void hydrateSub();
    }, [hydratePrefs, hydrateSub]),
  );

  if (prefsStatus === 'loading' || prefsStatus === 'idle' || !preferences) {
    return <LoadingState fullScreen message="Loading settings…" />;
  }

  if (prefsStatus === 'error') {
    return (
      <ErrorState
        fullScreen
        message={prefsError ?? 'Could not load settings.'}
        onRetry={() => void hydratePrefs()}
      />
    );
  }

  const plan = plans.find((p) => p.id === current?.planId);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      setConfirmLogout(false);
      showToast({ title: 'Signed out', message: 'Mock session cleared.', tone: 'info' });
      router.replace(routes.login);
    } catch (error) {
      showToast({
        title: 'Logout failed',
        message: getUserFacingErrorMessage(error),
        tone: 'error',
      });
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <Screen scroll>
      <SettingsSection title="Profile" subtitle={user?.email ?? 'Not signed in'}>
        <SettingsRow
          label="Edit profile"
          description="Name, email, phone, photo"
          icon="person-outline"
          onPress={() => router.push(routes.settingsEditProfile)}
        />
      </SettingsSection>

      <SettingsSection title="Subscription & credits">
        {current ? (
          <CreditCard
            balance={current.creditBalance}
            planName={plan?.name}
            onPress={() => router.push(routes.subscriptionIndex)}
          />
        ) : null}
        <SettingsRow
          label="Manage subscription"
          icon="card-outline"
          onPress={() => router.push(routes.subscriptionIndex)}
        />
      </SettingsSection>

      <SettingsSection
        title="Preferences"
        subtitle="Region drives currency, OTP, and payment playbooks. Sample FX is for display only."
      >
        <Text style={styles.label}>Language</Text>
        <FilterChips
          options={[{ label: 'English', value: 'en' }]}
          selected={['en']}
          onChange={() => {
            showToast({
              title: 'English only for now',
              message: 'Urdu and other region languages will be enabled later.',
              tone: 'info',
            });
          }}
        />
        <Text style={styles.hint}>Urdu and region languages — coming later</Text>

        <Text style={styles.label}>Region / country</Text>
        <FilterChips
          options={REGION_OPTIONS.map((r) => ({ label: r.label, value: r.countryCode }))}
          selected={[preferences.countryCode]}
          onChange={(next) => {
            const code = (next[0] as CountryCode | undefined) ?? preferences.countryCode;
            void applyRegionOverride(code)
              .then((prefs) => updatePrefs(prefs))
              .then(() =>
                showToast({
                  title: 'Region updated',
                  message: 'Prices and login/payment options follow this region.',
                  tone: 'success',
                }),
              );
          }}
        />
        <Text style={styles.hint}>
          Currency {preferences.currency} · OTP {preferences.otpProvider} · Pay{' '}
          {preferences.paymentProvider}
        </Text>

        <Text style={styles.label}>Measurement units</Text>
        <FilterChips
          options={[
            { label: 'm', value: 'm' },
            { label: 'cm', value: 'cm' },
            { label: 'ft', value: 'ft' },
            { label: 'in', value: 'in' },
          ]}
          selected={[preferences.measurementUnit]}
          onChange={(next) => {
            const measurementUnit =
              (next[0] as LinearUnit | undefined) ?? preferences.measurementUnit;
            void updatePrefs({ measurementUnit });
          }}
        />
        <Text style={styles.label}>Marla standard</Text>
        <FilterChips
          options={[
            { label: '225 sq ft', value: '225' },
            { label: '272.25 sq ft', value: '272.25' },
          ]}
          selected={[String(preferences.marlaStandardSqFt)]}
          onChange={(next) => {
            const marlaStandardSqFt = (Number(next[0]) as MarlaStandardSqFt) || 225;
            void updatePrefs({ marlaStandardSqFt });
          }}
        />
        <Text style={styles.label}>Default city (contractors / catalogue)</Text>
        <FilterChips
          options={[
            { label: 'Lahore', value: 'lahore' },
            { label: 'Karachi', value: 'karachi' },
            { label: 'Islamabad', value: 'islamabad' },
            { label: 'Other', value: 'other' },
          ]}
          selected={[preferences.defaultCityId]}
          onChange={(next) => {
            const defaultCityId =
              (next[0] as EstimateCityId | undefined) ?? preferences.defaultCityId;
            void updatePrefs({ defaultCityId });
          }}
        />
        <Text style={styles.label}>Appearance</Text>
        <FilterChips
          options={[
            { label: 'System', value: 'system' },
            { label: 'Light', value: 'light' },
            { label: 'Dark', value: 'dark' },
          ]}
          selected={[preferences.colorScheme]}
          onChange={(next) => {
            const colorScheme =
              (next[0] as ColorSchemePreference | undefined) ?? preferences.colorScheme;
            void updatePrefs({ colorScheme });
          }}
        />
        <SettingsRow
          label="Push notifications"
          description="Local preference only"
          switchValue={preferences.notificationsEnabled}
          onSwitchChange={(notificationsEnabled) => {
            void updatePrefs({ notificationsEnabled });
          }}
        />
        <SettingsRow
          label="Email updates"
          description="Local preference only"
          switchValue={preferences.emailUpdatesEnabled}
          onSwitchChange={(emailUpdatesEnabled) => {
            void updatePrefs({ emailUpdatesEnabled });
          }}
        />
      </SettingsSection>

      <SettingsSection title="Help">
        <SettingsRow
          label="FAQ"
          icon="help-circle-outline"
          onPress={() => router.push(routes.settingsFaq)}
        />
        <SettingsRow
          label="Help & WhatsApp"
          icon="logo-whatsapp"
          onPress={() => router.push(routes.settingsHelp)}
        />
        <SettingsRow
          label="Send feedback"
          icon="chatbubble-ellipses-outline"
          onPress={() => router.push(routes.settingsFeedback)}
        />
      </SettingsSection>

      <SettingsSection title="Legal & about">
        <SettingsRow
          label="Privacy"
          icon="shield-outline"
          onPress={() => router.push(routes.settingsPrivacy)}
        />
        <SettingsRow
          label="Terms and conditions"
          icon="document-text-outline"
          onPress={() => router.push(routes.settingsTerms)}
        />
        <SettingsRow
          label="About AIHomeDecoration"
          icon="information-circle-outline"
          onPress={() => router.push(routes.settingsAbout)}
        />
      </SettingsSection>

      <SettingsSection title="Account">
        <SettingsRow
          label="Export my data"
          description="Share a local JSON snapshot"
          icon="download-outline"
          onPress={() => {
            void exportAccountData().then((payload) =>
              Share.share({ message: JSON.stringify(payload, null, 2) }),
            );
          }}
        />
        <SettingsRow
          label="Delete account"
          destructive
          icon="trash-outline"
          onPress={() => setConfirmDelete(true)}
        />
        <SettingsRow
          label="Log out"
          destructive
          icon="log-out-outline"
          onPress={() => setConfirmLogout(true)}
        />
      </SettingsSection>

      <ConfirmationModal
        visible={confirmLogout}
        title="Log out?"
        message="This clears the mock session stored on this device."
        confirmLabel="Log out"
        destructive
        loading={loggingOut}
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => void handleLogout()}
      />
      <ConfirmationModal
        visible={confirmDelete}
        title="Delete account?"
        message="Removes the mock account from this device. Required for store compliance demos."
        confirmLabel="Delete"
        destructive
        loading={deleting}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setDeleting(true);
          void deleteAccount()
            .then(() => {
              analyticsService.track('account_deleted');
              setConfirmDelete(false);
              showToast({ title: 'Account deleted', tone: 'info' });
              router.replace(routes.login);
            })
            .catch((error) =>
              showToast({
                title: 'Delete failed',
                message: getUserFacingErrorMessage(error),
                tone: 'error',
              }),
            )
            .finally(() => setDeleting(false));
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: {
    ...typography.label,
    marginTop: spacing.sm,
  },
  hint: {
    ...typography.caption,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
  },
});
