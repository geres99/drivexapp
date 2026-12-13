import { Image } from 'expo-image';
import { ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { describeDue, formatPln, type Car, type CategorySummary, type PartCategoryId, type ReplacementAlert, type Tip } from '@/domain';
import { carSchematicImage, serviceRisks } from '@/data';
import { useCart } from '@/features/cart/CartProvider';
import { colors, radius, screenPadding, space, springLayout, stagger, statusColors } from '@/theme';

import { WearChart } from '../WearChart';

const enter = (i: number) => springLayout(FadeInDown.delay(80 + i * stagger));

type Props = {
  car: Car;
  summaries: CategorySummary[];
  /** Parts to replace now; shown first, in red. */
  alerts: ReplacementAlert[];
  tip: Tip;
  onNext: () => void;
  onPickCategory: (id: PartCategoryId) => void;
};

/**
 * Step 1. On the web shop the driver picks make → model → engine; here we already know the car,
 * so those three steps are shown as done.
 */
export function CarStep({ car, summaries, alerts, tip, onNext, onPickCategory }: Props) {
  const choices = [
    { label: 'Producent', value: car.make },
    { label: 'Model', value: `${car.model} ${car.generation} · ${car.year}` },
    { label: 'Wersja silnikowa', value: `${car.engine} (${car.engineCode})` },
  ];

  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {alerts.length > 0 ? (
        <Animated.View entering={enter(0)}>
          <UrgentBanner alerts={alerts} onPickCategory={onPickCategory} />
        </Animated.View>
      ) : null}

      <Animated.View entering={enter(0)} style={styles.hero}>
        <Image source={carSchematicImage} style={styles.image} contentFit="cover" accessibilityLabel="Przekrój samochodu" />
        <View style={styles.choices}>
          {choices.map((c, i) => (
            <View key={c.label} style={styles.choice}>
              <View style={styles.number}>
                <AppText variant="caption" color={colors.text}>
                  {i + 1}
                </AppText>
              </View>
              <View style={styles.flex}>
                <AppText variant="caption" color={colors.textSecondary}>
                  {c.label}
                </AppText>
                <AppText variant="bodyStrong">{c.value}</AppText>
              </View>
              <Icon name="check-circle" size={20} color={statusColors.ok.fg} />
            </View>
          ))}
        </View>
      </Animated.View>

      <Animated.View entering={enter(1)}>
        <WearChart summaries={summaries} onSelect={onPickCategory} delay={250} />
      </Animated.View>

      <Animated.View entering={enter(2)} style={styles.tip}>
        <View style={styles.tipIcon}>
          <Icon name="lightbulb-on-outline" size={20} color={colors.accentText} />
        </View>
        <View style={styles.flex}>
          <AppText variant="overline" color={colors.accentText}>
            Porada mechanika · {tip.title}
          </AppText>
          <AppText variant="body" color={colors.textSecondary}>
            {tip.body}
          </AppText>
        </View>
      </Animated.View>

      <Animated.View entering={enter(3)}>
        <PressableScale onPress={onNext} style={styles.cta} accessibilityLabel="Pokaż kategorie części">
          <AppText variant="cta" color={colors.onAccent}>
            Pokaż kategorie
          </AppText>
        </PressableScale>
      </Animated.View>
    </ScrollView>
  );
}

/** Red banner: what has to be replaced now and why, with one button that adds every kit. */
function UrgentBanner({
  alerts,
  onPickCategory,
}: {
  alerts: ReplacementAlert[];
  onPickCategory: (id: PartCategoryId) => void;
}) {
  const cart = useCart();
  const partIds = alerts.flatMap((a) => a.parts.map((p) => p.id));
  const total = alerts.reduce((sum, a) => sum + a.totalPln, 0);
  const inCart = cart.hasAll(partIds);

  return (
    <View style={styles.urgent} accessibilityRole="alert">
      <View style={styles.urgentStrip}>
        <Icon name="alert" size={16} color={colors.onDanger} />
        <AppText variant="overline" color={colors.onDanger}>
          Pilna wymiana części
        </AppText>
      </View>
      <View style={styles.urgentBody}>
        {alerts.map((alert) => {
          const category = alert.parts[0]?.category;
          return (
            <PressableScale
              key={alert.status.item.id}
              haptic="select"
              disabled={!category}
              onPress={() => category && onPickCategory(category)}
              accessibilityLabel={`${alert.status.item.title}, ${describeDue(alert.status)}. Pokaż części`}
              style={styles.urgentRow}>
              <View style={styles.flex}>
                <AppText variant="bodyStrong" color={colors.danger}>
                  {alert.status.item.title} · {describeDue(alert.status)}
                </AppText>
                <AppText variant="caption" color={colors.textSecondary}>
                  {serviceRisks[alert.status.item.kind]?.headline ?? 'Część wymaga wymiany'}
                </AppText>
              </View>
              <Icon name="chevron-right" size={20} color={colors.danger} />
            </PressableScale>
          );
        })}
        <PressableScale
          haptic={null}
          disabled={inCart}
          onPress={() => cart.addMany(partIds)}
          accessibilityLabel={inCart ? 'Wszystkie zestawy są w koszyku' : `Dodaj wszystkie zestawy do koszyka za ${formatPln(total)}`}
          style={[styles.urgentCta, inCart && styles.urgentCtaDone]}>
          <Icon name={inCart ? 'cart-check' : 'cart-plus'} size={20} color={colors.onDanger} />
          <AppText variant="bodyStrong" color={colors.onDanger}>
            {inCart ? 'Wszystko w koszyku' : `Dodaj wszystko do koszyka · ${formatPln(total)}`}
          </AppText>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  urgent: { borderRadius: radius.lg, borderWidth: 2, borderColor: colors.danger, overflow: 'hidden', backgroundColor: colors.surface },
  urgentStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.danger,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  urgentBody: { padding: space.md, gap: space.sm },
  urgentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  urgentCta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
    height: 48,
    borderRadius: radius.sm,
    backgroundColor: colors.danger,
  },
  urgentCtaDone: { backgroundColor: colors.primary },
  content: { paddingHorizontal: screenPadding, paddingBottom: space.xl, gap: space.lg },
  flex: { flex: 1 },
  hero: { borderRadius: radius.lg, overflow: 'hidden', backgroundColor: colors.surfaceMuted },
  image: { width: '100%', aspectRatio: 650 / 300 },
  choices: { padding: space.md, gap: space.sm },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: space.md,
    paddingVertical: space.sm,
  },
  number: {
    width: 26,
    height: 26,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tip: { flexDirection: 'row', gap: space.md, backgroundColor: colors.accentSoft, borderRadius: radius.lg, padding: space.lg },
  tipIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cta: { height: 56, borderRadius: radius.sm, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
});
