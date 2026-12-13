import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { QuantityStepper } from '@/components/QuantityStepper';
import { formatPln, MAX_QUANTITY, pluralizePl, WORDS, type PricedLine } from '@/domain';
import { car, categoryImages } from '@/data';
import { haptics } from '@/lib/haptics';
import { colors, radius, screenPadding, space, springLayout, stagger, statusColors } from '@/theme';

import { useCart } from './CartProvider';

export function CartScreen() {
  const insets = useSafeAreaInsets();
  const { lines, count, total, savingsVsOem, setQuantity } = useCart();
  const [ordered, setOrdered] = useState(false);

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View style={styles.flex}>
          <AppText variant="overline" color={colors.textSecondary}>
            {car.make} {car.model} · {car.engine}
          </AppText>
          <AppText variant="title" accessibilityRole="header">
            Koszyk
          </AppText>
        </View>
        <PressableScale onPress={() => router.back()} accessibilityLabel="Zamknij koszyk" hitSlop={8} style={styles.close}>
          <Icon name="close" size={22} color={colors.text} />
        </PressableScale>
      </View>

      {ordered ? (
        <OrderPlaced />
      ) : lines.length === 0 ? (
        <EmptyCart />
      ) : (
        <>
          <ScrollView contentContainerStyle={styles.list}>
            {lines.map((line, i) => (
              <Animated.View
                key={line.part.id}
                entering={springLayout(FadeInDown.delay(i * stagger))}
                exiting={FadeOut.duration(160)}
                layout={springLayout(LinearTransition, 'fill')}>
                <CartLineRow line={line} onChange={(q) => setQuantity(line.part.id, q)} />
              </Animated.View>
            ))}
            <View style={styles.fitNote}>
              <Icon name="check-decagram" size={16} color={statusColors.ok.fg} />
              <AppText variant="caption" color={colors.textSecondary} style={styles.flex}>
                Wszystkie produkty pasują do Twojego auta ({car.engineCode}).
              </AppText>
            </View>
          </ScrollView>

          <View style={[styles.summary, { paddingBottom: insets.bottom + space.lg }]}>
            {savingsVsOem > 0 ? (
              <View style={styles.savings}>
                <Icon name="tag-outline" size={16} color={statusColors.ok.fg} />
                <AppText variant="caption" color={statusColors.ok.fg} style={styles.flex}>
                  Zamienniki zamiast części oryginalnych: oszczędzasz {formatPln(savingsVsOem)}
                </AppText>
              </View>
            ) : null}
            <View style={styles.totalRow}>
              <AppText variant="body" color={colors.textSecondary}>
                Razem · {pluralizePl(count, WORDS.product)}
              </AppText>
              <AppText variant="title" style={styles.tabular}>
                {formatPln(total)}
              </AppText>
            </View>
            <PressableScale
              haptic={null}
              onPress={() => {
                haptics.success();
                setOrdered(true);
              }}
              style={styles.cta}>
              <AppText variant="cta" color={colors.onAccent}>
                Zamów (demo)
              </AppText>
            </PressableScale>
          </View>
        </>
      )}
    </View>
  );
}

function CartLineRow({ line, onChange }: { line: PricedLine; onChange: (quantity: number) => void }) {
  const { part, quantity, lineTotal } = line;
  return (
    <View style={styles.row}>
      <View style={styles.thumb}>
        <Image source={categoryImages[part.category]} style={styles.thumbImage} contentFit="contain" />
      </View>
      <View style={styles.rowText}>
        <AppText variant="overline" color={colors.textSecondary}>
          {part.brand}
        </AppText>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {part.name}
        </AppText>
        <View style={styles.rowBottom}>
          <QuantityStepper quantity={quantity} max={MAX_QUANTITY} onChange={onChange} label={part.name} />
          <AppText variant="headline" style={styles.tabular}>
            {formatPln(lineTotal)}
          </AppText>
        </View>
      </View>
    </View>
  );
}

function EmptyCart() {
  return (
    <Animated.View entering={FadeIn} style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon name="cart-outline" size={32} color={colors.textSecondary} />
      </View>
      <AppText variant="headline">Koszyk jest pusty</AppText>
      <AppText variant="body" color={colors.textSecondary} style={styles.centerText}>
        Dobierz części do swojego auta. Pokażemy tylko te, które pasują.
      </AppText>
      <PressableScale onPress={() => router.back()} style={styles.secondary}>
        <AppText variant="bodyStrong" color={colors.onPrimary}>
          Wróć
        </AppText>
      </PressableScale>
    </Animated.View>
  );
}

function OrderPlaced() {
  const { clear } = useCart();
  return (
    <Animated.View entering={springLayout(FadeInDown)} style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: statusColors.ok.bg }]}>
        <Icon name="check" size={32} color={statusColors.ok.fg} />
      </View>
      <AppText variant="headline">Zamówienie przyjęte</AppText>
      <AppText variant="body" color={colors.textSecondary} style={styles.centerText}>
        To wersja demonstracyjna: nic nie zostało wysłane ani opłacone.
      </AppText>
      <PressableScale
        onPress={() => {
          clear();
          router.back();
        }}
        style={styles.secondary}>
        <AppText variant="bodyStrong" color={colors.onPrimary}>
          Wróć do auta
        </AppText>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  flex: { flex: 1 },
  tabular: { fontVariant: ['tabular-nums'] },
  centerText: { textAlign: 'center' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: screenPadding,
    paddingTop: space.xxl,
    paddingBottom: space.lg,
    gap: space.md,
  },
  close: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: { paddingHorizontal: screenPadding, gap: space.sm, paddingBottom: space.xl },
  row: { flexDirection: 'row', gap: space.md, backgroundColor: colors.surface, borderRadius: radius.lg, padding: space.md },
  thumb: {
    width: 72,
    height: 72,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImage: { width: 56, height: 56 },
  rowText: { flex: 1, gap: space.xxs },
  rowBottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.xs },
  fitNote: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.xs, marginTop: space.sm },
  summary: {
    paddingHorizontal: screenPadding,
    paddingTop: space.lg,
    gap: space.md,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  savings: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: statusColors.ok.bg,
    borderRadius: radius.sm,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  totalRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  cta: { height: 56, borderRadius: radius.sm, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, paddingHorizontal: space.xxxl, paddingBottom: space.huge },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondary: {
    marginTop: space.sm,
    backgroundColor: colors.primary,
    paddingHorizontal: space.xxl,
    paddingVertical: space.md,
    borderRadius: radius.sm,
  },
});
