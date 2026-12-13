import { StyleSheet, View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';

import { pluralizePl, WORDS, type ServiceStatus } from '@/domain';
import { space, springLayout } from '@/theme';

import { SectionHeader } from './SectionHeader';
import { ServiceRow } from './ServiceRow';

type Props = {
  statuses: ServiceStatus[];
  needsAttention: number;
  onComplete: (id: string) => void;
};

/** Services ordered by urgency; rows glide to their new place when the order changes. */
export function ServiceList({ statuses, needsAttention, onComplete }: Props) {
  const detail = needsAttention > 0 ? `${pluralizePl(needsAttention, WORDS.service)} do zrobienia` : 'Wszystko aktualne';
  return (
    <View>
      <SectionHeader title="Serwis" detail={detail} />
      <View style={styles.list}>
        {statuses.map((status) => (
          <Animated.View key={status.item.id} layout={springLayout(LinearTransition, 'fill')}>
            <ServiceRow status={status} onComplete={onComplete} />
          </Animated.View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
});
