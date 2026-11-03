import { BUDGET_STYLES, type BudgetStyle } from '@tripmate/shared';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const BUDGET_LABELS: Record<BudgetStyle, string> = {
  low: 'Low Budget (< €100)',
  balanced: 'Balanced (€100–€250)',
  comfort: 'Comfort (€250+)',
};

export default function MyTripsScreen() {
  const theme = useTheme();

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <ThemedText type="small" style={{ color: theme.primary }}>
            Exchange Student Itinerary Space
          </ThemedText>
          <ThemedText type="title">My Trips</ThemedText>
          <ThemedText themeColor="textSecondary">
            Your adventures, plans, and memories in one place.
          </ThemedText>
        </View>

        <ThemedView type="backgroundElement" style={styles.card}>
          <ThemedText type="smallBold">Budget styles (from @tripmate/shared)</ThemedText>
          {BUDGET_STYLES.map((style) => (
            <ThemedText key={style} type="small" themeColor="textSecondary">
              • {BUDGET_LABELS[style]}
            </ThemedText>
          ))}
        </ThemedView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  safeArea: {
    flex: 1,
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.five,
    paddingBottom: BottomTabInset + Spacing.three,
    gap: Spacing.four,
  },
  header: {
    gap: Spacing.two,
  },
  card: {
    gap: Spacing.two,
    padding: Spacing.three,
    borderRadius: Spacing.three,
  },
});
