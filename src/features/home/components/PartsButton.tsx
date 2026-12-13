import { StyleSheet, View } from 'react-native';
import Animated, { ZoomIn, ZoomOut } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { colors, radius, space, springLayout } from '@/theme';

type Props = {
  onPress: () => void;
  /** Parts that need replacing now; shown as a red badge so the button reads as "go buy them". */
  urgentCount?: number;
};

/** Floating call to action that opens the part finder drawer. */
export function PartsButton({ onPress, urgentCount = 0 }: Props) {
  const label =
    urgentCount > 0 ? `Dobierz części do auta, pilne wymiany: ${urgentCount}` : 'Dobierz części do auta';
  return (
    <PressableScale haptic={null} onPress={onPress} accessibilityLabel={label} style={styles.button}>
      <Icon name="car-wrench" size={22} color={colors.onAccent} />
      <AppText variant="cta" color={colors.onAccent}>
        Dobierz części
      </AppText>
      {urgentCount > 0 ? (
        <Animated.View
          key={urgentCount}
          entering={springLayout(ZoomIn)}
          exiting={ZoomOut.duration(120)}
          style={styles.badge}>
          <View style={styles.badgeInner}>
            <AppText variant="caption" color={colors.onDanger} style={styles.tabular}>
              {urgentCount}
            </AppText>
          </View>
        </Animated.View>
      ) : null}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.accent,
    paddingHorizontal: space.xxl,
    paddingVertical: space.md + 2,
    borderRadius: radius.pill,
    shadowColor: colors.shadow,
    shadowOpacity: 0.2,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  badge: { position: 'absolute', top: -6, right: -4 },
  badgeInner: {
    minWidth: 24,
    height: 24,
    paddingHorizontal: space.xs,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.surface,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabular: { fontVariant: ['tabular-nums'] },
});
