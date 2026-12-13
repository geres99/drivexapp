import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedProps,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/AppText';
import type { CarHealth } from '@/domain';
import { colors, heroHealthColors, springs, timings } from '@/theme';

import { healthRank } from '../presentation';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

type Props = {
  score: number;
  health: CarHealth;
  size?: number;
  strokeWidth?: number;
};

/** Circular gauge of the car's score; fills with a spring and shifts colour with the health. */
export function ScoreRing({ score, health, size = 96, strokeWidth = 9 }: Props) {
  const r = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * r;

  const progress = useSharedValue(0);
  const healthIndex = useSharedValue(healthRank[health]);

  useEffect(() => {
    progress.set(withSpring(score / 100, springs.fill));
  }, [score, progress]);

  useEffect(() => {
    healthIndex.set(withTiming(healthRank[health], timings.fade));
  }, [health, healthIndex]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.get()),
    stroke: interpolateColor(
      healthIndex.get(),
      [0, 1, 2],
      [heroHealthColors.good, heroHealthColors.attention, heroHealthColors.critical],
    ),
  }));

  return (
    <View
      style={{ width: size, height: size }}
      accessibilityRole="progressbar"
      accessibilityLabel={`Kondycja auta ${score} na 100`}>
      <Svg width={size} height={size} style={styles.svg}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.heroTrack} strokeWidth={strokeWidth} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          animatedProps={animatedProps}
        />
      </Svg>
      <View style={styles.center}>
        <AppText variant="number" color={colors.heroText}>
          {score}
        </AppText>
        <AppText variant="overline" color={colors.heroTextSecondary} style={styles.unit}>
          /100
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  svg: { transform: [{ rotate: '-90deg' }] },
  center: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unit: { marginTop: -2 },
});
