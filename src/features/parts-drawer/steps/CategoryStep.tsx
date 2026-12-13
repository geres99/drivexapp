import { Image } from 'expo-image';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { PressableScale } from '@/components/PressableScale';
import { attentionLevel, pluralizePl, WORDS, type CategorySummary, type PartCategoryId } from '@/domain';
import { categoryImages } from '@/data';
import { urgencyLabel } from '@/features/home/presentation';
import { colors, radius, screenPadding, space, springLayout, stagger, statusColors } from '@/theme';

type Props = {
  summaries: CategorySummary[];
  onPick: (id: PartCategoryId) => void;
};

/** Step 2: categories as image tiles, each with how many parts fit and whether a service is due. */
export function CategoryStep({ summaries, onPick }: Props) {
  return (
    <ScrollView contentContainerStyle={styles.grid} showsVerticalScrollIndicator={false}>
      {summaries.map((s, i) => {
        const empty = s.partCount === 0;
        const urgency = s.status?.urgency;
        const danger = urgency !== undefined && attentionLevel(urgency) === 'danger';
        return (
          <Animated.View
            key={s.category.id}
            entering={springLayout(FadeInDown.delay(60 + i * stagger))}
            style={styles.cell}>
            <PressableScale
              haptic="select"
              disabled={empty}
              onPress={() => onPick(s.category.id)}
              accessibilityLabel={`${s.category.name}, ${pluralizePl(s.partCount, WORDS.part)}`}
              style={[styles.tile, danger && styles.danger, empty && styles.disabled]}>
              <Image source={categoryImages[s.category.id]} style={styles.image} contentFit="contain" />
              <AppText variant="bodyStrong" numberOfLines={1}>
                {s.category.name}
              </AppText>
              <View style={styles.meta}>
                <AppText variant="caption" color={colors.textSecondary}>
                  {empty ? 'Brak części' : pluralizePl(s.partCount, WORDS.part)}
                </AppText>
                {urgency && urgency !== 'ok' ? (
                  <View style={[styles.chip, { backgroundColor: statusColors[urgency].bg }]}>
                    <AppText variant="caption" color={statusColors[urgency].fg}>
                      {urgencyLabel[urgency]}
                    </AppText>
                  </View>
                ) : null}
              </View>
            </PressableScale>
          </Animated.View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: screenPadding,
    paddingBottom: space.xl,
    gap: space.sm,
  },
  cell: { width: '48.8%' },
  tile: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.surfaceMuted,
    padding: space.md,
    gap: space.xs,
  },
  danger: { borderColor: colors.danger, backgroundColor: colors.surface },
  image: { width: '100%', height: 88, marginBottom: space.xs },
  meta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 24 },
  chip: { borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xxs },
  disabled: { opacity: 0.4 },
});
