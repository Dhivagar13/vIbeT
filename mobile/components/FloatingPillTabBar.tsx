import { Fragment, useContext, useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import type { BottomTabBarProps } from '../lib/navigation';
import { BottomTabBarHeightCallbackContext } from '../lib/navigation';
import { TAB_DEFS, ROLE_TABS } from '../lib/tabs';
import type { RoleMode, TabName, TabDef } from '../lib/tabs';
import { useAuthStore } from '../stores/authStore';
import { useAppTheme } from './theme';
import { useUnreadCount } from '../hooks/notifications';
import { usePendingDoubtsCount } from '../hooks/doubts';
import { useAdminPendingCount } from '../hooks/useAdminPendingCount';

const BAR_HEIGHT = 68;
const BAR_RADIUS = 34;
const INSET_X = 18;
const INSET_BOTTOM = 16;
const PAD = 6;
const ICON_SIZE = 22;
const LABEL_SIZE = 10;

const EASE_SLIDE = Easing.bezier(0.32, 0.72, 0, 1);

const AnimatedIcon = Animated.createAnimatedComponent(Ionicons);

function PillItem({
  def,
  focused,
  showLabel,
  colors,
  badgeCount,
  onPress,
  onLongPress,
}: {
  def: TabDef;
  focused: boolean;
  showLabel: boolean;
  colors: ReturnType<typeof useAppTheme>['colors'];
  badgeCount?: number;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const pressScale = useSharedValue(1);

  const itemStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value }],
  }));

  const iconStyle = useAnimatedStyle(() => ({
    color: withTiming(focused ? colors.textInverse : colors.textTertiary, { duration: 250 }),
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={def.label}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => {
        pressScale.value = withSpring(0.88, { damping: 14, stiffness: 320 });
      }}
      onPressOut={() => {
        pressScale.value = withSpring(1.0, { damping: 14, stiffness: 320 });
      }}
      style={styles.item}
    >
      <Animated.View style={[styles.content, itemStyle]}>
        <View style={styles.iconWrap}>
          <AnimatedIcon name={def.icon} size={ICON_SIZE} style={iconStyle} />
          {badgeCount !== undefined && badgeCount > 0 && (
            <View
              style={[
                styles.badgeDot,
                { backgroundColor: colors.error, borderColor: colors.surface },
              ]}
              accessibilityLabel={`${badgeCount} pending`}
            />
          )}
        </View>
        {showLabel ? (
          <Animated.Text
            numberOfLines={1}
            style={[
              styles.label,
              {
                fontSize: LABEL_SIZE,
                lineHeight: LABEL_SIZE * 1.2,
                color: focused ? colors.textInverse : colors.textTertiary,
              },
            ]}
          >
            {def.label}
          </Animated.Text>
        ) : null}
      </Animated.View>
    </Pressable>
  );
}

export function FloatingPillTabBar({ state, navigation, insets }: BottomTabBarProps) {
  const { colors, isDark } = useAppTheme();
  const role = useAuthStore((s) => s.profile?.role);
  const { count: unreadCount } = useUnreadCount(30000);
  const { count: pendingDoubts } = usePendingDoubtsCount(30000);
  const { count: adminPending } = useAdminPendingCount(30000);
  const mode: RoleMode = role === 'admin' ? 'admin' : role === 'faculty' ? 'faculty' : 'student';
  const onHeightChange = useContext(BottomTabBarHeightCallbackContext);
  const [barWidth, setBarWidth] = useState(0);
  const chipX = useSharedValue(0);

  const routeByName = new Map<string, (typeof state.routes)[number]>(
    state.routes.map((route) => [route.name, route]),
  );
  const visibleRoutes = ROLE_TABS[mode]
    .map((name) => routeByName.get(name))
    .filter((route): route is (typeof state.routes)[number] => route !== undefined);
  const count = visibleRoutes.length;
  const showLabel = count <= 5;

  const focusedKey = state.routes[state.index]?.key;
  const activePos = Math.max(
    0,
    visibleRoutes.findIndex((route) => route.key === focusedKey),
  );

  useEffect(() => {
    const chipW = barWidth > 0 && count > 0 ? (barWidth - PAD * 2) / count : 0;
    chipX.value = withTiming(activePos * chipW, { duration: 380, easing: EASE_SLIDE });
  }, [activePos, barWidth, count, chipX]);

  useEffect(() => {
    if (!ROLE_TABS[mode].includes(state.routes[state.index].name as TabName)) {
      navigation.navigate('index');
    }
  }, [mode, navigation, state.index, state.routes]);

  useEffect(() => {
    onHeightChange?.(BAR_HEIGHT + insets.bottom + INSET_BOTTOM);
  }, [insets.bottom, onHeightChange]);

  const chipStyle = useAnimatedStyle(() => {
    const chipW = barWidth > 0 && count > 0 ? (barWidth - PAD * 2) / count : 0;
    return {
      width: chipW,
      transform: [{ translateX: chipX.value }],
    };
  });

  const getBadgeCount = (name: TabName): number | undefined => {
    if (name === 'notifications') return unreadCount;
    if (name === 'staff') return pendingDoubts;
    if (name === 'admin') return adminPending;
    return undefined;
  };

  const onLayout = (e: LayoutChangeEvent) => {
    setBarWidth(e.nativeEvent.layout.width);
  };

  return (
    <Animated.View
      pointerEvents="box-none"
      onLayout={onLayout}
      style={[
        styles.bar,
        {
          left: INSET_X,
          right: INSET_X,
          bottom: insets.bottom + INSET_BOTTOM,
          height: BAR_HEIGHT,
          backgroundColor: isDark ? colors.glassDark : colors.glassLight,
          borderColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
          borderTopColor: isDark ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.95)',
          borderBottomColor: isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(124, 58, 237, 0.12)',
        },
        Platform.select({
          ios: {
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: isDark ? 0.55 : 0.16,
            shadowRadius: 32,
          },
          default: { elevation: 8 },
        }),
      ]}
    >
      <BlurView
        intensity={Platform.OS === 'ios' ? 70 : 45}
        tint={isDark ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      <Animated.View
        pointerEvents="none"
        style={[
          styles.chip,
          {
            top: PAD,
            bottom: PAD,
            left: PAD,
            backgroundColor: colors.primary,
            shadowColor: colors.primary,
          },
          chipStyle,
        ]}
      >
        <View pointerEvents="none" style={styles.chipSheen} />
      </Animated.View>
      {visibleRoutes.map((route) => {
        const def = TAB_DEFS[route.name as TabName];
        const focused = state.routes[state.index].key === route.key;
        return (
          <Fragment key={route.key}>
            <PillItem
              def={def}
              focused={focused}
              showLabel={showLabel}
              colors={colors}
              badgeCount={getBadgeCount(def.name)}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (state.index !== state.routes.indexOf(route) && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
              onLongPress={() => {
                navigation.emit({ type: 'tabLongPress', target: route.key });
              }}
            />
          </Fragment>
        );
      })}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'stretch',
    borderWidth: 1,
    borderRadius: BAR_RADIUS,
    padding: PAD,
    zIndex: 10,
    overflow: 'hidden',
  },
  chip: {
    position: 'absolute',
    borderRadius: BAR_RADIUS - PAD,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    borderTopColor: 'rgba(255, 255, 255, 0.65)',
    borderBottomColor: 'rgba(0, 0, 0, 0.22)',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.42,
    shadowRadius: 16,
    elevation: 4,
    overflow: 'hidden',
  },
  chipSheen: {
    position: 'absolute',
    top: 1,
    left: 6,
    right: 6,
    height: '42%',
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  item: {
    flex: 1,
    zIndex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeDot: {
    position: 'absolute',
    top: -2,
    right: -8,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1.5,
  },
  label: {
    fontWeight: '600',
  },
});
