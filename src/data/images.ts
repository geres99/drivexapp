import type { ImageRequireSource } from 'react-native';

import type { PartCategoryId } from '@/domain';

/*
 * Mock images taken from pl.autofixer.com (category icons and the car cross-section),
 * used only as placeholders for this demo.
 */
export const categoryImages: Record<PartCategoryId, ImageRequireSource> = {
  oils: require('@/assets/images/parts/oils.webp'),
  filters: require('@/assets/images/parts/filters.webp'),
  brakes: require('@/assets/images/parts/brakes.webp'),
  engine: require('@/assets/images/parts/engine.webp'),
  suspension: require('@/assets/images/parts/suspension.webp'),
  cooling: require('@/assets/images/parts/cooling.webp'),
};

export const carSchematicImage: ImageRequireSource = require('@/assets/images/parts/car-schematic.webp');
