import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  LinearTransition,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { describeDue, formatPln, oemDiscount, type Car, type ReplacementAlert } from '@/domain';
import { serviceRisks } from '@/data';
import { useCart } from '@/features/cart/CartProvider';
import { colors, radius, space, springLayout, statusColors, timings } from '@/theme';

import { serviceIcon } from '../presentation';

type Props = {
  car: Car;
  alerts: ReplacementAlert[];
};

/**
 * Parts that must be replaced now, said loudly: what breaks if the driver keeps going,
 * what that repair costs, and a ready kit of replacement parts that fits this car, one tap away.
 */
export function ReplacementAlerts({ car, alerts }: Props) {
  if (alerts.length === 0) return null;
  return (
    <View style={styles.list}>
      {alerts.map((alert) => (
        <Animated.View
          key={alert.status.item.id}
          entering={FadeIn.duration(timings.fade.duration)}
          exiting={FadeOut.duration(160)}
          layout={springLayout(LinearTransition, 'fill')}>
          <AlertCard car={car} alert={alert} />
        </Animated.View>
      ))}
    </View>
  );
}

function AlertCard({ car, alert }: { car: Car; alert: ReplacementAlert }) {
  const { status, parts, totalPln } = alert;
  const risk = serviceRisks[status.item.kind];
  const cart = useCart();
  const partIds = parts.map((p) => p.id);
  const inCart = cart.hasAll(partIds);

  return (
    <View style={styles.card} accessibilityRole="alert">
      <View style={styles.strip}>
        <PulsingIcon />
        <AppText variant="overline" color={colors.onDanger} style={styles.flex}>
          Wymaga wymiany · {describeDue(status)}
        </AppText>
      </View>

      <View style={styles.body}>
        <View style={styles.titleRow}>
          <View style={styles.serviceIcon}>
            <Icon name={serviceIcon[status.item.kind]} size={20} color={colors.danger} />
          </View>
          <View style={styles.flex}>
            <AppText variant="caption" color={colors.textSecondary}>
              {status.item.title}
            </AppText>
            <AppText variant="headline" color={colors.danger}>
              {risk?.headline ?? 'Część wymaga wymiany'}
            </AppText>
          </View>
        </View>

        {risk ? (
          <>
            <AppText variant="body" color={colors.textSecondary}>
              {risk.body}
            </AppText>
            <View style={styles.cost}>
              <View style={styles.costCol}>
                <AppText variant="caption" color={colors.danger}>
                  Naprawa po awarii
                </AppText>
                <AppText variant="headline" color={colors.danger} style={styles.tabular}>
                  szac. {formatPln(risk.neglectCostPln)}
                </AppText>
              </View>
              <Icon name="arrow-right" size={18} color={colors.danger} />
              <View style={[styles.costCol, styles.costRight]}>
                <AppText variant="caption" color={statusColors.ok.fg}>
                  Wymiana teraz
                </AppText>
                <AppText variant="headline" color={statusColors.ok.fg} style={styles.tabular}>
                  {formatPln(totalPln)}
                </AppText>
              </View>
            </View>
          </>
        ) : null}

        <View style={styles.kit}>
          <AppText variant="overline" color={colors.textSecondary}>
            Zestaw do {car.model} {car.engine}
          </AppText>
          {parts.map((part) => {
            const discount = oemDiscount(part);
            return (
              <View key={part.id} style={styles.kitRow}>
                <Icon name="check-decagram" size={16} color={statusColors.ok.fg} />
                <View style={styles.flex}>
                  <AppText variant="caption" numberOfLines={1}>
                    {part.brand} · {part.name}
                  </AppText>
                  {discount !== null ? (
                    <AppText variant="caption" color={statusColors.ok.fg}>
                      Zamiennik, {discount}% taniej niż oryginał
                    </AppText>
                  ) : null}
                </View>
                <AppText variant="bodyStrong" style={styles.tabular}>
                  {formatPln(part.pricePln)}
                </AppText>
              </View>
            );
          })}
        </View>

        {inCart ? (
          <Animated.View key="in-cart" entering={FadeIn.duration(180)}>
            <PressableScale
              onPress={() => router.push('/cart')}
              accessibilityLabel="Zestaw jest w koszyku. Przejdź do koszyka"
              style={[styles.cta, styles.ctaDone]}>
              <Icon name="cart-check" size={20} color={colors.onPrimary} />
              <AppText variant="bodyStrong" color={colors.onPrimary}>
                Zestaw w koszyku · przejdź do koszyka
              </AppText>
            </PressableScale>
          </Animated.View>
        ) : (
          <Animated.View key="add" entering={FadeIn.duration(180)}>
            <PressableScale
              haptic={null}
              onPress={() => cart.addMany(partIds)}
              accessibilityLabel={`Dodaj zestaw do koszyka za ${formatPln(totalPln)}`}
              style={styles.cta}>
              <Icon name="cart-plus" size={20} color={colors.onDanger} />
              <AppText variant="bodyStrong" color={colors.onDanger}>
                Dodaj zestaw do koszyka · {formatPln(totalPln)}
              </AppText>
            </PressableScale>
          </Animated.View>
        )}

      </View>
    </View>
  );
}

/** Alert icon that breathes, so the strip catches the eye; still for reduced motion. */
function PulsingIcon() {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  useEffect(() => {
    if (reduceMotion) return;
    scale.set(withRepeat(withSequence(withTiming(1.25, { duration: 420 }), withTiming(1, { duration: 420 })), -1));
  }, [reduceMotion, scale]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  return (
    <Animated.View style={style}>
      <Icon name="alert" size={16} color={colors.onDanger} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
  flex: { flex: 1 },
  tabular: { fontVariant: ['tabular-nums'] },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 2,
    borderColor: colors.danger,
    overflow: 'hidden',
  },
  strip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.danger,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  body: { padding: space.lg, gap: space.md },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  serviceIcon: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cost: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    padding: space.md,
  },
  costCol: { flex: 1 },
  costRight: { alignItems: 'flex-end' },
  kit: { gap: space.sm },
  kitRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  cta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    height: 52,
    borderRadius: radius.sm,
    backgroundColor: colors.danger,
  },
  ctaDone: { backgroundColor: colors.primary },
});
