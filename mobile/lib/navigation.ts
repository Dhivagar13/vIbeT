// Deep imports into expo-router's vendored react-navigation copy are required:
// expo-router exposes no public bottom-tabs API, and @react-navigation/bottom-tabs
// is not installed. Keep these pinned to expo-router ~57.
export type { BottomTabBarProps } from 'expo-router/build/react-navigation/bottom-tabs/types';
export { BottomTabBarHeightCallbackContext } from 'expo-router/build/react-navigation/bottom-tabs';