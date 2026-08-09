import { View, Text, Image, type ViewStyle, type ImageStyle } from 'react-native';
import { useAppTheme } from '../app/_layout';
import { radius } from './theme';

interface AvatarProps {
  uri?: string | null;
  name?: string | null;
  size?: number;
  style?: ViewStyle;
}

export function Avatar({ uri, name, size = 40, style }: AvatarProps) {
  const { colors } = useAppTheme();
  const fontSize = size * 0.4;
  const initial = (name || '?').charAt(0).toUpperCase();

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[
          { width: size, height: size, borderRadius: size / 2 },
          style as ImageStyle,
        ]}
      />
    );
  }

  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: colors.primary,
          justifyContent: 'center',
          alignItems: 'center',
        },
        style,
      ]}
    >
      <Text style={{ color: colors.textInverse, fontSize, fontWeight: '700' }}>
        {initial}
      </Text>
    </View>
  );
}
