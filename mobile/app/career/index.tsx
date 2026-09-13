import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Linking, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withDelay, withTiming, interpolate } from 'react-native-reanimated';
import { Screen, Button } from '../../components/ui';
import { GlassCard } from '../../components/GlassCard';
import { SectionHeader } from '../../components/SectionHeader';
import { ListItem } from '../../components/ListItem';
import { Chip } from '../../components/Chip';
import { Badge } from '../../components/Badge';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';

type CareerTab = 'paths' | 'resume' | 'interview';

const PATHS = [
  { id: '1', title: 'Software Engineer', subtitle: 'DSA, System Design, Projects', icon: 'code-slash-outline' as const },
  { id: '2', title: 'Data Scientist', subtitle: 'Python, ML, Statistics', icon: 'analytics-outline' as const },
  { id: '3', title: 'Product Manager', subtitle: 'Product sense, execution, leadership', icon: 'bulb-outline' as const },
  { id: '4', title: 'UX Designer', subtitle: 'Research, wireframes, prototyping', icon: 'color-palette-outline' as const },
];

function AnimatedEntry({ index, children }: { index: number; children: React.ReactNode }) {
  const enter = useSharedValue(0);
  useEffect(() => {
    enter.value = withDelay(index * 70, withTiming(1, { duration: 400 }));
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [{ translateY: interpolate(enter.value, [0, 1], [14, 0]) }, { scale: interpolate(enter.value, [0, 1], [0.97, 1]) }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

export default function CareerScreen() {
  const { colors, isDark } = useAppTheme();
  const router = useRouter();
  const [tab, setTab] = useState<CareerTab>('paths');

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <View style={styles.header}>
          <View style={[styles.headerIcon, { backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.12), borderColor: withAlpha(colors.primary, isDark ? 0.28 : 0.16), borderWidth: 1 }]}>
            <Ionicons name="briefcase-outline" size={26} color={colors.primary} />
          </View>
          <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>Career</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>
            Explore paths, build your resume and ace interviews
          </Text>
          <View style={[styles.headerPill, { backgroundColor: withAlpha(colors.primary, isDark ? 0.14 : 0.08), borderColor: withAlpha(colors.primary, isDark ? 0.22 : 0.14) }]}>
            <Ionicons name="sparkles-outline" size={12} color={colors.primary} />
            <Text style={[typography.small, { color: colors.primary, fontSize: 11 }]}>{PATHS.length} paths · Resume · Interview</Text>
          </View>
        </View>

        <View style={styles.chipRow}>
          <Chip label="Career Paths" selected={tab === 'paths'} onPress={() => setTab('paths')} />
          <Chip label="Resume Builder" selected={tab === 'resume'} onPress={() => setTab('resume')} />
          <Chip label="Interview Prep" selected={tab === 'interview'} onPress={() => setTab('interview')} />
        </View>

        {tab === 'paths' ? (
          <>
            <SectionHeader title="Recommended Paths" />
            <View style={{ gap: spacing.md }}>
              {PATHS.map((p, idx) => (
                <AnimatedEntry key={p.id} index={idx}>
                  <GlassCard style={styles.pathCard}>
                    <View style={styles.pathRow}>
                      <View style={[styles.iconBox, { backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.primary, 0.16), borderWidth: 1 }]}>
                        <Ionicons name={p.icon} size={20} color={colors.primary} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[typography.bodyMedium, { color: colors.text }]}>{p.title}</Text>
                        <Text style={[typography.caption, { color: colors.textSecondary }]}>{p.subtitle}</Text>
                      </View>
                      <View style={[styles.chevronWrap, { backgroundColor: withAlpha(colors.primary, isDark ? 0.12 : 0.07), borderColor: withAlpha(colors.border, isDark ? 0.5 : 1) }]}>
                        <Ionicons name="chevron-forward" size={14} color={colors.textTertiary} />
                      </View>
                    </View>
                  </GlassCard>
                </AnimatedEntry>
              ))}
            </View>
            <AnimatedEntry index={4}>
              <GlassCard style={[styles.infoCard, { borderColor: withAlpha(colors.info, isDark ? 0.3 : 0.18) }]}>
                <View style={styles.placeholderRow}>
                  <View style={[styles.infoIcon, { backgroundColor: withAlpha(colors.info, isDark ? 0.18 : 0.12), borderColor: withAlpha(colors.info, 0.18), borderWidth: 1 }]}>
                    <Ionicons name="information-circle-outline" size={16} color={colors.info} />
                  </View>
                  <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>
                    Full path details, salary insights and roadmap coming soon.
                  </Text>
                  <Badge label="Soon" color={colors.info} />
                </View>
              </GlassCard>
            </AnimatedEntry>
          </>
        ) : null}

        {tab === 'resume' ? (
          <>
            <AnimatedEntry index={0}>
              <GlassCard style={styles.resumeHero}>
                <View style={[styles.resumeIcon, { backgroundColor: withAlpha(colors.warning, isDark ? 0.18 : 0.14), borderColor: withAlpha(colors.warning, 0.22), borderWidth: 1 }]}>
                  <Ionicons name="document-text-outline" size={32} color={colors.warning} />
                </View>
                <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.md, textAlign: 'center' }]}>Resume Builder</Text>
                <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>
                  Craft an ATS-friendly resume linked to your campus profile. Mockup 33 preview.
                </Text>
                <View style={[styles.statusPill, { backgroundColor: withAlpha(colors.warning, isDark ? 0.2 : 0.12), borderColor: withAlpha(colors.warning, isDark ? 0.28 : 0.18) }]}>
                  <View style={[styles.statusDot, { backgroundColor: colors.warning }]} />
                  <Text style={[typography.small, { color: colors.warning, fontSize: 11 }]}>Coming Soon</Text>
                </View>
                <Button title="Open Builder Preview" variant="secondary" icon="open-outline" style={{ marginTop: spacing.lg }} onPress={() => router.push('/career/resume-templates' as never)} />
              </GlassCard>
            </AnimatedEntry>

            <SectionHeader title="Quick Actions" style={{ marginTop: spacing.lg }} />
            <AnimatedEntry index={1}>
              <GlassCard style={styles.quickCard}>
                <ListItem title="Import from Profile" subtitle="Use name, education and skills" onPress={() => Alert.alert('Import', 'Profile import will be available soon')} />
                <ListItem title="Choose Template" subtitle="Modern, Classic, Minimal" onPress={() => router.push('/career/resume-templates' as never)} />
                <ListItem title="Export PDF" subtitle="Download or share directly" onPress={() => Alert.alert('Export', 'PDF export coming soon')} style={{ borderBottomWidth: 0 }} />
              </GlassCard>
            </AnimatedEntry>
          </>
        ) : null}

        {tab === 'interview' ? (
          <>
            <SectionHeader title="Interview Prep" />
            <View style={{ gap: spacing.md }}>
              {[
                { key: 'mock', title: 'Mock Interviews', subtitle: 'Practice with role-specific question banks and AI feedback.', icon: 'chatbubbles-outline' as const, color: colors.success, btn: 'Start Mock', variant: 'secondary' as const, action: () => router.push('/career/interview' as never) },
                { key: 'qb', title: 'Question Banks', subtitle: null, icon: 'library-outline' as const, color: colors.info, btn: null, variant: null, action: null },
                { key: 'video', title: 'Video Resources', subtitle: 'Curated playlists from campus placement cell.', icon: 'videocam-outline' as const, color: colors.primary, btn: 'Browse Videos', variant: 'ghost' as const, action: () => Linking.openURL('https://example.com/interview-prep') },
              ].map((card, idx) => (
                <AnimatedEntry key={card.key} index={idx}>
                  <GlassCard style={styles.prepCard}>
                    <View style={styles.prepHeader}>
                      <View style={[styles.iconBox, { backgroundColor: withAlpha(card.color, isDark ? 0.18 : 0.12), borderColor: withAlpha(card.color, 0.18), borderWidth: 1 }]}>
                        <Ionicons name={card.icon} size={20} color={card.color} />
                      </View>
                      <Text style={[typography.bodyMedium, { color: colors.text }]}>{card.title}</Text>
                      {card.key === 'mock' ? <Badge label="AI" color={colors.success} /> : null}
                      {card.key === 'qb' ? <Badge label="100+" color={colors.info} /> : null}
                    </View>
                    {card.key === 'mock' ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]}>Practice with role-specific question banks and AI feedback.</Text> : null}
                    {card.key === 'video' ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]}>Curated playlists from campus placement cell.</Text> : null}
                    {card.key === 'qb' ? (
                      <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
                        <ListItem title="DSA - Top 100" subtitle="Arrays, DP, Graphs" onPress={() => router.push('/career/interview' as never)} />
                        <ListItem title="HR & Behavioral" subtitle="STAR, leadership, culture fit" onPress={() => router.push('/career/interview' as never)} />
                        <ListItem title="System Design" subtitle="LLD and HLD essentials" onPress={() => router.push('/career/interview' as never)} style={{ borderBottomWidth: 0 }} />
                      </View>
                    ) : card.btn ? (
                      <Button title={card.btn} size="sm" variant={card.variant as any} style={{ marginTop: spacing.md }} onPress={card.action as any} />
                    ) : null}
                  </GlassCard>
                </AnimatedEntry>
              ))}
            </View>
          </>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginBottom: spacing.lg },
  headerIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  headerPill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.full, borderWidth: 1, marginTop: spacing.sm },
  chipRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg, flexWrap: 'wrap' },
  pathCard: { padding: spacing.md, borderRadius: radius.xl },
  pathRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  chevronWrap: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  infoCard: { marginTop: spacing.lg, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1 },
  placeholderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  infoIcon: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  resumeHero: { alignItems: 'center', paddingVertical: spacing.xl, paddingHorizontal: spacing.lg, borderRadius: radius.xl },
  resumeIcon: { width: 64, height: 64, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.md, paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.full, borderWidth: 1 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  quickCard: { padding: 0, paddingHorizontal: spacing.lg, overflow: 'hidden', borderRadius: radius.xl },
  prepCard: { padding: spacing.lg, borderRadius: radius.xl },
  prepHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
