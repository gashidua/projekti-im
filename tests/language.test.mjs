import test from 'node:test';
import assert from 'node:assert/strict';
import { translate } from '../src/lib/translations.ts';
import { eventText } from '../src/lib/event-text.ts';
import { eventCategories } from '../src/types/event.ts';

test('categories and navigation are translated into English', () => {
  assert.deepEqual(eventCategories.map(category => translate(category, 'en')),
    ['Music', 'Theater', 'Ceremonies', 'Games', 'Sports', 'Activity']);
  assert.equal(translate('Të preferuarat', 'en'), 'Favorites');
  assert.equal(translate('Të preferuarat', 'sq'), 'Të preferuarat');
  assert.equal(translate('3 evente të gjetura', 'en'), '3 events found');
});

test('event content uses English translations and preserves original content as a fallback', () => {
  const event = { titulli: 'Titull', pershkrimi: 'Përshkrim', titulli_en: 'Title', pershkrimi_en: 'Description' };
  assert.deepEqual(eventText(event, 'en'), { title: 'Title', description: 'Description', missingDescription: false });
  assert.deepEqual(eventText(event, 'sq'), { title: 'Titull', description: 'Përshkrim', missingDescription: false });
  assert.deepEqual(eventText({ ...event, pershkrimi_en: null }, 'en'),
    { title: 'Title', description: 'Përshkrim', missingDescription: true });
});
