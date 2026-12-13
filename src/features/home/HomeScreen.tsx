import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { pickTip, type Tip } from '@/domain';
import { tips } from '@/data';
import { PartsDrawer } from '@/features/parts-drawer/PartsDrawer';
import { colors, screenPadding, space } from '@/theme';

import { CarHeader } from './components/CarHeader';
import { HealthCard } from './components/HealthCard';
import { MatchedParts } from './components/MatchedParts';
import { ServiceList } from './components/ServiceList';
import { PartsButton } from './components/PartsButton';
import { ReplacementAlerts } from './components/ReplacementAlerts';
import { useGarage } from './useGarage';

export function HomeScreen() {
  const insets = useSafeAreaInsets();
  const garage = useGarage();

  // The drawer is open while a tip is set; a new random tip is picked on every open.
  const [tip, setTip] = useState<Tip | null>(null);
  const lastTipId = useRef<string | null>(null);
  const openCartAfterClose = useRef(false);

  const openDrawer = () => {
    const next = pickTip(tips, lastTipId.current);
    lastTipId.current = next.id;
    setTip(next);
  };

  const onDrawerClosed = () => {
    setTip(null);
    if (openCartAfterClose.current) {
      openCartAfterClose.current = false;
      router.push('/cart');
    }
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + space.lg, paddingBottom: insets.bottom + 96 }]}
        showsVerticalScrollIndicator={false}>
        <View style={styles.padded}>
          <CarHeader car={garage.car} />
          <HealthCard
            status={garage.status}
            attention={garage.attention}
            mileageKm={garage.mileageKm}
            canDecreaseMileage={garage.canDecreaseMileage}
            onChangeMileage={garage.changeMileage}
          />
          <ReplacementAlerts car={garage.car} alerts={garage.alerts} />
        </View>

        <MatchedParts car={garage.car} matches={garage.matchedParts} />

        <View style={styles.padded}>
          <ServiceList
            statuses={garage.statuses}
            needsAttention={garage.status.needsAttention}
            onComplete={garage.completeService}
          />
        </View>
      </ScrollView>

      <View style={[styles.fab, { bottom: insets.bottom + space.lg }]} pointerEvents="box-none">
        <PartsButton onPress={openDrawer} urgentCount={garage.alerts.length} />
      </View>

      {tip ? (
        <PartsDrawer
          car={garage.car}
          statuses={garage.statuses}
          tip={tip}
          onClose={onDrawerClosed}
          onOpenCart={() => {
            openCartAfterClose.current = true;
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { gap: space.xxxl },
  padded: { paddingHorizontal: screenPadding, gap: space.xl },
  fab: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
});
