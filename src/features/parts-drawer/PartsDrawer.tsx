import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, SlideInLeft, SlideInRight } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { BottomSheet, useBottomSheet } from '@/components/BottomSheet';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import {
  categorySummaries,
  partsInCategory,
  replacementAlerts,
  type Car,
  type PartCategoryId,
  type ServiceStatus,
  type Tip,
} from '@/domain';
import { partCategories, parts, serviceKits } from '@/data';
import { useCart } from '@/features/cart/CartProvider';
import { colors, radius, screenPadding, space, springLayout } from '@/theme';

import { CartBar } from './CartBar';
import { CarStep } from './steps/CarStep';
import { CategoryStep } from './steps/CategoryStep';
import { PartsStep } from './steps/PartsStep';

type Step = { name: 'car' } | { name: 'categories' } | { name: 'parts'; categoryId: PartCategoryId };

const STEP_INDEX: Record<Step['name'], number> = { car: 0, categories: 1, parts: 2 };

type Props = {
  car: Car;
  statuses: ServiceStatus[];
  /** Random tip, picked by the caller on every open. */
  tip: Tip;
  onClose: () => void;
  /** Called right before the drawer closes itself to show the cart. */
  onOpenCart: () => void;
};

/** Part finder modelled on the shop's flow (car → category → parts), already narrowed to this car. */
export function PartsDrawer({ car, statuses, tip, onClose, onOpenCart }: Props) {
  const [step, setStep] = useState<Step>({ name: 'car' });
  const [direction, setDirection] = useState<1 | -1>(1);
  const { count } = useCart();

  const summaries = categorySummaries(partCategories, parts, car, statuses);
  const alerts = replacementAlerts(statuses, serviceKits, parts, car);

  const go = (next: Step) => {
    setDirection(STEP_INDEX[next.name] >= STEP_INDEX[step.name] ? 1 : -1);
    setStep(next);
  };
  const back = () => go(step.name === 'parts' ? { name: 'categories' } : { name: 'car' });

  const title =
    step.name === 'car'
      ? 'Twoje auto'
      : step.name === 'categories'
        ? 'Wybierz kategorię'
        : (partCategories.find((c) => c.id === step.categoryId)?.name ?? '');

  const stepKey = step.name === 'parts' ? `parts-${step.categoryId}` : step.name;
  const entering = springLayout(direction === 1 ? SlideInRight : SlideInLeft);

  return (
    <BottomSheet
      fullHeight
      onClose={onClose}
      accessibilityLabel="Dobierz części"
      header={<Header step={STEP_INDEX[step.name]} title={title} onBack={step.name === 'car' ? undefined : back} />}
      footer={count > 0 ? <CartBar onOpenCart={onOpenCart} /> : undefined}>
      <Animated.View key={stepKey} entering={entering} exiting={FadeOut.duration(120)} style={styles.body}>
        {step.name === 'car' ? (
          <CarStep
            car={car}
            summaries={summaries}
            alerts={alerts}
            tip={tip}
            onNext={() => go({ name: 'categories' })}
            onPickCategory={(categoryId) => go({ name: 'parts', categoryId })}
          />
        ) : step.name === 'categories' ? (
          <CategoryStep summaries={summaries} onPick={(categoryId) => go({ name: 'parts', categoryId })} />
        ) : (
          <PartsStep items={partsInCategory(parts, car, step.categoryId, statuses)} />
        )}
      </Animated.View>
    </BottomSheet>
  );
}

function Header({ step, title, onBack }: { step: number; title: string; onBack?: () => void }) {
  const sheet = useBottomSheet();
  return (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        {onBack ? (
          <Animated.View entering={FadeIn.duration(160)}>
            <PressableScale haptic="select" onPress={onBack} accessibilityLabel="Wstecz" hitSlop={8} style={styles.iconButton}>
              <Icon name="chevron-left" size={24} color={colors.text} />
            </PressableScale>
          </Animated.View>
        ) : null}
        <View style={styles.titles}>
          <AppText variant="overline" color={colors.accentText}>
            Dobierz części · krok {step + 1} z 3
          </AppText>
          <Animated.View key={title} entering={FadeIn.duration(180)}>
            <AppText variant="title" numberOfLines={1} accessibilityRole="header">
              {title}
            </AppText>
          </Animated.View>
        </View>
        <PressableScale onPress={sheet.dismiss} accessibilityLabel="Zamknij" hitSlop={8} style={styles.iconButton}>
          <Icon name="close" size={22} color={colors.text} />
        </PressableScale>
      </View>
      <View style={styles.progress}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={[styles.segment, { backgroundColor: i <= step ? colors.accent : colors.border }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { flex: 1 },
  header: { paddingHorizontal: screenPadding, paddingBottom: space.lg, gap: space.md },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  titles: { flex: 1, gap: space.xxs },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progress: { flexDirection: 'row', gap: space.xs },
  segment: { flex: 1, height: 4, borderRadius: radius.pill },
});
