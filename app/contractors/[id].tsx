import { Image } from 'expo-image';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { EmptyState, LoadingState, PrimaryButton, Screen, SecondaryButton } from '@/components';
import { routes } from '@/constants/routes';
import { contractorsService } from '@/services/contractors';
import type { Contractor } from '@/types/contractor';
import { colors, radius, spacing, typography } from '@/theme';

export default function ContractorProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [contractor, setContractor] = useState<Contractor | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      let alive = true;
      setLoading(true);
      void contractorsService.getById(id).then((item) => {
        if (!alive) return;
        setContractor(item);
        setLoading(false);
      });
      return () => {
        alive = false;
      };
    }, [id]),
  );

  if (loading) {
    return <LoadingState fullScreen message="Loading contractor…" />;
  }

  if (!contractor) {
    return (
      <Screen>
        <EmptyState
          title="Contractor not found"
          actionLabel="Directory"
          onAction={() => router.replace(routes.contractorsIndex)}
        />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={styles.name}>{contractor.name}</Text>
      <Text style={styles.meta}>
        {contractor.category} · {contractor.cityLabel} · ★ {contractor.rating.toFixed(1)} ·{' '}
        {contractor.yearsExperience} yrs
      </Text>
      {contractor.verified ? <Text style={styles.badge}>Verified listing</Text> : null}

      <Text style={styles.section}>About</Text>
      <Text style={styles.body}>{contractor.about}</Text>

      <Text style={styles.section}>Services</Text>
      {contractor.services.map((service) => (
        <Text key={service} style={styles.meta}>
          · {service}
        </Text>
      ))}

      <Text style={styles.section}>Portfolio</Text>
      <View style={styles.portfolio}>
        {contractor.portfolioUris.map((uri) => (
          <Image key={uri} source={{ uri }} style={styles.shot} contentFit="cover" />
        ))}
      </View>

      <View style={styles.actions}>
        <PrimaryButton
          label="Request quote"
          onPress={() => router.push(routes.contractorQuote())}
        />
        <SecondaryButton
          label="WhatsApp"
          onPress={() =>
            void Linking.openURL(`https://wa.me/${contractor.whatsapp.replace(/\D/g, '')}`)
          }
        />
        <SecondaryButton
          label="Call"
          onPress={() => void Linking.openURL(`tel:${contractor.phone}`)}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  name: { ...typography.h2 },
  meta: { ...typography.bodySmall, color: colors.textSecondary, marginTop: spacing.xs },
  badge: {
    ...typography.caption,
    color: colors.success,
    marginTop: spacing.sm,
  },
  section: { ...typography.h3, marginTop: spacing.xl, marginBottom: spacing.sm },
  body: { ...typography.bodySmall },
  portfolio: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  shot: {
    width: '48%',
    height: 110,
    borderRadius: radius.lg,
    backgroundColor: colors.primaryLight,
  },
  actions: { gap: spacing.sm, marginTop: spacing.xl, marginBottom: spacing['3xl'] },
});
