import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { formatKm } from '@/domain';
import { colors, radius, space } from '@/theme';

import { MILEAGE_STEP_KM } from '../useGarage';

type Props = {
  mileageKm: number;
  canDecrease: boolean;
  onChange: (direction: 1 | -1) => void;
};

/** Odometer the driver can nudge; every step re-plans the services live. */
export function MileageStepper({ mileageKm, canDecrease, onChange }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.label}>
        <AppText variant="overline" color={colors.heroTextSecondary}>
          Przebieg
        </AppText>
        <AppText variant="number" color={colors.heroText} accessibilityLiveRegion="polite">
          {formatKm(mileageKm)}
        </AppText>
      </View>
      <View style={styles.buttons}>
        <StepButton
          icon="minus"
          label={`Zmniejsz przebieg o ${MILEAGE_STEP_KM} km`}
          disabled={!canDecrease}
          onPress={() => onChange(-1)}
        />
        <StepButton icon="plus" label={`Zwiększ przebieg o ${MILEAGE_STEP_KM} km`} onPress={() => onChange(1)} />
      </View>
    </View>
  );
}

type StepButtonProps = {
  icon: 'minus' | 'plus';
  label: string;
  disabled?: boolean;
  onPress: () => void;
};

function StepButton({ icon, label, disabled, onPress }: StepButtonProps) {
  return (
    <PressableScale
      haptic={null}
      scaleTo={0.88}
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={label}
      hitSlop={6}
      style={[styles.button, disabled && styles.disabled]}>
      <Icon name={icon} size={20} color={colors.heroText} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { gap: space.xxs },
  buttons: { flexDirection: 'row', gap: space.sm },
  button: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.heroRaised,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.35 },
});
