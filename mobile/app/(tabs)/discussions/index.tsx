import { Screen } from '../../../components/ui';
import { spacing } from '../../../components/theme';
import { LearnDiscussionsSection } from '../../../components/features/learn/LearnDiscussionsSection';

export default function DiscussionsScreen() {
  return (
    <Screen style={{ flex: 1, paddingTop: spacing.md, paddingHorizontal: spacing.lg }}>
      <LearnDiscussionsSection />
    </Screen>
  );
}
