import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemePreference = 'system' | 'light' | 'dark';

export type TabStyle = 'morph' | 'pill';

interface ThemeState {
  preference: ThemePreference;
  tabStyle: TabStyle;
  setPreference: (pref: ThemePreference) => void;
  setTabStyle: (style: TabStyle) => void;
  initFromStorage: () => Promise<void>;
}

const STORAGE_KEY = 'vibet-theme-preference';
const TAB_STYLE_KEY = 'vibet-tab-style';

export const useThemeStore = create<ThemeState>((set) => ({
  preference: 'system',
  tabStyle: 'morph',

  setPreference: async (pref) => {
    await AsyncStorage.setItem(STORAGE_KEY, pref);
    set({ preference: pref });
  },

  setTabStyle: async (style) => {
    await AsyncStorage.setItem(TAB_STYLE_KEY, style);
    set({ tabStyle: style });
  },

  initFromStorage: async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        set({ preference: stored });
      }
    } catch {
      // ignore
    }
    try {
      const storedStyle = await AsyncStorage.getItem(TAB_STYLE_KEY);
      if (storedStyle === 'morph' || storedStyle === 'pill') {
        set({ tabStyle: storedStyle });
      }
    } catch {
      // ignore
    }
  },
}));
