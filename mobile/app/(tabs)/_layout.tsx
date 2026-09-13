import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Fragment, useContext, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import type { SharedValue } from 'react-native-reanimated';
import type { BottomTabBarProps } from '../../lib/navigation';
import { BottomTabBarHeightCallbackContext } from '../../lib/navigation';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme, shadows } from '../../components/theme';
import { useUnreadCount } from '../../hooks/notifications';
import { usePendingDoubtsCount } from '../../hooks/doubts';
import { useAdminPendingCount } from '../../hooks/useAdminPendingCount';

type RoleMode = 'student' | 'faculty' | 'admin';

type TabName = 'index' | 'learn' | 'campus' | 'create' | 'profile' | 'staff' | 'ai-tutor' | 'admin' | 'discussions' | 'notifications';

type TabDef = {
  name: TabName;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const TAB_DEFS: Record<TabName, TabDef> = {
  index: { name: 'index', label: 'Home', icon: 'home-outline' },
  learn: { name: 'learn', label: 'Learn', icon: 'school-outline' },
  campus: { name: 'campus', label: 'Campus', icon: 'people-outline' },
  create: { name: 'create', label: 'Create', icon: 'add-circle-outline' },
  profile: { name: 'profile', label: 'Profile', icon: 'person-outline' },
  staff: { name: 'staff', label: 'Staff', icon: 'construct-outline' },
  'ai-tutor': { name: 'ai-tutor', label: 'AI Tutor', icon: 'chatbubbles-outline' },
  admin: { name: 'admin', label: 'Admin', icon: 'settings-outline' },
  discussions: { name: 'discussions', label: 'Discussions', icon: 'help-circle-outline' },
  notifications: { name: 'notifications', label: 'Alerts', icon: 'notifications-outline' },
};

const ROLE_TABS: Record<RoleMode, TabName[]> = {
  student: ['index', 'learn', 'create', 'notifications', 'profile'],
  faculty: ['index', 'learn', 'staff', 'ai-tutor', 'notifications', 'profile'],
  admin: ['index', 'learn', 'staff', 'ai-tutor', 'admin', 'discussions', 'notifications', 'profile'],
};

const MODE_GEOMETRY: Record<
  RoleMode,
  {
    height: number;
    radius: number;
    insetX: number;
    insetBottom: number;
    pad: number;
    padBottom: number;
    gap: number;
    chipRadius: number;
    iconSize: number;
    labelSize: number;
    dividerOpacity: number;
  }
> = {
  student: { height: 64, radius: 32, insetX: 18, insetBottom: 16, pad: 6, padBottom: 6, gap: 6, chipRadius: 24, iconSize: 22, labelSize: 10, dividerOpacity: 0 },
  faculty: { height: 64, radius: 30, insetX: 16, insetBottom: 16, pad: 6, padBottom: 6, gap: 5, chipRadius: 22, iconSize: 21, labelSize: 9.5, dividerOpacity: 0 },
  admin: { height: 58, radius: 0, insetX: 0, insetBottom: 0, pad: 5, padBottom: 8, gap: 2, chipRadius: 0, iconSize: 21, labelSize: 10, dividerOpacity: 0.5 },
};

const EASE_GEOMETRY = Easing.bezier(0.32, 0.72, 0.28, 1);
const EASE_POP = Easing.bezier(0.25, 0.9, 0.3, 1.25);

type Geometry = {
  barHeight: SharedValue<number>;
  barRadius: SharedValue<number>;
  barInsetX: SharedValue<number>;
  barBottom: SharedValue<number>;
  barPad: SharedValue<number>;
  barPadBottom: SharedValue<number>;
  barGap: SharedValue<number>;
  chipRadius: SharedValue<number>;
  iconSize: SharedValue<number>;
  dividerOpacity: SharedValue<number>;
  labelOpacity: SharedValue<number>;
  labelScale: SharedValue<number>;
  labelTranslateY: SharedValue<number>;
  labelSize: SharedValue<number>;
};

const AnimatedIcon = Animated.createAnimatedComponent(Ionicons);

function TabItem({
  def,
  focused,
  index,
  staggerKey,
  geometry,
  colors,
  badgeCount,
  onPress,
  onLongPress,
}: {
  def: TabDef;
  focused: boolean;
  index: number;
  staggerKey: number;
  geometry: Geometry;
  colors: ReturnType<typeof useAppTheme>['colors'];
  badgeCount?: number;
  onPress: () => void;
  onLongPress: () => void;
}) {
  const enter = useSharedValue(0);
  const pressScale = useSharedValue(1);
  const focusPop = useSharedValue(focused ? 1 : 0.9);

  useEffect(() => {
    enter.value = 0;
    enter.value = withDelay(index * 30, withTiming(1, { duration: 450, easing: EASE_POP }));
  }, [staggerKey, index]);

  useEffect(() => {
    if (focused) {
      focusPop.value = 0.88;
      focusPop.value = withSpring(1.0, { damping: 11, stiffness: 260 });
    }
  }, [focused]);

  const handlePressIn = () => {
    pressScale.value = withSpring(0.91, { damping: 14, stiffness: 320 });
  };

  const handlePressOut = () => {
    pressScale.value = withSpring(1.0, { damping: 14, stiffness: 320 });
  };

  const enterStyle = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [
      { scale: interpolate(enter.value, [0, 1], [0.72, 1]) },
      { translateY: interpolate(enter.value, [0, 1], [5, 0]) },
    ],
  }));

  const itemScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressScale.value * focusPop.value }],
  }));

  const chipStyle = useAnimatedStyle(() => ({
    backgroundColor: withTiming(focused ? colors.primary : 'transparent', { duration: 240 }),
    borderRadius: geometry.chipRadius.value,
    borderWidth: 1,
    borderColor: withTiming(focused ? 'rgba(255, 255, 255, 0.22)' : 'transparent', { duration: 200 }),
    borderTopColor: withTiming(focused ? 'rgba(255, 255, 255, 0.65)' : 'transparent', { duration: 200 }),
    borderBottomColor: withTiming(focused ? 'rgba(0, 0, 0, 0.22)' : 'transparent', { duration: 200 }),
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: withTiming(focused ? 0.42 : 0, { duration: 240 }),
    shadowRadius: withTiming(focused ? 10 : 0, { duration: 240 }),
    elevation: focused ? 4 : 0,
  }));

  const iconStyle = useAnimatedStyle(() => ({
    fontSize: geometry.iconSize.value,
    color: withTiming(focused ? colors.textInverse : colors.textTertiary, { duration: 250 }),
  }));

  const labelStyle = useAnimatedStyle(() => ({
    fontSize: geometry.labelSize.value,
    lineHeight: geometry.labelSize.value * 1.2,
    opacity: geometry.labelOpacity.value,
    color: withTiming(focused ? colors.textInverse : colors.textTertiary, { duration: 250 }),
    transform: [{ translateY: geometry.labelTranslateY.value }, { scale: geometry.labelScale.value }],
  }));

  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={def.label}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={styles.item}
    >
      <Animated.View style={[styles.chip, chipStyle, itemScaleStyle]}>
        {focused && <View pointerEvents="none" style={styles.specularSheen} />}
        <Animated.View style={[styles.content, enterStyle]}>
          <View style={styles.iconWrap}>
            <AnimatedIcon name={def.icon} size={22} style={iconStyle} />
            {badgeCount !== undefined && badgeCount > 0 && (
              <View
                style={[
                  styles.badgeDot,
                  {
                    backgroundColor: colors.error,
                    borderColor: colors.surface,
                  },
                ]}
                accessibilityLabel={`${badgeCount} pending`}
              />
            )}
          </View>
          <Animated.Text numberOfLines={1} style={[styles.label, labelStyle]}>
            {def.label}
          </Animated.Text>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

function MorphTabBar({ state, navigation, insets }: BottomTabBarProps) {
  const { colors, isDark } = useAppTheme();
  const role = useAuthStore((s) => s.profile?.role);
  // Real-data badge counts - lightweight, non-blocking, polled
  const { count: unreadCount } = useUnreadCount(30000);
  const { count: pendingDoubts } = usePendingDoubtsCount(30000);
  const { count: adminPending } = useAdminPendingCount(30000);
  const mode: RoleMode = role === 'admin' ? 'admin' : role === 'faculty' ? 'faculty' : 'student';
  const [staggerKey, setStaggerKey] = useState(0);
  const onHeightChange = useContext(BottomTabBarHeightCallbackContext);

  const initialModeRef = useRef(mode);
  const base = MODE_GEOMETRY[initialModeRef.current];
  const geometry: Geometry = {
    barHeight: useSharedValue(base.height + (initialModeRef.current === 'admin' ? insets.bottom : 0)),
    barRadius: useSharedValue(base.radius),
    barInsetX: useSharedValue(base.insetX),
    barBottom: useSharedValue(initialModeRef.current === 'admin' ? 0 : insets.bottom + base.insetBottom),
    barPad: useSharedValue(base.pad),
    barPadBottom: useSharedValue(base.padBottom + (initialModeRef.current === 'admin' ? insets.bottom : 0)),
    barGap: useSharedValue(base.gap),
    chipRadius: useSharedValue(base.chipRadius),
    iconSize: useSharedValue(base.iconSize),
    dividerOpacity: useSharedValue(base.dividerOpacity),
    labelOpacity: useSharedValue(initialModeRef.current === 'admin' ? 0 : 1),
    labelScale: useSharedValue(initialModeRef.current === 'admin' ? 0.7 : 1),
    labelTranslateY: useSharedValue(initialModeRef.current === 'admin' ? -4 : 0),
    labelSize: useSharedValue(base.labelSize),
  };

  useEffect(() => {
    const g = MODE_GEOMETRY[mode];
    const timing = { duration: 500, easing: EASE_GEOMETRY };
    geometry.barHeight.value = withTiming(g.height + (mode === 'admin' ? insets.bottom : 0), timing);
    geometry.barRadius.value = withTiming(g.radius, timing);
    geometry.barInsetX.value = withTiming(g.insetX, timing);
    geometry.barBottom.value = withTiming(mode === 'admin' ? 0 : insets.bottom + g.insetBottom, timing);
    geometry.barPad.value = withTiming(g.pad, timing);
    geometry.barPadBottom.value = withTiming(g.padBottom + (mode === 'admin' ? insets.bottom : 0), timing);
    geometry.barGap.value = withTiming(g.gap, timing);
    geometry.chipRadius.value = withTiming(g.chipRadius, timing);
    geometry.iconSize.value = withTiming(g.iconSize, timing);
    geometry.dividerOpacity.value = withTiming(g.dividerOpacity, timing);
    geometry.labelOpacity.value = withTiming(mode === 'admin' ? 0 : 1, { duration: 350 });
    geometry.labelScale.value = withTiming(mode === 'admin' ? 0.7 : 1, timing);
    geometry.labelTranslateY.value = withTiming(mode === 'admin' ? -4 : 0, timing);
    geometry.labelSize.value = withTiming(g.labelSize, timing);
    setStaggerKey((k) => k + 1);
    if (!ROLE_TABS[mode].includes(state.routes[state.index].name as TabName)) {
      navigation.navigate('index');
    }
  }, [mode, insets.bottom]);

  useEffect(() => {
    const g = MODE_GEOMETRY[mode];
    const reportedHeight = mode === 'admin' ? g.height + insets.bottom : g.height + insets.bottom + g.insetBottom;
    onHeightChange?.(reportedHeight);
  }, [mode, insets.bottom, onHeightChange]);

  const barStyle = useAnimatedStyle(() => ({
    left: geometry.barInsetX.value,
    right: geometry.barInsetX.value,
    bottom: geometry.barBottom.value,
    height: geometry.barHeight.value,
    borderRadius: geometry.barRadius.value,
    paddingTop: geometry.barPad.value,
    paddingHorizontal: geometry.barPad.value,
    paddingBottom: geometry.barPadBottom.value,
    gap: geometry.barGap.value,
  }));

  const dividerStyle = useAnimatedStyle(() => ({
    opacity: geometry.dividerOpacity.value,
  }));

  const routeByName = new Map<string, (typeof state.routes)[number]>(state.routes.map((route) => [route.name, route]));
  const visibleRoutes = ROLE_TABS[mode]
    .map((name) => routeByName.get(name))
    .filter((route): route is (typeof state.routes)[number] => route !== undefined);

  const getBadgeCount = (name: TabName): number | undefined => {
    if (name === 'notifications') return unreadCount;
    if (name === 'staff') return pendingDoubts;
    if (name === 'admin') return adminPending;
    return undefined;
  };

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.bar,
        {
          backgroundColor: isDark ? colors.glassDark : colors.glassLight,
          borderColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
          borderTopColor: isDark ? 'rgba(255, 255, 255, 0.28)' : 'rgba(255, 255, 255, 0.95)',
          borderBottomColor: isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(124, 58, 237, 0.12)',
        },
        Platform.select({
          ios: {
            shadowColor: '#7C3AED',
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: isDark ? 0.45 : 0.16,
            shadowRadius: 28,
          },
          default: { elevation: 8 },
        }),
        barStyle,
      ]}
    >
      <BlurView intensity={Platform.OS === 'ios' ? 70 : 45} tint={isDark ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
      {visibleRoutes.map((route, index) => {
        const def = TAB_DEFS[route.name as TabName];
        const focused = state.routes[state.index].key === route.key;
        return (
          <Fragment key={route.key}>
            {index > 0 && (
              <Animated.View
                pointerEvents="none"
                style={[styles.divider, { backgroundColor: colors.border }, dividerStyle]}
              />
            )}
            <TabItem
              def={def}
              focused={focused}
              index={index}
              staggerKey={staggerKey}
              geometry={geometry}
              colors={colors}
              badgeCount={getBadgeCount(def.name)}
              onPress={() => {
                const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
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

export default function TabsLayout() {
  const { colors, isDark } = useAppTheme();
  const role = useAuthStore((s) => s.profile?.role);

  return (
    <Tabs
      tabBar={(props) => <MorphTabBar {...props} />}
      screenOptions={{
        tabBarHideOnKeyboard: true,
        headerStyle: {
          backgroundColor: isDark ? colors.glassDark : colors.glassLight,
        },
        headerTintColor: colors.text,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerTitle: 'vIbeT',
        }}
      />
      <Tabs.Screen
        name="learn"
        options={{
          title: 'Learn',
        }}
      />
      <Tabs.Screen
        name="campus"
        options={{
          title: 'Campus',
          href: null,
        }}
      />
      <Tabs.Screen
        name="create"
        options={{
          title: 'Create',
          href: role === 'faculty' || role === 'admin' ? null : undefined,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: 'Admin',
          href: role === 'admin' ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="staff"
        options={{
          title: 'Staff',
          href: role === 'faculty' || role === 'admin' ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="ai-tutor"
        options={{
          title: 'AI Tutor',
          href: role === 'faculty' || role === 'admin' ? undefined : null,
        }}
      />
      <Tabs.Screen
        name="discussions"
        options={{
          title: 'Discussions',
          href: role === 'admin' ? undefined : null,
        }}
      />
      <Tabs.Screen name="notifications" options={{ title: 'Alerts' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    zIndex: 10,
    overflow: 'hidden',
  },
  divider: {
    width: 1,
    alignSelf: 'stretch',
    marginVertical: 12,
  },
  item: {
    flex: 1,
  },
  chip: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  specularSheen: {
    position: 'absolute',
    top: 1,
    left: 6,
    right: 6,
    height: '42%',
    borderRadius: 9999,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  content: {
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