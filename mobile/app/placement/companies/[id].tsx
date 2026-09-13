import { View, Text, ScrollView, StyleSheet, Linking, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Button } from '../../../components/ui';
import { Avatar } from '../../../components/Avatar';
import { Badge } from '../../../components/Badge';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius } from '../../../components/theme';
import { useCompanyDetail, usePlacementDrives } from '../../../hooks/placement';

export default function CompanyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const { company, loading, error } = useCompanyDetail(id);
  const { drives } = usePlacementDrives();

  const companyDrives = drives.filter((d) => d.company_id === id);

  if (loading) {
    return (
      <Screen>
        <Card>
          <SkeletonLoader height={56} width={56} borderRadius={28} />
          <SkeletonLoader height={24} width="50%" style={{ marginTop: spacing.md }} />
          <SkeletonLoader height={16} width="100%" style={{ marginTop: spacing.sm }} />
        </Card>
      </Screen>
    );
  }

  if (error || !company) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>{error || 'Company not found'}</Text>
        <Button title="Go Back" variant="secondary" onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  const ctcLabel = company.ctc_min && company.ctc_max ? `${(company.ctc_min / 100000).toFixed(1)} - ${(company.ctc_max / 100000).toFixed(1)} LPA` : company.ctc_max ? `${(company.ctc_max / 100000).toFixed(1)} LPA` : company.ctc_min ? `${(company.ctc_min / 100000).toFixed(1)} LPA` : null;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Card>
          <View style={styles.header}>
            {company.logo_url ? <Avatar uri={company.logo_url} size={64} /> : (
              <View style={[styles.fallback, { backgroundColor: colors.primaryLight }]}>
                <Text style={{ color: colors.textInverse, fontSize: 24, fontWeight: '700' }}>{company.name[0]}</Text>
              </View>
            )}
            <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.md }]}>{company.name}</Text>
            {ctcLabel ? <Badge label={ctcLabel} color={colors.primary} style={{ marginTop: spacing.sm }} /> : null}
          </View>

          {company.description ? <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.lg }]}>{company.description}</Text> : null}

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={{ gap: spacing.sm }}>
            {company.website ? (
              <TouchableOpacity onPress={() => Linking.openURL(company.website!)} style={styles.row}>
                <Ionicons name="globe-outline" size={16} color={colors.info} />
                <Text style={[typography.body, { color: colors.info }]}>{company.website}</Text>
              </TouchableOpacity>
            ) : null}
            {company.contact_email ? (
              <View style={styles.row}>
                <Ionicons name="mail-outline" size={16} color={colors.textTertiary} />
                <Text style={[typography.body, { color: colors.textSecondary }]}>{company.contact_email}</Text>
              </View>
            ) : null}
            {company.contact_phone ? (
              <View style={styles.row}>
                <Ionicons name="call-outline" size={16} color={colors.textTertiary} />
                <Text style={[typography.body, { color: colors.textSecondary }]}>{company.contact_phone}</Text>
              </View>
            ) : null}
          </View>

          {company.job_roles?.length ? (
            <View style={{ marginTop: spacing.lg }}>
              <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>Job Roles</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
                {company.job_roles.map((r) => <Badge key={r} label={r} color={colors.primary} />)}
              </View>
            </View>
          ) : null}

          {company.hiring_process ? (
            <View style={{ marginTop: spacing.lg }}>
              <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>Hiring Process</Text>
              <Text style={[typography.body, { color: colors.textSecondary }]}>{company.hiring_process}</Text>
            </View>
          ) : null}

          {company.eligibility_criteria ? (
            <View style={{ marginTop: spacing.lg }}>
              <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>Eligibility</Text>
              <Text style={[typography.body, { color: colors.textSecondary }]}>{company.eligibility_criteria}</Text>
            </View>
          ) : null}
        </Card>

        <View style={{ marginTop: spacing.lg }}>
          <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.md }]}>Drives by {company.name} ({companyDrives.length})</Text>
          {companyDrives.length === 0 ? (
            <Card><Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>No drives for this company yet</Text></Card>
          ) : (
            companyDrives.map((d) => (
              <Card key={d.id} style={{ marginBottom: spacing.sm }} onPress={() => router.push(`/placement/drives/${d.id}` as any)}>
                <View style={styles.driveRow}>
                  <View>
                    <Text style={[typography.bodyMedium, { color: colors.text }]}>{d.drive_date}</Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>{d.venue || 'Venue TBD'} - {d.status}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                </View>
              </Card>
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center' },
  fallback: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  driveRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
