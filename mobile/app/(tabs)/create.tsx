import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useAuthStore } from '../../stores/authStore';
import { Screen } from '../../components/ui';
import { SegmentedControl } from '../../components/SegmentedControl';
import { StaffDashboardSection, StaffCreateSection } from '../../components/features/staff';
import { spacing } from '../../components/theme';

type StaffTab = 'dashboard' | 'create';

const TABS = [
  { value: 'dashboard', label: 'Dashboard', icon: 'grid-outline' as const },
  { value: 'create', label: 'Create', icon: 'add-circle-outline' as const },
] as const;

export default function CreateScreen() {
  const role = useAuthStore((s) => s.profile?.role);
  const isFacultyOrAdmin = role === 'faculty' || role === 'admin';
  const [activeTab, setActiveTab] = useState<StaffTab>('create');

  if (!isFacultyOrAdmin) {
    return (
      <Screen style={styles.container}>
        <StaffCreateSection />
      </Screen>
    );
  }

  return (
    <Screen style={styles.container}>
      <View style={styles.tabBarContainer}>
        <SegmentedControl
          options={TABS}
          selected={activeTab}
          onSelect={(val) => setActiveTab(val as StaffTab)}
          style={styles.segmented}
        />
      </View>

      <View style={styles.contentContainer}>
        {activeTab === 'dashboard' ? (
          <StaffDashboardSection onSwitchToCreate={() => setActiveTab('create')} />
        ) : (
          <StaffCreateSection onSuccessNavigate={() => setActiveTab('dashboard')} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBarContainer: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  segmented: {
    marginBottom: spacing.xs,
  },
  contentContainer: {
    flex: 1,
  },
});
