import { Screen } from '../../../components/ui';
import { spacing } from '../../../components/theme';
import { LearnAITutorSection } from '../../../components/features/learn/LearnAITutorSection';

export default function AITutorScreen() {
  return (
    <Screen style={{ flex: 1, paddingTop: spacing.md, paddingHorizontal: spacing.lg }}>
      <LearnAITutorSection />
    </Screen>
  );
}
