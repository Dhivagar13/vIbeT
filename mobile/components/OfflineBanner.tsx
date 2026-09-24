import { useNetInfo } from '@react-native-community/netinfo';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from './theme';
import { spacing, typography } from './theme';

export function OfflineBanner() {
  const { isConnected, isInternetReachable } = useNetInfo();
  const { colors } = useAppTheme();
  const offline = isConnected === false || isInternetReachable === false;

  if (!offline) return null;

  return (
    <View style={[styles.banner, { backgroundColor: colors.error }]}>
      <Ionicons name="cloud-offline" size={16} color={colors.textInverse} />
      <Text style={[styles.text, { color: colors.textInverse }]}>You're offline</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  text: {
    ...typography.captionMedium,
  },
});
