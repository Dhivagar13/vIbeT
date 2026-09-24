import { useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/ui';
import { GlassCard } from '../../components/GlassCard';
import { Badge } from '../../components/Badge';
import { SectionHeader } from '../../components/SectionHeader';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { Avatar } from '../../components/Avatar';
import { useAppTheme, spacing, radius, typography, withAlpha } from '../../components/theme';
import { useWeekTimetable } from '../../hooks/timetable';
import type { TimetableSlot } from '../../lib/types';

const DAY_TABS: { key: number; label: string; short: string }[] = [
  { key: 1, label: 'Mon', short: 'Mon' },
  { key: 2, label: 'Tue', short: 'Tue' },
  { key: 3, label: 'Wed', short: 'Wed' },
  { key: 4, label: 'Thu', short: 'Thu' },
  { key: 5, label: 'Fri', short: 'Fri' },
  { key: 6, label: 'Sat', short: 'Sat' },
];

function formatTime(t: string): string {
  const [h, m] = t.split(':').map(Number);
  const hour = h % 12 || 12;
  const ampm = h < 12 ? 'AM' : 'PM';
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`;
}

function slotBadgeColor(type: string, colors: ReturnType<typeof useAppTheme>['colors']): string {
  if (type === 'lecture') return colors.primary;
  if (type === 'lab') return colors.info;
  if (type === 'tutorial') return colors.warning;
  return colors.textTertiary;
}

function slotBadgeLabel(type: string): string {
  if (type === 'lecture') return 'Lecture';
  if (type === 'lab') return 'Lab';
  if (type === 'tutorial') return 'Tutorial';
  if (type === 'break') return 'Break';
  return 'Free';
}

function isCurrentSlot(slot: TimetableSlot): boolean {
  const now = new Date();
  const day = now.getDay();
  if (slot.day_of_week !== day) return false;
  const [sh, sm] = slot.start_time.split(':').map(Number);
  const [eh, em] = slot.end_time.split(':').map(Number);
  const mins = now.getHours() * 60 + now.getMinutes();
  const start = sh * 60 + sm;
  const end = eh * 60 + em;
  return mins >= start && mins < end;
}

export default function TimetableScreen() {
  const { colors, isDark } = useAppTheme();
  const { slots, loading, refresh } = useWeekTimetable();
  const today = new Date().getDay();
  const initialDay = today >= 1 && today <= 6 ? today : 1;
  const [selectedDay, setSelectedDay] = useState(initialDay);
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(
    () => slots.filter((s) => s.day_of_week === selectedDay).sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [slots, selectedDay]
  );

  const counts = useMemo(() => {
    const map: Record<number, number> = {};
    for (const s of slots) map[s.day_of_week] = (map[s.day_of_week] ?? 0) + 1;
    return map;
  }, [slots]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <Screen>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md, maxHeight: 44 }}>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {DAY_TABS.map((d) => (
              <SkeletonLoader key={d.key} width={64} height={40} borderRadius={radius.lg} />
            ))}
          </View>
        </ScrollView>
        {[1, 2, 3, 4].map((i) => (
          <GlassCard key={i} style={{ padding: spacing.lg, marginBottom: spacing.md }}>
            <SkeletonLoader height={16} width="60%" borderRadius={radius.sm} />
            <SkeletonLoader height={12} width="40%" style={{ marginTop: spacing.sm }} borderRadius={radius.sm} />
          </GlassCard>
        ))}
      </Screen>
    );
  }

  return (
    <Screen style={{ padding: spacing.lg }}>
      <View style={styles.headerRow}>
        <Text style={[typography.heading, { color: colors.text }]}>Timetable</Text>
        <TouchableOpacity
          onPress={() => setSelectedDay(today >= 1 && today <= 6 ? today : 1)}
          style={[styles.todayBtn, { backgroundColor: withAlpha(colors.surface, isDark ? 0.7 : 0.95), borderColor: withAlpha(colors.border, isDark ? 0.6 : 1) }]}
          activeOpacity={0.7}
        >
          <Ionicons name="today-outline" size={14} color={colors.primary} />
          <Text style={[typography.captionMedium, { color: colors.primary }]}>Today</Text>
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginBottom: spacing.md }}>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          {DAY_TABS.map((d) => {
            const active = d.key === selectedDay;
            const isToday = d.key === today;
            return (
              <TouchableOpacity
                key={d.key}
                onPress={() => setSelectedDay(d.key)}
                activeOpacity={0.75}
                style={[
                  styles.dayTab,
                  {
                    backgroundColor: active ? colors.primary : withAlpha(colors.surface, isDark ? 0.65 : 0.9),
                    borderColor: active ? withAlpha(colors.primary, isDark ? 0.9 : 1) : withAlpha(colors.border, isDark ? 0.5 : 1),
                    borderTopColor: active ? withAlpha('#FFFFFF', 0.28) : withAlpha('#FFFFFF', isDark ? 0.14 : 0.9),
                    borderBottomColor: active ? withAlpha('#000000', 0.18) : withAlpha(colors.primary, isDark ? 0.08 : 0.08),
                  },
                  isToday && !active ? { borderColor: withAlpha(colors.primary, 0.5), borderWidth: 1.5 } : null,
                  active ? { shadowColor: colors.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: isDark ? 0.35 : 0.18, shadowRadius: 8, elevation: 3 } : null,
                ]}
              >
                <Text style={[typography.captionMedium, { color: active ? colors.textInverse : colors.text }]}>{d.label}</Text>
                <Text style={[typography.small, { color: active ? withAlpha(colors.textInverse, 0.85) : colors.textTertiary, fontSize: 10 }]}>
                  {counts[d.key] ? `${counts[d.key]} slots` : 'Free'}
                </Text>
                {isToday ? (
                  <View style={[styles.todayDot, { backgroundColor: active ? colors.textInverse : colors.primary, opacity: active ? 1 : 0.9 }]} />
                ) : (
                  <View style={{ height: 6, marginTop: 2 }} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={[styles.legendCard, { backgroundColor: withAlpha(colors.surface, isDark ? 0.5 : 0.85), borderColor: withAlpha(colors.border, isDark ? 0.5 : 1) }]}>
        {[
          { label: 'Lecture', color: colors.primary },
          { label: 'Lab', color: colors.info },
          { label: 'Tutorial', color: colors.warning },
          { label: 'Break', color: colors.textTertiary },
        ].map((l) => (
          <View key={l.label} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: l.color, borderColor: withAlpha(l.color, 0.2), borderWidth: 1 }]} />
            <Text style={[typography.caption, { color: colors.textSecondary }]}>{l.label}</Text>
          </View>
        ))}
      </View>

      <View style={{ flex: 1, marginTop: spacing.md }}>
        <SectionHeader title={filtered.length === 0 ? 'Schedule' : `${DAY_TABS.find((d) => d.key === selectedDay)?.label} · ${filtered.length} ${filtered.length === 1 ? 'class' : 'classes'}`} style={{ marginBottom: spacing.md }} />
        <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />} style={{ flex: 1 }}>
          <View style={{ gap: spacing.md, paddingBottom: spacing.xl }}>
            {filtered.length === 0 ? (
              <GlassCard style={{ padding: spacing.lg }}>
                <EmptyState icon="calendar-outline" title="No classes scheduled" message={`You are free on ${DAY_TABS.find((d) => d.key === selectedDay)?.label}. Enjoy your day.`} />
              </GlassCard>
            ) : (
              filtered.map((slot) => {
                const current = isCurrentSlot(slot);
                return (
                  <GlassCard
                    key={slot.id}
                    style={[
                      styles.slotCard,
                      current ? { borderColor: withAlpha(colors.primary, isDark ? 0.5 : 0.35), borderWidth: 1.5, backgroundColor: withAlpha(colors.primary, isDark ? 0.08 : 0.06) } : null,
                    ]}
                  >
                    <View style={styles.slotHeader}>
                      <View style={[styles.timePill, { backgroundColor: withAlpha(colors.textTertiary, isDark ? 0.14 : 0.08), borderColor: withAlpha(colors.border, isDark ? 0.4 : 1) }]}>
                        <Ionicons name="time-outline" size={11} color={colors.textSecondary} />
                        <Text style={[typography.small, { color: colors.textSecondary, fontSize: 10 }]}>
                          {formatTime(slot.start_time)} - {formatTime(slot.end_time)}
                        </Text>
                      </View>
                      <Badge label={slotBadgeLabel(slot.slot_type)} color={slotBadgeColor(slot.slot_type, colors)} />
                      {current ? (
                        <View style={[styles.liveBadge, { backgroundColor: colors.primary, shadowColor: colors.primary, shadowOpacity: 0.35, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } }]}>
                          <View style={styles.liveDot} />
                          <Text style={[typography.small, { color: colors.textInverse, fontSize: 9, fontWeight: '700', letterSpacing: 0.5 }]}>NOW</Text>
                        </View>
                      ) : null}
                    </View>

                    <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={2}>
                      {slot.subjects?.name ?? 'Free Period'}
                    </Text>

                    {slot.profiles?.full_name ? (
                      <View style={styles.facultyRow}>
                        <Avatar name={slot.profiles.full_name} size={22} />
                        <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                          {slot.profiles.full_name}
                        </Text>
                        {slot.subjects?.code ? (
                          <Text style={[typography.caption, { color: colors.textTertiary }]}>· {slot.subjects.code}</Text>
                        ) : null}
                      </View>
                    ) : slot.subjects?.code ? (
                      <Text style={[typography.caption, { color: colors.textSecondary }]}>{slot.subjects.code}</Text>
                    ) : null}

                    {slot.room ? (
                      <>
                        <View style={[styles.divider, { backgroundColor: withAlpha(colors.divider, isDark ? 0.6 : 1) }]} />
                        <View style={styles.locationRow}>
                          <View style={[styles.locationIcon, { backgroundColor: withAlpha(colors.info, isDark ? 0.16 : 0.1) }]}>
                            <Ionicons name="location-outline" size={11} color={colors.info} />
                          </View>
                          <Text style={[typography.caption, { color: colors.textTertiary }]} numberOfLines={1}>
                            {slot.room}
                          </Text>
                        </View>
                      </>
                    ) : null}
                  </GlassCard>
                );
              })
            )}
          </View>
        </ScrollView>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  todayBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: radius.full, borderWidth: 1 },
  dayTab: { minWidth: 64, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing.sm, paddingHorizontal: spacing.md, borderRadius: radius.lg, gap: 2, borderWidth: 1, overflow: 'hidden' },
  todayDot: { width: 6, height: 6, borderRadius: 3, marginTop: 2 },
  legendCard: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap', padding: spacing.sm, borderRadius: radius.md, borderWidth: 1, marginBottom: spacing.sm },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  slotCard: { padding: spacing.lg, gap: spacing.sm, borderRadius: radius.lg },
  slotHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  timePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full, marginLeft: 'auto' },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#FFFFFF', opacity: 0.95 },
  facultyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 2 },
  divider: { height: StyleSheet.hairlineWidth, width: '100%', marginTop: spacing.xs },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  locationIcon: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
