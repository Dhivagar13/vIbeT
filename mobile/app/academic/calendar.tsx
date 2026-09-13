import { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../components/ui';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { useAcademicEvents } from '../../hooks/calendar';
import type { AcademicEvent, AcademicEventType } from '../../lib/api/calendar';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const TYPE_META: Record<AcademicEventType, { label: string; icon: keyof typeof Ionicons.glyphMap; colorKey: string }> = {
  exam: { label: 'Exam', icon: 'document-text-outline', colorKey: 'error' },
  holiday: { label: 'Holiday', icon: 'sunny-outline', colorKey: 'success' },
  deadline: { label: 'Deadline', icon: 'alarm-outline', colorKey: 'warning' },
  event: { label: 'Event', icon: 'calendar-outline', colorKey: 'info' },
};

const FILTERS: (AcademicEventType | 'all')[] = ['all', 'exam', 'holiday', 'deadline', 'event'];

function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function typeColor(type: AcademicEventType, colors: ReturnType<typeof useAppTheme>['colors']): string {
  if (type === 'exam') return colors.error;
  if (type === 'holiday') return colors.success;
  if (type === 'deadline') return colors.warning;
  return colors.info;
}

export default function AcademicCalendarScreen() {
  const { colors } = useAppTheme();
  const { events, loading, refresh } = useAcademicEvents();
  const [cursor, setCursor] = useState(() => new Date());
  const [selected, setSelected] = useState(() => toISO(new Date()));
  const [filter, setFilter] = useState<AcademicEventType | 'all'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const year = cursor.getFullYear();
  const month = cursor.getMonth();

  const filtered = useMemo(() => {
    if (filter === 'all') return events;
    return events.filter((e) => e.type === filter);
  }, [events, filter]);

  const monthEvents = useMemo(() => {
    const prefix = `${year}-${String(month + 1).padStart(2, '0')}`;
    return filtered.filter((e) => e.date.startsWith(prefix));
  }, [filtered, year, month]);

  const byDate = useMemo(() => {
    const map: Record<string, AcademicEvent[]> = {};
    for (const e of filtered) {
      if (!map[e.date]) map[e.date] = [];
      map[e.date].push(e);
    }
    return map;
  }, [filtered]);

  const selectedEvents = byDate[selected] ?? [];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startDay = new Date(year, month, 1).getDay();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  while (cells.length < 42) cells.push(null);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  const goPrev = () => setCursor(new Date(year, month - 1, 1));
  const goNext = () => setCursor(new Date(year, month + 1, 1));
  const goToday = () => {
    const t = new Date();
    setCursor(new Date(t.getFullYear(), t.getMonth(), 1));
    setSelected(toISO(t));
  };

  if (loading) {
    return (
      <Screen>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.md }}>
          <SkeletonLoader width={140} height={28} borderRadius={radius.md} />
          <SkeletonLoader width={72} height={32} borderRadius={radius.full} />
        </View>
        <View style={{ flexDirection: 'row', gap: 6, marginBottom: spacing.md }}>
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <SkeletonLoader key={i} height={36} borderRadius={radius.md} style={{ flex: 1 }} />
          ))}
        </View>
        <SkeletonLoader height={240} borderRadius={radius.lg} />
        <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
          {[1, 2].map((i) => (
            <Card key={i}><SkeletonLoader height={20} width="60%" /><SkeletonLoader height={14} width="90%" style={{ marginTop: spacing.sm }} /></Card>
          ))}
        </View>
      </Screen>
    );
  }

  return (
    <Screen style={{ padding: spacing.lg }}>
      <View style={styles.headerRow}>
        <Text style={[typography.heading, { color: colors.text }]}>{MONTHS[month]} {year}</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <TouchableOpacity onPress={goToday} style={[styles.todayBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[typography.captionMedium, { color: colors.textSecondary }]}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={goPrev} style={[styles.navBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="chevron-back" size={18} color={colors.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={goNext} style={[styles.navBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="chevron-forward" size={18} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginBottom: spacing.md }}>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          {FILTERS.map((f) => {
            const active = f === filter;
            return (
              <TouchableOpacity
                key={f}
                onPress={() => setFilter(f)}
                activeOpacity={0.7}
                style={[styles.filterChip, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }]}
              >
                <Text style={[typography.captionMedium, { color: active ? colors.textInverse : colors.textSecondary }]}>{f === 'all' ? 'All' : TYPE_META[f as AcademicEventType].label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>

      <View style={styles.legendRow}>
        {(Object.keys(TYPE_META) as AcademicEventType[]).map((t) => (
          <View key={t} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: typeColor(t, colors) }]} />
            <Text style={[typography.caption, { color: colors.textSecondary }]}>{TYPE_META[t].label}</Text>
          </View>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />} style={{ flex: 1 }}>
        <View style={[styles.calendarCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.weekdayRow}>
            {WEEKDAYS.map((w) => (
              <Text key={w} style={[typography.captionMedium, { color: colors.textTertiary, flex: 1, textAlign: 'center' }]}>{w}</Text>
            ))}
          </View>
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          <View style={styles.grid}>
            {cells.map((day, idx) => {
              if (day === null) return <View key={idx} style={styles.cell} />;
              const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const evs = byDate[iso] ?? [];
              const isSelected = iso === selected;
              const isToday = iso === toISO(new Date());
              return (
                <TouchableOpacity key={idx} activeOpacity={0.7} onPress={() => setSelected(iso)} style={[styles.cell, isSelected ? { backgroundColor: colors.primary, borderRadius: radius.md } : null, isToday && !isSelected ? { borderColor: colors.primary, borderWidth: 1.5, borderRadius: radius.md } : null]}>
                  <Text style={[typography.captionMedium, { textAlign: 'center', color: isSelected ? colors.textInverse : colors.text }]}>{day}</Text>
                  {evs.length > 0 ? (
                    <View style={styles.dotsRow}>
                      {evs.slice(0, 3).map((e) => (
                        <View key={e.id} style={[styles.dot, { backgroundColor: isSelected ? colors.textInverse : typeColor(e.type, colors) }]} />
                      ))}
                      {evs.length > 3 ? <Text style={[typography.small, { color: isSelected ? colors.textInverse : colors.textTertiary, fontSize: 8 }]}>+{evs.length - 3}</Text> : null}
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
          <View style={styles.sectionHeader}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>{selected} · {selectedEvents.length} {selectedEvents.length === 1 ? 'event' : 'events'}</Text>
            <View style={[styles.countBadge, { backgroundColor: colors.primaryTint }]}>
              <Text style={[typography.captionMedium, { color: colors.primary }]}>{monthEvents.length} this month</Text>
            </View>
          </View>

          {selectedEvents.length === 0 ? (
            <Card><EmptyState icon="calendar-outline" title="No events" message="No academic events on this date." /></Card>
          ) : (
            selectedEvents.map((ev) => (
              <View key={ev.id} style={[styles.eventCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={[styles.eventStripe, { backgroundColor: typeColor(ev.type, colors) }]} />
                <View style={{ flex: 1, gap: 4 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                    <View style={[styles.typePill, { backgroundColor: withAlpha(typeColor(ev.type, colors), 0.12) }]}>
                      <Ionicons name={TYPE_META[ev.type].icon} size={12} color={typeColor(ev.type, colors)} />
                      <Text style={[typography.small, { color: typeColor(ev.type, colors), fontSize: 11 }]}>{TYPE_META[ev.type].label}</Text>
                    </View>
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>{ev.date}</Text>
                  </View>
                  <Text style={[typography.bodyMedium, { color: colors.text }]}>{ev.title}</Text>
                  {ev.description ? <Text style={[typography.caption, { color: colors.textSecondary }]}>{ev.description}</Text> : null}
                </View>
              </View>
            ))
          )}

          {monthEvents.length > 0 ? (
            <View style={{ marginTop: spacing.md }}>
              <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>Upcoming this month</Text>
              {monthEvents.filter((e) => e.date !== selected).slice(0, 4).map((ev) => (
                <TouchableOpacity key={ev.id} activeOpacity={0.7} onPress={() => setSelected(ev.date)} style={[styles.upcomingRow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={[styles.upcomingDot, { backgroundColor: typeColor(ev.type, colors) }]} />
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.captionMedium, { color: colors.text }]} numberOfLines={1}>{ev.title}</Text>
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>{ev.date} · {TYPE_META[ev.type].label}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                </TouchableOpacity>
              ))}
            </View>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md },
  todayBtn: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: radius.full, borderWidth: 1 },
  navBtn: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  filterChip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: radius.full, borderWidth: 1 },
  legendRow: { flexDirection: 'row', gap: spacing.md, flexWrap: 'wrap', marginBottom: spacing.md },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  calendarCard: { borderRadius: radius.lg, borderWidth: 1, padding: spacing.sm, overflow: 'hidden' },
  weekdayRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm },
  divider: { height: StyleSheet.hairlineWidth, width: '100%' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: spacing.sm },
  cell: { width: '14.285%', aspectRatio: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 4, gap: 3 },
  dotsRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 2, minHeight: 6 },
  dot: { width: 6, height: 6, borderRadius: 3 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  countBadge: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full },
  eventCard: { flexDirection: 'row', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, overflow: 'hidden' },
  eventStripe: { width: 4, borderRadius: 2, alignSelf: 'stretch' },
  typePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.full },
  upcomingRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, borderWidth: 1, marginTop: spacing.sm },
  upcomingDot: { width: 10, height: 10, borderRadius: 5 },
});
