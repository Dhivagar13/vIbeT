import { View, Text, Image, StyleSheet, type ViewStyle, type ImageStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from './theme';
import { shadows } from './theme';

interface AvatarProps {
  uri?: string | null;
  name?: string | null;
  size?: number;
  style?: ViewStyle;
}

export function Avatar({ uri, name, size = 40, style }: AvatarProps) {
  const { colors, isDark } = useAppTheme();
  const fontSize = size * 0.4;
  const initial = (name || '?').charAt(0).toUpperCase();

  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    borderWidth: 2,
    borderColor: isDark ? colors.border : 'rgba(255, 255, 255, 0.95)',
  };

  if (uri) {
    return (
      <View style={[containerStyle, shadows.sm, style]}>
        <Image
          source={{ uri }}
          style={{ width: '100%', height: '100%', borderRadius: size / 2 }}
        />
      </View>
    );
  }

  return (
    <View
      style={[
        containerStyle,
        shadows.sm,
        {
          overflow: 'hidden',
          justifyContent: 'center',
          alignItems: 'center',
        },
        style,
      ]}
    >
      <LinearGradient
        colors={[colors.primary, colors.accent]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Text style={{ color: colors.textInverse, fontSize, fontWeight: '700' }}>
        {initial}
      </Text>
    </View>
  );
}
