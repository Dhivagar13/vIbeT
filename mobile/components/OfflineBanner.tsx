import { useNetInfo } from '@react-native-community/netinfo';
import { View, Text, StyleSheet } from 'react-native';

export function OfflineBanner() {
  const { isConnected, isInternetReachable } = useNetInfo();

  const offline = isConnected === false || isInternetReachable === false;
  if (!offline) return null;

  return (
    <View style={styles.banner}>
      <Text style={styles.text}>{"You're offline"}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#EF4444',
    paddingVertical: 8,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});
