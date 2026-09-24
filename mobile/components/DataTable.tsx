import { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from './theme';
import { spacing, radius, typography, withAlpha } from './theme';

export interface DataTableColumn {
  key: string;
  label: string;
  width?: number;
  sortable?: boolean;
  align?: 'left' | 'center' | 'right';
}

export interface DataTableProps {
  columns: DataTableColumn[];
  data: Record<string, unknown>[];
  onSort?: (key: string, direction: 'asc' | 'desc') => void;
  onRowPress?: (row: Record<string, unknown>, index: number) => void;
  emptyTitle?: string;
  emptyMessage?: string;
  style?: ViewStyle;
}

type SortDir = 'asc' | 'desc' | null;

export function DataTable({ columns, data, onSort, onRowPress, emptyTitle = 'No data', emptyMessage = 'There are no rows to display.', style }: DataTableProps) {
  const { colors, isDark } = useAppTheme();
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>(null);

  const sorted = useMemo(() => {
    if (!sortKey || !sortDir || onSort) return data;
    const col = columns.find((c) => c.key === sortKey);
    if (!col) return data;
    const dir = sortDir === 'asc' ? 1 : -1;
    return [...data].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  }, [data, sortKey, sortDir, onSort, columns]);

  function handleHeaderPress(col: DataTableColumn) {
    if (!col.sortable) return;
    let nextDir: SortDir = 'asc';
    if (sortKey === col.key) nextDir = sortDir === 'asc' ? 'desc' : sortDir === 'desc' ? null : 'asc';
    if (nextDir === null) {
      setSortKey(null);
      setSortDir(null);
      return;
    }
    setSortKey(col.key);
    setSortDir(nextDir);
    onSort?.(col.key, nextDir);
  }

  const totalWidth = columns.reduce((sum, c) => sum + (c.width ?? 120), 0);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderTopColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.95)',
        },
        style,
      ]}
    >
      <ScrollView horizontal showsHorizontalScrollIndicator={false} bounces={false}>
        <View style={{ minWidth: '100%', width: totalWidth }}>
          <View style={[styles.headerRow, { backgroundColor: isDark ? withAlpha(colors.primary, 0.08) : withAlpha(colors.primary, 0.04), borderBottomColor: colors.divider }]}>
            {columns.map((col) => (
              <TouchableOpacity
                key={col.key}
                disabled={!col.sortable}
                onPress={() => handleHeaderPress(col)}
                activeOpacity={col.sortable ? 0.6 : 1}
                style={[styles.headerCell, { width: col.width ?? 120, alignItems: col.align === 'right' ? 'flex-end' : col.align === 'center' ? 'center' : 'flex-start' }]}
              >
                <View style={styles.headerCellInner}>
                  <Text style={[typography.captionMedium, { color: colors.textSecondary, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 }]}>{col.label}</Text>
                  {col.sortable ? (
                    <View style={{ marginLeft: 4, opacity: sortKey === col.key ? 1 : 0.35 }}>
                      <Ionicons
                        name={sortKey === col.key && sortDir === 'desc' ? 'arrow-down' : sortKey === col.key && sortDir === 'asc' ? 'arrow-up' : 'swap-vertical'}
                        size={13}
                        color={sortKey === col.key ? colors.primary : colors.textTertiary}
                      />
                    </View>
                  ) : null}
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {sorted.length === 0 ? (
            <View style={[styles.emptyWrap, { borderTopColor: colors.divider }]}>
              <View style={[styles.emptyIcon, { backgroundColor: withAlpha(colors.primary, isDark ? 0.14 : 0.07), borderColor: withAlpha(colors.primary, isDark ? 0.22 : 0.12) }]}>
                <Ionicons name="layers-outline" size={24} color={colors.primary} />
              </View>
              <Text style={[typography.bodyMedium, { color: colors.text, marginTop: spacing.md, fontWeight: '600' }]}>{emptyTitle}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 4, textAlign: 'center', maxWidth: 260 }]}>{emptyMessage}</Text>
            </View>
          ) : (
            sorted.map((row, idx) => {
              const isLast = idx === sorted.length - 1;
              const RowWrapper: React.ComponentType<{ children: React.ReactNode }> = onRowPress
                ? ({ children }: { children: React.ReactNode }) => (
                    <TouchableOpacity onPress={() => onRowPress(row, idx)} activeOpacity={0.6} style={[styles.row, !isLast && { borderBottomColor: colors.divider, borderBottomWidth: StyleSheet.hairlineWidth }, idx % 2 === 1 && { backgroundColor: isDark ? withAlpha(colors.primary, 0.04) : withAlpha(colors.primary, 0.015) }]}>
                      {children}
                    </TouchableOpacity>
                  )
                : ({ children }: { children: React.ReactNode }) => (
                    <View style={[styles.row, !isLast && { borderBottomColor: colors.divider, borderBottomWidth: StyleSheet.hairlineWidth }, idx % 2 === 1 && { backgroundColor: isDark ? withAlpha(colors.primary, 0.04) : withAlpha(colors.primary, 0.015) }]}>
                      {children}
                    </View>
                  );

              return (
                <RowWrapper key={idx}>
                  {columns.map((col) => {
                    const raw = row[col.key];
                    const display = raw == null ? '-' : String(raw);
                    return (
                      <View key={col.key} style={[styles.cell, { width: col.width ?? 120, alignItems: col.align === 'right' ? 'flex-end' : col.align === 'center' ? 'center' : 'flex-start' }]}>
                        <Text style={[typography.body, { fontSize: 14, color: colors.text }]} numberOfLines={1}>
                          {display}
                        </Text>
                      </View>
                    );
                  })}
                  {onRowPress ? <Ionicons name="chevron-forward" size={14} color={colors.textTertiary} style={{ marginLeft: spacing.sm, alignSelf: 'center' }} /> : null}
                </RowWrapper>
              );
            })
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    minHeight: 44,
  },
  headerCell: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    justifyContent: 'center',
  },
  headerCellInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingRight: spacing.sm,
  },
  cell: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.huge,
    paddingHorizontal: spacing.xl,
  },
  emptyIcon: {
    width: 56,
    height: 56,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
});
