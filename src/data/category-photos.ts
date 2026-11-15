import type { ImageSourcePropType } from 'react-native';
import type { EventCategory } from '@/types/event';

// Fotografitë janë përfaqësuese të kategorisë, jo të eventit konkret.
export const categoryPhotos: Record<EventCategory, ImageSourcePropType> = {
  'Muzikë': require('../../assets/event-photos/muzike.jpg'),
  'Teatër': require('../../assets/event-photos/teater.jpg'),
  'Ceremoni': require('../../assets/event-photos/ceremoni.jpg'),
  'Lojëra': require('../../assets/event-photos/lojera.jpg'),
  'Sport': require('../../assets/event-photos/sport.jpg'),
};
