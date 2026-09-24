import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export function OfflineBanner() {
  // In real usage: const { isConnected, isInternetReachable } = useNetInfo();
  // const offline = isConnected === false || isInternetReachable === false;
  // For showcase, we always render
  const offline = true;

  if (!offline) return null;

  return (
    <View style={styles.banner}>
      <Ionicons name="cloud-offline" size={16} color="#FFFFFF" />
      <Text style={styles.text}>You're offline</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: '#EF4444', // error color (hardcoded in original)
    flexDirection: 'row',
    paddingVertical: 8, // space.sm
    paddingHorizontal: 16, // space.lg
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8, // space.sm
  },
  text: {
    color: '#FFFFFF',
    fontSize: 13, // caption
    fontWeight: '500',
    lineHeight: 18,
  },
});

export default OfflineBanner;