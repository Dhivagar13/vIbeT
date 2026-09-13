import { useState, useEffect, Children, isValidElement } from 'react';
import { Dimensions, View, StyleSheet, type ViewStyle, type StyleProp } from 'react-native';
import { spacing } from './theme';

// ---- Breakpoints ----
export const BREAKPOINTS = {
  mobile: 375,
  tablet: 768,
  desktop: 1024,
  large: 1440,
} as const;

export type Breakpoint = 'mobile' | 'tablet' | 'desktop' | 'large';

function resolveBreakpoint(width: number): Breakpoint {
  if (width >= BREAKPOINTS.large) return 'large';
  if (width >= BREAKPOINTS.desktop) return 'desktop';
  if (width >= BREAKPOINTS.tablet) return 'tablet';
  return 'mobile';
}

// ---- useBreakpoint ----
export interface BreakpointState {
  breakpoint: Breakpoint;
  width: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isLarge: boolean;
  isTabletUp: boolean;
  isDesktopUp: boolean;
}

export function useBreakpoint(): BreakpointState {
  const [width, setWidth] = useState(() => Dimensions.get('window').width);

  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => {
      setWidth(window.width);
    });
    return () => {
      const maybeSub = sub as unknown as { remove?: () => void };
      if (typeof maybeSub?.remove === 'function') maybeSub.remove();
    };
  }, []);

  const breakpoint = resolveBreakpoint(width);

  return {
    breakpoint,
    width,
    isMobile: breakpoint === 'mobile',
    isTablet: breakpoint === 'tablet',
    isDesktop: breakpoint === 'desktop',
    isLarge: breakpoint === 'large',
    isTabletUp: width >= BREAKPOINTS.tablet,
    isDesktopUp: width >= BREAKPOINTS.desktop,
  };
}

/** Pick a value per breakpoint, fallback to mobile if missing. */
export function useBreakpointValue<T>(values: Partial<Record<Breakpoint, T>> & { mobile: T }): T {
  const { breakpoint } = useBreakpoint();
  return values[breakpoint] ?? values.mobile;
}

// ---- ResponsiveContainer ----
export interface ResponsiveContainerProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  /** Gap between items, defaults to spacing.lg (16) */
  gap?: number;
  /** Max width of centered content, defaults to BREAKPOINTS.large */
  maxWidth?: number;
  /** Center the container horizontally when wider than maxWidth */
  centered?: boolean;
  /** Column counts per breakpoint. Mobile is always 1 (stacked). */
  columns?: {
    tablet?: number;
    desktop?: number;
    large?: number;
  };
  /** Optional outer padding horizontal */
  paddingHorizontal?: number;
}

export function ResponsiveContainer({
  children,
  style,
  contentStyle,
  gap = spacing.lg,
  maxWidth = BREAKPOINTS.large,
  centered = true,
  columns = { tablet: 2, desktop: 3, large: 3 },
  paddingHorizontal,
}: ResponsiveContainerProps) {
  const { breakpoint, isMobile } = useBreakpoint();

  const columnCount = isMobile
    ? 1
    : breakpoint === 'tablet'
      ? (columns.tablet ?? 2)
      : breakpoint === 'desktop'
        ? (columns.desktop ?? 3)
        : (columns.large ?? 3);

  const isStacked = columnCount === 1;

  // Compute item width as percentage minus gap compensation
  // For N columns with gap G, item width = (100% - G*(N-1)) / N
  // We use flexBasis with percentage and let gap handle spacing
  const items = Children.toArray(children);

  const outerHorizontalPadding = paddingHorizontal ?? (isMobile ? spacing.lg : spacing.xl);

  return (
    <View
      style={[
        styles.outer,
        centered && { maxWidth, alignSelf: 'center', width: '100%' },
        { paddingHorizontal: outerHorizontalPadding },
        style,
      ]}
    >
      <View
        style={[
          isStacked ? styles.stacked : styles.grid,
          // gap is supported on RN 0.71+ (and web). Fallback via margin handled by item wrappers
          { gap } as ViewStyle,
          contentStyle,
        ]}
      >
        {items.map((child, index) => {
          // Ensure stable key: prefer element key, else index
          const key = isValidElement(child) && child.key != null ? String(child.key) : `rc-${index}`;
          if (isStacked) {
            return (
              <View key={key} style={styles.stackedItem}>
                {child}
              </View>
            );
          }
          // Grid item: flex basis based on column count
          // Use width calc via percentage so gap is respected by flexWrap
          const basisPercent = 100 / columnCount;
          return (
            <View
              key={key}
              style={[
                styles.gridItem,
                // Subtract gap compensation: each item loses (gap * (N-1)/N) from its basis
                // We use flexBasis as percentage; gap handles the rest visually
                { flexBasis: `${basisPercent}%`, maxWidth: `${basisPercent}%` } as unknown as ViewStyle,
              ]}
            >
              <View style={{ flex: 1 }}>{child}</View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

// ---- Responsive visibility helpers ----
export function ShowOnTabletUp({ children }: { children: React.ReactNode }) {
  const { isTabletUp } = useBreakpoint();
  if (!isTabletUp) return null;
  return <>{children}</>;
}

export function ShowOnMobileOnly({ children }: { children: React.ReactNode }) {
  const { isMobile } = useBreakpoint();
  if (!isMobile) return null;
  return <>{children}</>;
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
  },
  stacked: {
    flexDirection: 'column',
    width: '100%',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
  },
  stackedItem: {
    width: '100%',
  },
  gridItem: {
    flexGrow: 0,
    flexShrink: 0,
    // flexBasis set dynamically per item
  },
});
