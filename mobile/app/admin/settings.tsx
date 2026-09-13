import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useDepartments, useAdminStats } from '../../hooks/admin';
import { RequireRole } from '../../components/RequireRole';
import { Screen, Card } from '../../components/ui';
import { Badge } from '../../components/Badge';
import { SectionHeader } from '../../components/SectionHeader';
import { useAppTheme } from '../../components/theme';
import { spacing, typography } from '../../components/theme';

const APP_CONFIG = [
  { label: 'App Name', value: 'vIbeT', icon: 'apps-outline' as const },
  { label: 'Version', value: '1.0.0', icon: 'git-branch-outline' as const },
  { label: 'Environment', value: 'Production', icon: 'cloud-outline' as const },
  { label: 'Support', value: 'support@vibet.app', icon: 'mail-outline' as const },
];

const ACADEMIC_YEAR = { year: '2025-2026', semester: 'Even', start: 'Jan 2026', end: 'May 2026' };

export default function AdminSettingsScreen() {
  return (
    <RequireRole roles={['admin']}>
      <SettingsContent />
    </RequireRole>
  );
}

function SettingsContent() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { departments } = useDepartments();
  const { stats } = useAdminStats();

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xl, paddingBottom: spacing.xxxl }}>
        <Card style={styles.heroCard}>
          <View style={[styles.heroIcon, { backgroundColor: colors.primary + '18' }]}>
            <Ionicons name="settings-outline" size={28} color={colors.primary} />
          </View>
          <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.md }]}>System Settings</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs, textAlign: 'center' }]}>Manage departments, academic year and app configuration</Text>
        </Card>

        <View>
          <SectionHeader title="Departments" />
          <Card style={styles.sectionCard}>
            <View style={styles.sectionHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]}>{departments.length} Departments</Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>Tap to manage departments and subjects</Text>
              </View>
              <TouchableOpacity style={[styles.linkBtn, { backgroundColor: colors.primary, borderColor: colors.primary }]} onPress={() => router.push('/(tabs)/admin/departments')}>
                <Text style={[typography.captionMedium, { color: colors.textInverse }]}>Manage</Text>
                <Ionicons name="open-outline" size={14} color={colors.textInverse} />
              </TouchableOpacity>
            </View>
            {departments.length > 0 ? (
              <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
                {departments.slice(0, 5).map((d) => (
                  <View key={d.id} style={[styles.deptRow, { borderColor: colors.borderLight, backgroundColor: colors.background }]}>
                    <View style={[styles.deptIcon, { backgroundColor: colors.infoLight }]}>
                      <Ionicons name="business-outline" size={16} color={colors.info} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.captionMedium, { color: colors.text }]} numberOfLines={1}>{d.name}</Text>
                      {d.code ? <Text style={[typography.caption, { color: colors.textTertiary }]}>{d.code}</Text> : null}
                    </View>
                  </View>
                ))}
                {departments.length > 5 ? <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.xs }]}>+{departments.length - 5} more</Text> : null}
              </View>
            ) : (
              <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.md }]}>No departments configured yet.</Text>
            )}
          </Card>
        </View>

        <View>
          <SectionHeader title="Academic Year" />
          <Card style={styles.sectionCard}>
            <View style={styles.kvGrid}>
              <View style={styles.kvItem}>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Academic Year</Text>
                <Text style={[typography.bodyMedium, { color: colors.text, marginTop: 2 }]}>{ACADEMIC_YEAR.year}</Text>
              </View>
              <View style={styles.kvItem}>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Current Semester</Text>
                <Badge label={ACADEMIC_YEAR.semester} color={colors.success} />
              </View>
              <View style={styles.kvItem}>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Start</Text>
                <Text style={[typography.bodyMedium, { color: colors.text, marginTop: 2 }]}>{ACADEMIC_YEAR.start}</Text>
              </View>
              <View style={styles.kvItem}>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>End</Text>
                <Text style={[typography.bodyMedium, { color: colors.text, marginTop: 2 }]}>{ACADEMIC_YEAR.end}</Text>
              </View>
            </View>
            {stats ? (
              <View style={[styles.statsRow, { borderTopColor: colors.border, marginTop: spacing.lg, paddingTop: spacing.md }]}>
                <View style={styles.statMini}>
                  <Text style={[typography.heading, { color: colors.text }]}>{stats.total_students}</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>Students</Text>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.statMini}>
                  <Text style={[typography.heading, { color: colors.text }]}>{stats.total_faculty}</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>Faculty</Text>
                </View>
                <View style={[styles.divider, { backgroundColor: colors.border }]} />
                <View style={styles.statMini}>
                  <Text style={[typography.heading, { color: colors.text }]}>{departments.length}</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>Depts</Text>
                </View>
              </View>
            ) : null}
          </Card>
        </View>

        <View>
          <SectionHeader title="App Configuration" />
          <Card style={styles.sectionCard}>
            <View style={{ gap: spacing.md }}>
              {APP_CONFIG.map((item) => (
                <View key={item.label} style={[styles.configRow, { borderColor: colors.borderLight }]}>
                  <View style={[styles.configIcon, { backgroundColor: colors.background }]}>
                    <Ionicons name={item.icon} size={16} color={colors.textSecondary} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>{item.label}</Text>
                    <Text style={[typography.bodyMedium, { color: colors.text }]}>{item.value}</Text>
                  </View>
                </View>
              ))}
            </View>
            <TouchableOpacity style={[styles.supportBtn, { borderColor: colors.border, backgroundColor: colors.surface }]} onPress={() => Linking.openURL('mailto:support@vibet.app')}>
              <Ionicons name="help-circle-outline" size={18} color={colors.primary} />
              <Text style={[typography.captionMedium, { color: colors.primary }]}>Contact Support</Text>
            </TouchableOpacity>
          </Card>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  heroCard: { alignItems: 'center', paddingVertical: spacing.xxl },
  heroIcon: { width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center' },
  sectionCard: { gap: spacing.sm },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  linkBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: 20, borderWidth: 1 },
  deptRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderRadius: 10, padding: spacing.md },
  deptIcon: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  kvGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  kvItem: { width: '47%', gap: 2 },
  statsRow: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth },
  statMini: { flex: 1, alignItems: 'center', gap: 2 },
  divider: { width: StyleSheet.hairlineWidth, marginHorizontal: spacing.md },
  configRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderRadius: 10, padding: spacing.md },
  configIcon: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  supportBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm, borderWidth: 1, borderRadius: 12, padding: spacing.md, marginTop: spacing.lg },
});
