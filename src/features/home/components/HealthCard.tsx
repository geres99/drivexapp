import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { attentionLevel, describeDue, type AttentionLevel, type CarStatus } from '@/domain';
import { colors, heroHealthColors, radius, space, timings } from '@/theme';

import { attentionLabel, attentionTone } from '../presentation';
import { MileageStepper } from './MileageStepper';
import { ScoreRing } from './ScoreRing';

type Props = {
  status: CarStatus;
  /** Loudest attention level across services; drives the hero's colour and label. */
  attention: AttentionLevel;
  mileageKm: number;
  canDecreaseMileage: boolean;
  onChangeMileage: (direction: 1 | -1) => void;
};

/** The answer to "is my car OK?" — one state, one most important thing, and the odometer. */
export function HealthCard({ status, attention, mileageKm, canDecreaseMileage, onChangeMileage }: Props) {
  const { headline } = status;
  const tone = heroHealthColors[attentionTone[attention]];
  const headlineTone = headline ? heroHealthColors[attentionTone[attentionLevel(headline.urgency)]] : tone;
  return (
    <View style={styles.card}>
      <View style={styles.top}>
        <View style={styles.text}>
          <View style={styles.stateRow}>
            {attention === 'danger' ? (
              <Icon name="alert" size={14} color={tone} />
            ) : (
              <View style={[styles.dot, { backgroundColor: tone }]} />
            )}
            <AppText variant="overline" color={colors.heroTextSecondary}>
              Stan auta
            </AppText>
          </View>
          <Animated.View key={attention} entering={FadeIn.duration(timings.fade.duration)} exiting={FadeOut.duration(120)}>
            <AppText variant="title" color={colors.heroText}>
              {attentionLabel[attention]}
            </AppText>
          </Animated.View>
          {headline && headline.urgency !== 'ok' ? (
            <AppText variant="body" color={colors.heroTextSecondary}>
              {headline.item.title}{' '}
              <AppText variant="bodyStrong" color={headlineTone}>
                {describeDue(headline)}
              </AppText>
            </AppText>
          ) : (
            <AppText variant="body" color={colors.heroTextSecondary}>
              Żaden serwis nie jest pilny.
            </AppText>
          )}
        </View>
        <ScoreRing score={status.score} health={attentionTone[attention]} />
      </View>

      <View style={styles.divider} />

      <MileageStepper mileageKm={mileageKm} canDecrease={canDecreaseMileage} onChange={onChangeMileage} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.hero,
    borderRadius: radius.xl,
    padding: space.xl,
    gap: space.lg,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.lg },
  text: { flex: 1, gap: space.xs },
  stateRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  dot: { width: 8, height: 8, borderRadius: radius.pill },
  divider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.heroRaised },
});
