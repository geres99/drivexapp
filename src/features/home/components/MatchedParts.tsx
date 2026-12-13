import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { describeDue, formatPln, oemDiscount, type Car, type MatchedPart } from '@/domain';
import { useCart } from '@/features/cart/CartProvider';
import { colors, radius, screenPadding, space, statusColors } from '@/theme';

import { serviceIcon } from '../presentation';
import { SectionHeader } from './SectionHeader';

type Props = {
  car: Car;
  matches: MatchedPart[];
};

/** Not a shop: only parts that fit this car, for services that are coming up. */
export function MatchedParts({ car, matches }: Props) {
  if (matches.length === 0) return null;
  return (
    <View>
      <View style={styles.header}>
        <SectionHeader title="Pasuje do Twojego auta" />
        <AppText variant="caption" color={colors.textSecondary} style={styles.subtitle}>
          {car.make} {car.model} {car.engine} · na najbliższe serwisy
        </AppText>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        decelerationRate="fast"
        snapToInterval={CARD_WIDTH + space.sm}>
        {matches.map((match) => (
          <Animated.View
            key={match.part.id}
            entering={FadeIn}
            exiting={FadeOut}
            layout={LinearTransition}>
            <PartCard match={match} />
          </Animated.View>
        ))}
      </ScrollView>
    </View>
  );
}

const CARD_WIDTH = 216;

function PartCard({ match }: { match: MatchedPart }) {
  const { part, status } = match;
  const tone = statusColors[status.urgency];
  const cart = useCart();
  const inCart = cart.quantityOf(part.id);
  const discount = oemDiscount(part);
  return (
    <View style={styles.card}>
      <View style={[styles.forService, { backgroundColor: tone.bg }]}>
        <Icon name={serviceIcon[status.item.kind]} size={14} color={tone.fg} />
        <AppText variant="caption" color={tone.fg} numberOfLines={1} style={styles.forServiceText}>
          {describeDue(status)}
        </AppText>
      </View>
      <View style={styles.body}>
        <AppText variant="overline" color={colors.textSecondary}>
          {part.brand}
        </AppText>
        <AppText variant="bodyStrong" numberOfLines={2}>
          {part.name}
        </AppText>
        {discount !== null ? (
          <AppText variant="caption" color={statusColors.ok.fg}>
            −{discount}% vs oryginał
          </AppText>
        ) : null}
      </View>
      <View style={styles.footer}>
        <AppText variant="headline">{formatPln(part.pricePln)}</AppText>
        {inCart > 0 ? (
          <Animated.View key="in" entering={FadeIn} style={styles.inCart}>
            <Icon name="check" size={16} color={statusColors.ok.fg} />
            <AppText variant="caption" color={statusColors.ok.fg}>
              W koszyku · {inCart}
            </AppText>
          </Animated.View>
        ) : (
          <Animated.View key="add" entering={FadeIn}>
            <PressableScale
              haptic={null}
              scaleTo={0.88}
              onPress={() => cart.add(part.id)}
              accessibilityLabel={`Dodaj do koszyka: ${part.name}`}
              hitSlop={6}
              style={styles.add}>
              <Icon name="cart-plus" size={18} color={colors.onPrimary} />
            </PressableScale>
          </Animated.View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: screenPadding },
  subtitle: { marginTop: -space.sm, marginBottom: space.md },
  scroll: { paddingHorizontal: screenPadding, gap: space.sm },
  card: {
    width: CARD_WIDTH,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: space.lg,
    gap: space.md,
  },
  forService: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    alignSelf: 'flex-start',
    paddingHorizontal: space.sm,
    paddingVertical: space.xxs,
    borderRadius: radius.pill,
    maxWidth: '100%',
  },
  forServiceText: { flexShrink: 1 },
  body: { gap: space.xxs, minHeight: 76 },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  inCart: { flexDirection: 'row', alignItems: 'center', gap: space.xxs, minHeight: 36 },
  add: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
