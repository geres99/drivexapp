import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { attentionLevel, describeDue, type ServiceStatus } from '@/domain';
import { colors, radius, space, springs, statusColors } from '@/theme';

import { serviceIcon, urgencyLabel } from '../presentation';

type Props = {
  status: ServiceStatus;
  onComplete: (id: string) => void;
};

export function ServiceRow({ status, onComplete }: Props) {
  const { item, urgency } = status;
  const tone = statusColors[urgency];
  const needsAction = urgency !== 'ok';
  const danger = attentionLevel(urgency) === 'danger';

  const fill = useSharedValue(0);
  useEffect(() => {
    fill.set(withSpring(Math.min(1, status.progress), springs.fill));
  }, [status.progress, fill]);
  const fillStyle = useAnimatedStyle(() => ({ width: `${fill.get() * 100}%` }));

  return (
    <View style={[styles.card, danger && styles.danger]}>
      <View style={styles.row}>
        <View style={[styles.icon, { backgroundColor: tone.bg }]}>
          <Icon name={serviceIcon[item.kind]} size={20} color={tone.fg} />
        </View>
        <View style={styles.text}>
          <AppText variant="bodyStrong" numberOfLines={1}>
            {item.title}
          </AppText>
          <AppText variant="caption" color={needsAction ? tone.fg : colors.textSecondary}>
            {danger ? `${urgencyLabel[urgency]} · ` : ''}
            {describeDue(status)}
          </AppText>
        </View>
        {needsAction ? (
          <PressableScale
            haptic={null}
            onPress={() => onComplete(item.id)}
            accessibilityLabel={`Oznacz jako zrobione: ${item.title}`}
            hitSlop={8}
            style={styles.done}>
            <Icon name="check" size={16} color={colors.onPrimary} />
            <AppText variant="caption" color={colors.onPrimary}>
              Zrobione
            </AppText>
          </PressableScale>
        ) : (
          <AppText variant="overline" color={colors.textTertiary}>
            {urgencyLabel[urgency]}
          </AppText>
        )}
      </View>
      <View style={styles.track}>
        <Animated.View style={[styles.fill, { backgroundColor: tone.fg }, fillStyle]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.md,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  danger: { borderColor: colors.danger },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  icon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: space.xxs },
  done: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    backgroundColor: colors.primary,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
  },
  track: {
    height: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: radius.pill },
});
