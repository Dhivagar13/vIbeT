import {
  TouchableOpacity,
  Text,
  TextInput,
  View,
  StyleSheet,
  ActivityIndicator,
  type TouchableOpacityProps,
  type ViewStyle,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from './theme';
import { spacing, radius, typography, shadows, neumorphicShadows } from './theme';

// ---- Button ----
interface ButtonProps extends TouchableOpacityProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  neumorphic?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading,
  icon,
  disabled,
  style,
  neumorphic,
  ...props
}: ButtonProps) {
  const { colors, isDark } = useAppTheme();

  const bg =
    variant === 'primary' ? colors.primary
    : variant === 'secondary' ? colors.surface
    : variant === 'danger' ? colors.error
    : 'transparent';

  const textColor =
    variant === 'primary' || variant === 'danger' ? colors.textInverse
    : variant === 'secondary' ? colors.primary
    : colors.primary;

  const borderColor =
    variant === 'secondary' ? colors.border
    : 'transparent';

  const sizeStyle =
    size === 'sm'
      ? { paddingVertical: 6, paddingHorizontal: spacing.md, minHeight: 36 }
    : size === 'lg'
      ? { paddingVertical: spacing.lg + 2, paddingHorizontal: spacing.xxl, minHeight: 48 }
      : { paddingVertical: spacing.md, paddingHorizontal: spacing.xl, minHeight: 48 };

  return (
    <TouchableOpacity
      style={[
        styles.btn,
        { backgroundColor: bg, borderColor, borderWidth: variant === 'secondary' ? 1 : 0 },
        sizeStyle,
        neumorphic && neumorphicShadows.raised(isDark),
        { opacity: disabled || loading ? 0.5 : 1 },
        style,
      ]}
      disabled={disabled || loading}
      activeOpacity={0.7}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm }}>
          {icon && <Ionicons name={icon} size={size === 'sm' ? 16 : 20} color={textColor} />}
          <Text style={[styles.btnText, { color: textColor, fontSize: size === 'sm' ? 14 : 16 }]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

// ---- Input ----
interface InputProps extends React.ComponentProps<typeof TextInput> {
  label?: string;
  error?: string;
  leftIcon?: keyof typeof Ionicons.glyphMap;
}

export function Input({ label, error, leftIcon, style, ...props }: InputProps) {
  const { colors } = useAppTheme();

  return (
    <View style={styles.inputWrap}>
      {label && <Text style={[styles.label, { color: colors.text }]}>{label}</Text>}
      <View
        style={[
          styles.inputContainer,
          {
            borderColor: error ? colors.error : colors.border,
            backgroundColor: colors.surface,
          },
        ]}
      >
        {leftIcon && (
          <Ionicons
            name={leftIcon}
            size={20}
            color={colors.textTertiary}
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
  style?: ViewStyle;
  elevated?: boolean;
  glass?: boolean;
  onPress?: () => void;
}

export function Card({ children, style, elevated, glass, onPress }: CardProps) {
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
        },
        elevated && shadows.md,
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
        style={({ pressed }) => [{ opacity: pressed ? 0.95 : 1 }]}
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
  style?: ViewStyle;
}

// dhivagar-skill: Screen now renders an aurora substrate behind content so
// glass surfaces (GlassCard / LiquidGlassView) have something to refract.
export function Screen({ children, style }: ScreenProps) {
  const { colors, isDark } = useAppTheme();
  return (
    <View style={[styles.screen, { backgroundColor: colors.background }, style]}>
      <LinearGradient
        colors={
          isDark
            ? ['#060D1F', '#0B1130', '#071410', '#150D1A']
            : ['#EEF2FF', '#F5F3FF', '#ECFEFF', '#FDF2F8']
        }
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
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xl,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: { ...typography.bodyMedium },
  inputWrap: { marginBottom: spacing.lg },
  label: { ...typography.bodyMedium, marginBottom: spacing.xs },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: radius.md,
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
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
  },
  screen: {
    flex: 1,
    padding: spacing.lg,
  },
});