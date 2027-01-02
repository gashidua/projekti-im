import type { Event } from '@/types/event';
import type { Language } from './translations';

export function eventText(event: Event, language: Language) {
  return {
    title: language === 'en' && event.titulli_en?.trim() ? event.titulli_en : event.titulli,
    description: language === 'en' && event.pershkrimi_en?.trim() ? event.pershkrimi_en : event.pershkrimi,
    missingDescription: language === 'en' && !event.pershkrimi_en?.trim(),
  };
}
