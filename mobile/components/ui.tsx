import { useState } from 'react';
import {
  TouchableOpacity,
  Text,
  TextInput,
  View,
  StyleSheet,
  ActivityIndicator,
  Platform,
  type TouchableOpacityProps,
  type ViewStyle,
  type StyleProp,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { useAppTheme } from './theme';
import { spacing, radius, typography, shadows, neumorphicShadows } from './theme';

const AnimatedTouchable = Animated.createAnimatedComponent(TouchableOpacity);

// ---- Button ----
export interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gradient' | 'glass';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  iconPosition?: 'left' | 'right';
  iconSize?: number;
  fullWidth?: boolean;
  neumorphic?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  iconPosition = 'left',
  iconSize: customIconSize,
  fullWidth,
  disabled,
  style,
  neumorphic,
  ...props
}: ButtonProps) {
  const { colors, isDark } = useAppTheme();

  const pressedScale = useSharedValue(1);

  const handlePressIn = (e: any) => {
    pressedScale.value = withSpring(0.96, { damping: 14, stiffness: 350 });
    props.onPressIn?.(e);
  };

  const handlePressOut = (e: any) => {
    pressedScale.value = withSpring(1.0, { damping: 14, stiffness: 350 });
    props.onPressOut?.(e);
  };

  const animatedScaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pressedScale.value }],
  }));

  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isDanger = variant === 'danger';
  const isGradient = variant === 'gradient';
  const isGhost = variant === 'ghost';
  const isGlass = variant === 'glass';

  const bg =
    isPrimary ? colors.primary
    : isSecondary ? (isDark ? colors.surfaceElevated : 'rgba(255, 255, 255, 0.94)')
    : isGlass ? (isDark ? 'rgba(20, 16, 38, 0.68)' : 'rgba(255, 255, 255, 0.75)')
    : isDanger ? colors.error
    : 'transparent';

  const textColor =
    isPrimary || isDanger || isGradient ? colors.textInverse
    : colors.primary;

  const borderWidth = isGhost ? 0 : 1;
  const borderColor =
    isPrimary ? (isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.28)')
    : isSecondary ? (isDark ? colors.glassBorderDark : 'rgba(124, 58, 237, 0.14)')
    : isGlass ? (isDark ? colors.glassBorderDark : colors.glassBorderLight)
    : isDanger ? (isDark ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.35)')
    : isGradient ? 'rgba(255, 255, 255, 0.3)'
    : 'transparent';

  const borderTopColor =
    isPrimary ? (isDark ? 'rgba(255, 255, 255, 0.32)' : 'rgba(255, 255, 255, 0.55)')
    : isSecondary ? (isDark ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.98)')
    : isGlass ? (isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.95)')
    : isDanger ? 'rgba(255, 255, 255, 0.45)'
    : isGradient ? 'rgba(255, 255, 255, 0.6)'
    : 'transparent';

  const borderBottomColor =
    isPrimary ? (isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(109, 40, 217, 0.35)')
    : isSecondary ? (isDark ? 'rgba(0, 0, 0, 0.2)' : 'rgba(124, 58, 237, 0.18)')
    : isGlass ? (isDark ? 'rgba(0, 0, 0, 0.3)' : 'rgba(124, 58, 237, 0.16)')
    : isGradient ? 'rgba(0, 0, 0, 0.15)'
    : borderColor;

  const sizeStyle =
    size === 'sm'
      ? { paddingVertical: 8, paddingHorizontal: 14, minHeight: 38 }
    : size === 'lg'
      ? { paddingVertical: 15, paddingHorizontal: spacing.xxl, minHeight: 54 }
      : { paddingVertical: 12, paddingHorizontal: spacing.xl, minHeight: 48 };

  const defaultIconSize = size === 'sm' ? 16 : size === 'lg' ? 22 : 19;
  const resolvedIconSize = customIconSize ?? defaultIconSize;
  const fontSize = size === 'sm' ? 13 : size === 'lg' ? 16 : 15;
  const lineHeight = size === 'sm' ? 18 : size === 'lg' ? 22 : 20;

  const variantShadow =
    isPrimary || isGradient
      ? Platform.select({
          ios: {
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: isDark ? 0.45 : 0.25,
            shadowRadius: 10,
          },
          android: { elevation: 3 },
        })
      : isGlass
      ? Platform.select({
          ios: {
            shadowColor: colors.primary,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: isDark ? 0.35 : 0.12,
            shadowRadius: 10,
          },
          android: { elevation: 2 },
        })
      : isDanger
      ? Platform.select({
          ios: {
            shadowColor: colors.error,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.28,
            shadowRadius: 8,
          },
          android: { elevation: 3 },
        })
      : isSecondary
      ? Platform.select({
          ios: {
            shadowColor: isDark ? '#000000' : colors.primary,
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isDark ? 0.25 : 0.06,
            shadowRadius: 6,
          },
          android: { elevation: 1 },
        })
      : null;

  return (
    <AnimatedTouchable
      style={[
        styles.btn,
        {
          backgroundColor: isGradient ? 'transparent' : bg,
          borderWidth,
          borderColor,
          borderTopColor,
          borderBottomColor,
        },
        sizeStyle,
        fullWidth && { width: '100%', alignSelf: 'stretch' },
        variantShadow,
        neumorphic && neumorphicShadows.raised(isDark),
        { opacity: disabled || loading ? 0.5 : 1, overflow: 'hidden' },
        animatedScaleStyle,
        style,
      ]}
      disabled={disabled || loading}
      activeOpacity={0.8}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      {...props}
    >
      {isGradient && (
        <LinearGradient
          colors={[colors.primary, colors.accent]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      {(isPrimary || isGradient || isGlass) && (
        <View
          pointerEvents="none"
          style={[
            styles.btnSheen,
            {
              backgroundColor: isGlass
                ? (isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(255, 255, 255, 0.45)')
                : 'rgba(255, 255, 255, 0.16)',
            },
          ]}
        />
      )}
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <View style={styles.btnInner}>
          {icon && iconPosition === 'left' && (
            <Ionicons name={icon} size={resolvedIconSize} color={textColor} />
          )}
          <Text
            style={[
              styles.btnText,
              {
                color: textColor,
                fontSize,
                lineHeight,
              },
            ]}
          >
            {title}
          </Text>
          {icon && iconPosition === 'right' && (
            <Ionicons name={icon} size={resolvedIconSize} color={textColor} />
          )}
        </View>
      )}
    </AnimatedTouchable>
  );
}

// ---- Input ----
interface InputProps extends React.ComponentProps<typeof TextInput> {
  label?: string;
  error?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
}

export function Input({ label, error, leftIcon, style, onFocus, onBlur, ...props }: InputProps) {
  const { colors } = useAppTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.inputWrap}>
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: error ? colors.error : isFocused ? colors.primary : colors.border,
            borderWidth: isFocused || error ? 1.5 : 1,
            backgroundColor: colors.surface,
          },
        ]}
      >
        {leftIcon && (
          <Ionicons
            name={leftIcon}
            size={20}
            color={isFocused ? colors.primary : colors.textTertiary}
            style={styles.inputIcon}
          />
        )}
        <TextInput
          style={[
            styles.input,
            leftIcon ? { paddingLeft: 0 } : null,
            { color: colors.text },
            style,
          ]}
          placeholderTextColor={colors.textTertiary}
          onFocus={(e) => {
            setIsFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            onBlur?.(e);
          }}
          {...props}
        />
      </View>
      {error && <Text style={[styles.error, { color: colors.error }]}>{error}</Text>}
    </View>
  );
}

// ---- Card ----
interface CardProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  elevated?: boolean;
  glass?: boolean;
  onPress?: () => void;
}

export function Card({ children, style, elevated = true, glass, onPress }: CardProps) {
  const { colors, isDark } = useAppTheme();

  const content = (
    <View
      style={[
        styles.card,
        {
          backgroundColor: glass
            ? (isDark ? colors.glassDark : colors.glassLight)
            : colors.surface,
          borderColor: glass
            ? (isDark ? colors.glassBorderDark : colors.glassBorderLight)
            : colors.border,
          borderTopColor: glass
            ? (isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.95)')
            : undefined,
          borderBottomColor: glass
            ? (isDark ? 'rgba(0, 0, 0, 0.3)' : 'rgba(124, 58, 237, 0.12)')
            : undefined,
        },
        elevated && (glass ? shadows.sm : shadows.md),
        style,
      ]}
    >
      {children}
    </View>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        style={({ pressed }) => [{ opacity: pressed ? 0.92 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] }]}
      >
        {content}
      </Pressable>
    );
  }

  return content;
}

// ---- Screen ----
interface ScreenProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

// dhivagar-skill: Screen renders an ambient lavender/ivory aurora substrate behind content
// so glass surfaces have subtle ambient purple lighting to refract.
export function Screen({ children, style }: ScreenProps) {
  const { colors, isDark } = useAppTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }, style]}>
      <LinearGradient
        colors={isDark ? colors.auroraDark : colors.auroraLight}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnSheen: {
    position: 'absolute',
    top: 1,
    left: 8,
    right: 8,
    height: '40%',
    borderRadius: radius.full,
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  btnText: {
    ...typography.bodyMedium,
    fontWeight: '600',
    textAlign: 'center',
    includeFontPadding: false,
    letterSpacing: 0.2,
  },
  inputWrap: { marginBottom: spacing.lg },
  label: { ...typography.bodyMedium, marginBottom: spacing.xs, fontWeight: '500' },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.xl,
  },
  inputIcon: { marginLeft: spacing.md, marginRight: spacing.sm },
  input: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md + 2,
    fontSize: 16,
  },
  error: { ...typography.caption, marginTop: spacing.xs },
  card: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
  },
  screen: {
    flex: 1,
    padding: spacing.lg,
  },
});