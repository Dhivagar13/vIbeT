import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Pressable, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { hrefs } from '../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { Button } from '../../components/ui';

const { width } = Dimensions.get('window');

type Slide = {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
};

const SLIDES: Slide[] = [
  {
    icon: 'school-outline',
    title: 'Welcome to vIbeT',
    description: 'Your campus companion for notes, papers, quizzes and everything academic in one place.',
  },
  {
    icon: 'people-outline',
    title: 'Learn Together',
    description: 'Join discussions, clear doubts, get mentoring and stay on top of announcements.',
  },
  {
    icon: 'rocket-outline',
    title: 'Get Started',
    description: 'Track grades, placements, timetable and attendance. Your journey starts here.',
  },
];

export default function OnboardingScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [index, setIndex] = useState(0);

  const isLast = index === SLIDES.length - 1;
  const slide = SLIDES[index];

  const complete = useCallback(async () => {
    try {
      await AsyncStorage.setItem('vibet-has-onboarded', 'true');
    } catch {
    }
    router.replace(hrefs.authLogin());
  }, [router]);

  const skip = useCallback(async () => {
    try {
      await AsyncStorage.setItem('vibet-has-onboarded', 'true');
    } catch {
    }
    router.replace(hrefs.authLogin());
  }, [router]);

  const next = () => {
    if (isLast) {
      complete();
    } else {
      setIndex((i) => i + 1);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.topBar}>
        <Pressable onPress={skip} hitSlop={12}>
          <Text style={[typography.captionMedium, { color: colors.textTertiary }]}>Skip</Text>
        </Pressable>
      </View>

      <View style={styles.content}>
        <View style={[styles.iconCircle, { backgroundColor: withAlpha(colors.primary, 0.12), borderColor: withAlpha(colors.primary, 0.18) }]}>
          <Ionicons name={slide.icon} size={48} color={colors.primary} />
        </View>
        <Text style={[typography.title, { color: colors.text, textAlign: 'center', marginTop: spacing.xl }]}>{slide.title}</Text>
        <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.md, paddingHorizontal: spacing.xxl, lineHeight: 24 }]}>
          {slide.description}
        </Text>
      </View>

      <View style={styles.bottom}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                {
                  backgroundColor: i === index ? colors.primary : colors.border,
                  width: i === index ? 24 : 8,
                },
              ]}
            />
          ))}
        </View>

        <View style={styles.actions}>
          {index > 0 ? (
            <Pressable onPress={() => setIndex((i) => Math.max(0, i - 1))} style={[styles.backBtn, { borderColor: colors.border }]}>
              <Ionicons name="chevron-back" size={18} color={colors.text} />
              <Text style={[typography.captionMedium, { color: colors.text }]}>Back</Text>
            </Pressable>
          ) : (
            <View style={{ flex: 1 }} />
          )}
          <Button
            title={isLast ? 'Get Started' : 'Next'}
            icon={isLast ? 'checkmark' : 'arrow-forward'}
            onPress={next}
            style={{ flex: 1, marginLeft: spacing.md }}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg },
  topBar: { flexDirection: 'row', justifyContent: 'flex-end', paddingTop: spacing.lg, paddingBottom: spacing.md },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingBottom: spacing.huge },
  iconCircle: {
    width: 112,
    height: 112,
    borderRadius: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  bottom: { paddingBottom: spacing.xl, gap: spacing.xl },
  dots: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  dot: { height: 8, borderRadius: radius.full },
  actions: { flexDirection: 'row', alignItems: 'center' },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    borderWidth: 1,
  },
});
