import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import type { CategorySummary, PartCategoryId } from '@/domain';
import { colors, radius, space, springs, stagger, statusColors } from '@/theme';

type Props = {
  summaries: CategorySummary[];
  onSelect: (categoryId: PartCategoryId) => void;
  /** Delay before bars start growing, so they follow the sheet's entrance. */
  delay?: number;
};

/** How much of each area's service interval is used; the most worn first. Tap a bar to pick parts. */
export function WearChart({ summaries, onSelect, delay = 0 }: Props) {
  const tracked = summaries
    .filter((s): s is CategorySummary & { wear: number } => s.wear !== null)
    .sort((a, b) => b.wear - a.wear);

  return (
    <View style={styles.card}>
      <View>
        <AppText variant="headline">Zużycie podzespołów</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          % interwału serwisowego · dotknij, aby dobrać części
        </AppText>
      </View>
      {tracked.map((s, i) => (
        <WearRow key={s.category.id} summary={s} delay={delay + i * stagger} onPress={() => onSelect(s.category.id)} />
      ))}
    </View>
  );
}

function WearRow({
  summary,
  delay,
  onPress,
}: {
  summary: CategorySummary & { wear: number };
  delay: number;
  onPress: () => void;
}) {
  const tone = statusColors[summary.status?.urgency ?? 'ok'];
  const percent = Math.round(summary.wear * 100);
  const fill = useSharedValue(0);

  useEffect(() => {
    fill.set(withDelay(delay, withSpring(Math.min(1, summary.wear), springs.fill)));
  }, [fill, delay, summary.wear]);

  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.get() * 100}%` }));

  return (
    <PressableScale
      haptic="select"
      scaleTo={0.98}
      onPress={onPress}
      accessibilityLabel={`${summary.category.name}: zużycie ${percent}%. Dobierz części`}
      style={styles.row}>
      <View style={styles.rowTop}>
        <AppText variant="caption">{summary.category.name}</AppText>
        <View style={styles.value}>
          <AppText variant="caption" color={tone.fg} style={styles.tabular}>
            {percent}%
          </AppText>
          <Icon name="chevron-right" size={16} color={colors.textTertiary} />
        </View>
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { backgroundColor: tone.fg }, fillStyle]} />
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surfaceMuted, borderRadius: radius.lg, padding: space.lg, gap: space.md },
  row: { gap: space.xs },
  rowTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  value: { flexDirection: 'row', alignItems: 'center', gap: space.xxs },
  tabular: { fontVariant: ['tabular-nums'] },
  track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.surface, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: radius.pill },
});
