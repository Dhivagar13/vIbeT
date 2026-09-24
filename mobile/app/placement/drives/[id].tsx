import { useState } from 'react';
import { View, Text, ScrollView, Alert, StyleSheet, Linking } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Button } from '../../../components/ui';
import { Avatar } from '../../../components/Avatar';
import { Badge } from '../../../components/Badge';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius } from '../../../components/theme';
import { useDriveDetail, useApplyToDrive } from '../../../hooks/placement';

export default function DriveDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const { drive, loading, error } = useDriveDetail(id);
  const { apply, loading: applying } = useApplyToDrive();
  const [success, setSuccess] = useState(false);

  if (loading) {
    return (
      <Screen>
        <Card>
          <SkeletonLoader height={40} width={40} borderRadius={20} />
          <SkeletonLoader height={24} width="60%" style={{ marginTop: spacing.md }} />
          <SkeletonLoader height={16} width="100%" style={{ marginTop: spacing.sm }} />
          <SkeletonLoader height={16} width="80%" style={{ marginTop: spacing.sm }} />
        </Card>
      </Screen>
    );
  }

  if (error || !drive) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>{error || 'Drive not found'}</Text>
        <Button title="Go Back" variant="secondary" onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  const ctcLabel = drive.companies?.ctc_min && drive.companies?.ctc_max ? `${(drive.companies.ctc_min / 100000).toFixed(1)} - ${(drive.companies.ctc_max / 100000).toFixed(1)} LPA` : drive.companies?.ctc_max ? `${(drive.companies.ctc_max / 100000).toFixed(1)} LPA` : 'CTC TBD';

  const handleApply = () => {
    if (success) return;
    Alert.alert('Apply to Drive', `Apply to ${drive.companies?.name || 'this drive'}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Apply',
        onPress: async () => {
          try {
            await apply(drive.id);
            setSuccess(true);
            Alert.alert('Success', 'Application submitted successfully!');
          } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Failed to apply');
          }
        },
      },
    ]);
  };

  const canApply = drive.status === 'scheduled' && !success;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Card style={styles.mainCard}>
          <View style={styles.companyRow}>
            {drive.companies?.logo_url ? <Avatar uri={drive.companies.logo_url} size={56} /> : (
              <View style={[styles.logoFallback, { backgroundColor: colors.primaryLight }]}>
                <Text style={{ color: colors.textInverse, fontSize: 20, fontWeight: '700' }}>{drive.companies?.name?.[0] || '?'}</Text>
              </View>
            )}
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={[typography.subtitle, { color: colors.text }]}>{drive.companies?.name || 'Company'}</Text>
              {drive.companies && (drive.companies as unknown as { website?: string }).website ? (
                <Text style={[typography.caption, { color: colors.info }]} onPress={() => { const w = (drive.companies as unknown as { website: string }).website; if (w) Linking.openURL(w); }}>{(drive.companies as unknown as { website: string }).website}</Text>
              ) : null}
            </View>
            <Badge label={drive.status} color={drive.status === 'scheduled' ? colors.info : drive.status === 'ongoing' ? colors.warning : drive.status === 'completed' ? colors.success : colors.textTertiary} />
          </View>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={16} color={colors.textTertiary} />
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Drive Date</Text>
              <Text style={[typography.captionMedium, { color: colors.text }]}>{drive.drive_date}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="cash-outline" size={16} color={colors.textTertiary} />
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Package</Text>
              <Text style={[typography.captionMedium, { color: colors.text }]}>{ctcLabel}</Text>
            </View>
            {drive.venue ? (
              <View style={styles.metaItem}>
                <Ionicons name="location-outline" size={16} color={colors.textTertiary} />
                <Text style={[typography.caption, { color: colors.textSecondary }]}>Venue</Text>
                <Text style={[typography.captionMedium, { color: colors.text }]}>{drive.venue}</Text>
              </View>
            ) : null}
            {drive.registration_deadline ? (
              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={16} color={colors.textTertiary} />
                <Text style={[typography.caption, { color: colors.textSecondary }]}>Deadline</Text>
                <Text style={[typography.captionMedium, { color: colors.error }]}>{new Date(drive.registration_deadline).toLocaleDateString()}</Text>
              </View>
            ) : null}
          </View>
        </Card>

        {drive.eligibility_criteria ? (
          <Card style={{ marginTop: spacing.lg }}>
            <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>Eligibility</Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>{drive.eligibility_criteria}</Text>
          </Card>
        ) : null}

        {drive.departments ? (
          <Card style={{ marginTop: spacing.md }}>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Department</Text>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>{drive.departments.name}</Text>
          </Card>
        ) : null}

        {(drive.companies as unknown as { description?: string })?.description ? (
          <Card style={{ marginTop: spacing.md }}>
            <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>About Company</Text>
            <Text style={[typography.body, { color: colors.textSecondary }]}>{(drive.companies as unknown as { description: string }).description}</Text>
          </Card>
        ) : null}

        {(drive.companies as unknown as { job_roles?: string[] })?.job_roles?.length ? (
          <Card style={{ marginTop: spacing.md }}>
            <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>Roles</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {(drive.companies as unknown as { job_roles: string[] }).job_roles.map((r) => (
                <Badge key={r} label={r} color={colors.primary} />
              ))}
            </View>
          </Card>
        ) : null}

        <View style={{ marginTop: spacing.xl, marginBottom: spacing.lg }}>
          {success ? (
            <View style={[styles.successBox, { backgroundColor: colors.successLight, borderColor: colors.success }]}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={[typography.bodyMedium, { color: colors.success }]}>Applied successfully</Text>
            </View>
          ) : (
            <Button title={drive.status !== 'scheduled' ? `Drive ${drive.status}` : 'Apply Now'} onPress={handleApply} loading={applying} disabled={!canApply} icon={canApply ? 'send-outline' : undefined} />
          )}
          {drive.status !== 'scheduled' && !success ? (
            <Text style={[typography.caption, { color: colors.textTertiary, textAlign: 'center', marginTop: spacing.sm }]}>Applications are closed for this drive</Text>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  mainCard: { gap: spacing.sm },
  companyRow: { flexDirection: 'row', alignItems: 'center' },
  logoFallback: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.md },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  metaItem: { minWidth: 140, gap: 4 },
  successBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1 },
});
