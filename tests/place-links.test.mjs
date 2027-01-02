import test from 'node:test';
import assert from 'node:assert/strict';
import { placeMapsUrl } from '../src/lib/place-links.ts';

test('Google Maps directions use the selected coordinates', () => {
  const url = new URL(placeMapsUrl({ latitude: 42.891, longitude: 20.866 }));
  assert.equal(url.hostname, 'www.google.com');
  assert.equal(url.pathname, '/maps/dir/');
  assert.equal(url.searchParams.get('api'), '1');
  assert.equal(url.searchParams.get('destination'), '42.891,20.866');
});
