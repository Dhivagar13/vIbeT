import { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from './theme';
import { spacing, radius, typography, withAlpha } from './theme';

function toKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function sameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function startOfMonth(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), 1);
}

function daysInMonth(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

function isBeforeDay(a: Date, b: Date): boolean {
  const da = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const db = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return da.getTime() < db.getTime();
}

function isAfterDay(a: Date, b: Date): boolean {
  const da = new Date(a.getFullYear(), a.getMonth(), a.getDate());
  const db = new Date(b.getFullYear(), b.getMonth(), b.getDate());
  return da.getTime() > db.getTime();
}

const WEEK_DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export interface CalendarProps {
  value?: Date | null;
  onChange: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
  markedDates?: Record<string, { dotColor?: string; marked?: boolean }>;
}

export function Calendar({ value, onChange, minDate, maxDate, markedDates }: CalendarProps) {
  const { colors, isDark } = useAppTheme();
  const [visibleMonth, setVisibleMonth] = useState(() => (value ? startOfMonth(value) : startOfMonth(new Date())));
  const today = useMemo(() => new Date(), []);

  const monthLabel = useMemo(
    () => visibleMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    [visibleMonth],
  );

  const grid = useMemo(() => {
    const first = startOfMonth(visibleMonth);
    const total = daysInMonth(visibleMonth);
    let startIndex = first.getDay() - 1;
    if (startIndex < 0) startIndex = 6;
    const cells: Array<Date | null> = [];
    for (let i = 0; i < startIndex; i++) cells.push(null);
    for (let d = 1; d <= total; d++) cells.push(new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), d));
    const remainder = cells.length % 7;
    if (remainder !== 0) for (let i = 0; i < 7 - remainder; i++) cells.push(null);
    return cells;
  }, [visibleMonth]);

  function shiftMonth(delta: number) {
    setVisibleMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  }

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderTopColor: isDark ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.95)',
        },
      ]}
    >
      <View style={styles.header}>
        <TouchableOpacity onPress={() => shiftMonth(-1)} hitSlop={10} style={[styles.navBtn, { backgroundColor: withAlpha(colors.primary, isDark ? 0.16 : 0.08) }]}>
          <Ionicons name="chevron-back" size={18} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[typography.subtitle, { color: colors.text, fontSize: 16 }]}>{monthLabel}</Text>
        <TouchableOpacity onPress={() => shiftMonth(1)} hitSlop={10} style={[styles.navBtn, { backgroundColor: withAlpha(colors.primary, isDark ? 0.16 : 0.08) }]}>
          <Ionicons name="chevron-forward" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.weekRow, { borderBottomColor: colors.divider }]}>
        {WEEK_DAYS.map((w) => (
          <Text key={w} style={[styles.weekLabel, typography.small, { color: colors.textTertiary }]}>
            {w}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
        {grid.map((date, idx) => {
          if (!date) return <View key={`e-${idx}`} style={styles.cell} />;
          const key = toKey(date);
          const isToday = sameDay(date, today);
          const isSelected = value ? sameDay(date, value) : false;
          const isDisabled = (minDate && isBeforeDay(date, minDate)) || (maxDate && isAfterDay(date, maxDate)) || false;
          const marked = markedDates?.[key];
          const dotColor = marked?.dotColor ?? colors.primary;

          return (
            <View key={key} style={styles.cell}>
              <TouchableOpacity
                disabled={isDisabled}
                onPress={() => onChange(date)}
                activeOpacity={0.7}
                style={[
                  styles.dayBtn,
                  isSelected && { backgroundColor: colors.primary, borderColor: withAlpha('#FFFFFF', 0.28) },
                  isToday && !isSelected && { borderColor: colors.primary, borderWidth: 1.5 },
                  isDisabled && { opacity: 0.32 },
                  !isSelected && !isToday && { borderColor: 'transparent', borderWidth: 1 },
                ]}
              >
                <Text
                  style={[
                    typography.bodyMedium,
                    { fontSize: 14, fontWeight: isSelected ? '700' : isToday ? '600' : '500' },
                    { color: isSelected ? colors.textInverse : isDisabled ? colors.textTertiary : colors.text },
                  ]}
                >
                  {date.getDate()}
                </Text>
                {marked?.marked !== false && marked ? (
                  <View style={[styles.dot, { backgroundColor: isSelected ? colors.textInverse : dotColor }]} />
                ) : null}
              </TouchableOpacity>
            </View>
          );
        })}
      </View>

      <View style={[styles.footer, { borderTopColor: colors.divider }]}>
        <TouchableOpacity
          onPress={() => {
            const now = new Date();
            setVisibleMonth(startOfMonth(now));
            onChange(now);
          }}
          style={[styles.todayBtn, { borderColor: withAlpha(colors.primary, isDark ? 0.3 : 0.18), backgroundColor: withAlpha(colors.primary, isDark ? 0.12 : 0.06) }]}
        >
          <Text style={[typography.captionMedium, { color: colors.primary }]}>Today</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  navBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  weekRow: {
    flexDirection: 'row',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingBottom: spacing.sm,
    marginBottom: spacing.sm,
  },
  weekLabel: {
    flex: 1,
    textAlign: 'center',
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.2857%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 2,
  },
  dayBtn: {
    width: '100%',
    height: '100%',
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    gap: 1,
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    marginTop: 1,
  },
  footer: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
  },
  todayBtn: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    borderWidth: 1,
  },
});
