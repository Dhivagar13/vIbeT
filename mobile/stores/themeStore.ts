import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

type ThemePreference = 'system' | 'light' | 'dark';

interface ThemeState {
  preference: ThemePreference;
  isDark: boolean;
  setPreference: (pref: ThemePreference) => void;
  initFromStorage: () => Promise<void>;
}

const STORAGE_KEY = 'vibet-theme-preference';

export const useThemeStore = create<ThemeState>((set) => ({
  preference: 'system',
  isDark: false,

  setPreference: async (pref) => {
    await AsyncStorage.setItem(STORAGE_KEY, pref);
    set({ preference: pref });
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
  },
}));
