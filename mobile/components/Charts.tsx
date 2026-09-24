import { useState } from 'react';
import { View, Text, StyleSheet, type LayoutChangeEvent } from 'react-native';
import { useAppTheme } from './theme';
import { spacing, radius, typography, withAlpha } from './theme';

export interface ChartDatum {
  label: string;
  value: number;
  color?: string;
}

interface ChartProps {
  data: ChartDatum[];
  height?: number;
  showGrid?: boolean;
  color?: string;
}

const PALETTE: readonly string[] = ['primary', 'success', 'warning'] as const;

function palette(colors: Record<string, string>, i: number, override?: string): string {
  if (override) return override;
  return colors[PALETTE[i % PALETTE.length]] ?? colors.primary;
}

function maxOf(d: ChartDatum[]): number {
  return Math.max(1, ...d.map((x) => x.value));
}

export function LineChart({ data, height = 160, showGrid = true, color }: ChartProps) {
  const { colors, isDark } = useAppTheme();
  const [width, setWidth] = useState(300);
  const max = maxOf(data);
  const stroke = color ?? colors.primary;
  const stepX = data.length > 1 ? width / (data.length - 1) : width;
  const pts = data.map((d, i) => ({
    x: i * stepX,
    y: height - 24 - (d.value / max) * (height - 48),
  }));

  function handleLayout(e: LayoutChangeEvent) {
    if (e.nativeEvent.layout.width) setWidth(e.nativeEvent.layout.width);
  }

  if (data.length === 0) {
    return (
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, height }]}>
        <View style={styles.emptyWrap}>
          <Text style={[typography.caption, { color: colors.textTertiary }]}>No data</Text>
        </View>
      </View>
    );
  }

  return (
    <View
      style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onLayout={handleLayout}
    >
      <View style={{ height, width: '100%' }}>
        {showGrid
          ? [0.25, 0.5, 0.75].map((p) => (
              <View
                key={p}
                style={[styles.grid, { top: p * height, backgroundColor: withAlpha(colors.primary, isDark ? 0.12 : 0.08) }]}
              />
            ))
          : null}
        <View
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 12,
            bottom: 24,
            borderRadius: radius.md,
            backgroundColor: withAlpha(stroke, isDark ? 0.16 : 0.08),
          }}
        />
        {pts.map((pt, i) => {
          if (i === pts.length - 1) return null;
          const n = pts[i + 1];
          const dx = n.x - pt.x;
          const dy = n.y - pt.y;
          const len = Math.sqrt(dx * dx + dy * dy);
          const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
          return (
            <View
              key={i}
              style={{
                position: 'absolute',
                left: pt.x,
                top: pt.y,
                width: len,
                height: 2.5,
                backgroundColor: stroke,
                borderRadius: 2,
                transform: [{ rotate: `${ang}deg` }],
              }}
            />
          );
        })}
        {pts.map((pt, i) => (
          <View
            key={`d${i}`}
            style={{
              position: 'absolute',
              left: pt.x - 7,
              top: pt.y - 7,
              width: 14,
              height: 14,
              borderRadius: 7,
              borderWidth: 2,
              borderColor: colors.surface,
              backgroundColor: stroke,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: colors.surface }} />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {data.map((d, i) => (
          <Text
            key={i}
            style={[typography.caption, { color: colors.textTertiary, flex: 1, textAlign: 'center' }]}
            numberOfLines={1}
          >
            {d.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

export function BarChart({ data, height = 160, showGrid = true, color }: ChartProps) {
  const { colors, isDark } = useAppTheme();
  const max = maxOf(data);

  if (data.length === 0) {
    return (
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, height }]}>
        <View style={styles.emptyWrap}>
          <Text style={[typography.caption, { color: colors.textTertiary }]}>No data</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={{ height, width: '100%' }}>
        {showGrid ? (
          <View style={StyleSheet.absoluteFill}>
            {[0.25, 0.5, 0.75].map((p) => (
              <View
                key={p}
                style={[styles.grid, { top: p * height, backgroundColor: withAlpha(colors.primary, isDark ? 0.1 : 0.07) }]}
              />
            ))}
          </View>
        ) : null}
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, flex: 1 }}>
          {data.map((d, i) => {
            const h = (d.value / max) * (height - 32);
            const c = palette(colors as unknown as Record<string, string>, i, d.color ?? color);
            return (
              <View key={i} style={{ flex: 1, alignItems: 'center' }}>
                <View
                  style={{
                    width: '100%',
                    height: height - 32,
                    borderRadius: radius.md,
                    backgroundColor: withAlpha(c, isDark ? 0.14 : 0.08),
                    justifyContent: 'flex-end',
                    overflow: 'hidden',
                  }}
                >
                  <View
                    style={{
                      height: Math.max(4, h),
                      backgroundColor: c,
                      borderRadius: radius.md,
                      borderTopWidth: 1,
                      borderTopColor: withAlpha('#FFFFFF', 0.28),
                    }}
                  />
                </View>
                <Text
                  style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.xs, textAlign: 'center' }]}
                  numberOfLines={1}
                >
                  {d.label}
                </Text>
                <Text style={[typography.small, { color: colors.text, fontWeight: '600', textAlign: 'center' }]}>
                  {d.value}
                </Text>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
}

export function RadarChart({ data, height = 180, showGrid = true }: ChartProps) {
  const { colors, isDark } = useAppTheme();
  const size = Math.min(height, 220);
  const cx = size / 2;
  const cy = size / 2;
  const max = maxOf(data);
  const outerR = size / 2 - 18;

  if (data.length === 0) {
    return (
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, height: size }]}>
        <View style={styles.emptyWrap}>
          <Text style={[typography.caption, { color: colors.textTertiary }]}>No data</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, alignItems: 'center' }]}>
      <View style={{ width: size, height: size }}>
        {showGrid
          ? [0.3, 0.6, 1].map((s) => (
              <View
                key={s}
                style={{
                  position: 'absolute',
                  width: rSize(outerR, s),
                  height: rSize(outerR, s),
                  borderRadius: rSize(outerR, s) / 2,
                  borderWidth: 1,
                  borderColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1),
                  left: cx - outerR * s,
                  top: cy - outerR * s,
                }}
              />
            ))
          : null}
        {data.map((_, i) => {
          const a = (i / data.length) * 360 - 90;
          return (
            <View
              key={i}
              style={{
                position: 'absolute',
                left: cx,
                top: cy,
                width: outerR,
                height: 1,
                backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.12),
                transform: [{ rotate: `${a}deg` }],
              }}
            />
          );
        })}
        {data.map((d, i) => {
          const ang = (i / data.length) * 2 * Math.PI - Math.PI / 2;
          const rr = (d.value / max) * outerR;
          const x = cx + Math.cos(ang) * rr;
          const y = cy + Math.sin(ang) * rr;
          const c = palette(colors as unknown as Record<string, string>, i, d.color);
          return (
            <View
              key={i}
              style={{
                position: 'absolute',
                left: x - 5,
                top: y - 5,
                width: 10,
                height: 10,
                borderRadius: 5,
                borderWidth: 2,
                borderColor: colors.surface,
                backgroundColor: c,
              }}
            />
          );
        })}
        <View
          style={{
            position: 'absolute',
            left: cx - 4,
            top: cy - 4,
            width: 8,
            height: 8,
            borderRadius: 4,
            borderWidth: 2,
            borderColor: colors.surface,
            backgroundColor: colors.primary,
          }}
        />
      </View>
      <View style={styles.legend}>
        {data.map((d, i) => (
          <View key={i} style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: palette(colors as unknown as Record<string, string>, i, d.color) }]} />
            <Text style={[typography.caption, { color: colors.textSecondary }]}>{d.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function rSize(r: number, s: number): number {
  return r * 2 * s;
}

export function PieChart({ data, height = 180 }: ChartProps) {
  const { colors, isDark } = useAppTheme();
  const size = Math.min(height, 180);
  const total = data.reduce((s, d) => s + Math.max(0, d.value), 0) || 1;
  let acc = 0;

  if (data.length === 0) {
    return (
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, height: size }]}>
        <View style={styles.emptyWrap}>
          <Text style={[typography.caption, { color: colors.textTertiary }]}>No data</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, alignItems: 'center' }]}>
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 1,
          borderColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1),
          backgroundColor: isDark ? withAlpha(colors.primary, 0.08) : withAlpha(colors.primary, 0.06),
          overflow: 'hidden',
        }}
      >
        <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', flexDirection: 'row' }}>
          {data.map((d, i) => {
            const c = palette(colors as unknown as Record<string, string>, i, d.color);
            return (
              <View
                key={i}
                style={{
                  flex: d.value / total,
                  backgroundColor: withAlpha(c, 0.92),
                  borderRightWidth: i < data.length - 1 ? 2 : 0,
                  borderRightColor: colors.surface,
                }}
              />
            );
          })}
        </View>
        <View
          style={{
            position: 'absolute',
            width: size * 0.42,
            height: size * 0.42,
            borderRadius: (size * 0.42) / 2,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
            left: size * 0.29,
            top: size * 0.29,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Text style={[typography.captionMedium, { color: colors.textSecondary }]}>Total</Text>
          <Text style={[typography.subtitle, { color: colors.text, fontSize: 16 }]}>{total}</Text>
        </View>
        {data.map((d, i) => {
          const start = acc / total;
          acc += d.value;
          const mid = start + d.value / total / 2;
          const ang = mid * 360 - 90;
          const rr = size / 2 - 10;
          const rad = (ang * Math.PI) / 180;
          const x = size / 2 + Math.cos(rad) * rr - 6;
          const y = size / 2 + Math.sin(rad) * rr - 6;
          const c = palette(colors as unknown as Record<string, string>, i, d.color);
          return (
            <View
              key={i}
              style={{
                position: 'absolute',
                left: x,
                top: y,
                width: 12,
                height: 12,
                borderRadius: 6,
                backgroundColor: c,
                borderWidth: 2,
                borderColor: colors.surface,
              }}
            />
          );
        })}
      </View>
      <View style={styles.legend}>
        {data.map((d, i) => (
          <View key={i} style={styles.legendItem}>
            <View style={[styles.swatch, { backgroundColor: palette(colors as unknown as Record<string, string>, i, d.color) }]} />
            <Text style={[typography.caption, { color: colors.textSecondary }]}>
              {d.label} {Math.round((d.value / total) * 100)}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg,
    overflow: 'hidden',
  },
  grid: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: StyleSheet.hairlineWidth,
  },
  labels: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    marginTop: spacing.md,
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 3,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
