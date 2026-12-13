import { Image } from 'expo-image';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { QuantityStepper } from '@/components/QuantityStepper';
import { attentionLevel, describeDue, formatPln, MAX_QUANTITY, oemDiscount, type CatalogPart } from '@/domain';
import { categoryImages, serviceRisks } from '@/data';
import { useCart } from '@/features/cart/CartProvider';
import { colors, radius, screenPadding, space, springLayout, stagger, statusColors } from '@/theme';

/** Step 3: parts of one category that fit the car, recommended ones first. */
export function PartsStep({ items }: { items: CatalogPart[] }) {
  return (
    <ScrollView contentContainerStyle={styles.list} showsVerticalScrollIndicator={false}>
      {items.map((item, i) => (
        <Animated.View key={item.part.id} entering={springLayout(FadeInDown.delay(60 + i * stagger))}>
          <PartRow item={item} />
        </Animated.View>
      ))}
    </ScrollView>
  );
}

function PartRow({ item }: { item: CatalogPart }) {
  const { part, status, recommended } = item;
  const cart = useCart();
  const quantity = cart.quantityOf(part.id);
  const tone = status ? statusColors[status.urgency] : null;
  const danger = recommended && status !== null && attentionLevel(status.urgency) === 'danger';
  const risk = danger && status ? serviceRisks[status.item.kind] : undefined;
  const discount = oemDiscount(part);

  return (
    <View style={[styles.row, recommended && styles.recommended, danger && styles.danger]}>
      {danger && status ? (
        <View style={styles.dangerStrip}>
          <Icon name="alert" size={14} color={colors.onDanger} />
          <AppText variant="overline" color={colors.onDanger}>
            Wymaga wymiany · {describeDue(status)}
          </AppText>
        </View>
      ) : null}
      <View style={styles.top}>
        <View style={styles.thumb}>
          <Image source={categoryImages[part.category]} style={styles.thumbImage} contentFit="contain" />
        </View>
        <View style={styles.text}>
          <AppText variant="overline" color={colors.textSecondary}>
            {part.brand}
          </AppText>
          <AppText variant="bodyStrong" numberOfLines={2}>
            {part.name}
          </AppText>
          {risk ? (
            <AppText variant="caption" color={colors.danger}>
              {risk.headline}
            </AppText>
          ) : recommended && status && tone ? (
            <View style={[styles.chip, { backgroundColor: tone.bg }]}>
              <AppText variant="caption" color={tone.fg}>
                Na najbliższy serwis · {describeDue(status)}
              </AppText>
            </View>
          ) : (
            <View style={styles.fits}>
              <Icon name="check-decagram" size={14} color={statusColors.ok.fg} />
              <AppText variant="caption" color={statusColors.ok.fg}>
                Pasuje do Twojego auta
              </AppText>
            </View>
          )}
        </View>
      </View>
      <View style={styles.bottom}>
        <View>
          <AppText variant="headline" style={styles.tabular}>
            {formatPln(part.pricePln)}
          </AppText>
          {discount !== null && part.oemPricePln !== undefined ? (
            <View style={styles.oem}>
              <AppText variant="caption" color={colors.textTertiary} style={styles.strike}>
                {formatPln(part.oemPricePln)}
              </AppText>
              <View style={styles.discount}>
                <AppText variant="caption" color={statusColors.ok.fg}>
                  zamiennik −{discount}%
                </AppText>
              </View>
            </View>
          ) : null}
        </View>
        {quantity === 0 ? (
          <Animated.View key="add" entering={FadeIn.duration(160)}>
            <PressableScale
              haptic={null}
              onPress={() => cart.add(part.id)}
              accessibilityLabel={`Dodaj do koszyka: ${part.name}`}
              style={[styles.add, danger && styles.addDanger]}>
              <Icon name="cart-plus" size={18} color={colors.onPrimary} />
              <AppText variant="caption" color={colors.onPrimary}>
                Dodaj
              </AppText>
            </PressableScale>
          </Animated.View>
        ) : (
          <Animated.View key="qty" entering={FadeIn.duration(160)}>
            <QuantityStepper
              quantity={quantity}
              max={MAX_QUANTITY}
              onChange={(q) => cart.setQuantity(part.id, q)}
              label={part.name}
            />
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: screenPadding, paddingBottom: space.xl, gap: space.sm },
  row: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: space.md,
    gap: space.md,
  },
  recommended: { borderColor: colors.accent },
  danger: { borderColor: colors.danger, borderWidth: 2, paddingTop: 0, overflow: 'hidden' },
  dangerStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    backgroundColor: colors.danger,
    marginHorizontal: -space.md,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
  },
  top: { flexDirection: 'row', gap: space.md },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  thumbImage: { width: 52, height: 52 },
  text: { flex: 1, gap: space.xxs },
  chip: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: space.sm, paddingVertical: space.xxs, marginTop: space.xxs },
  fits: { flexDirection: 'row', alignItems: 'center', gap: space.xxs, marginTop: space.xxs },
  bottom: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tabular: { fontVariant: ['tabular-nums'] },
  oem: { flexDirection: 'row', alignItems: 'center', gap: space.xs },
  strike: { textDecorationLine: 'line-through' },
  discount: { backgroundColor: statusColors.ok.bg, borderRadius: radius.xs, paddingHorizontal: space.xs },
  add: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    height: 42,
    paddingHorizontal: space.lg,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
  },
  addDanger: { backgroundColor: colors.danger },
});
