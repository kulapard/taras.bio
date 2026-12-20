import { test } from 'node:test';
import assert from 'node:assert/strict';
import { descriptionFromBio } from './site.ts';

test('each bio line becomes a sentence, joined by one space', () => {
  assert.equal(descriptionFromBio('Builds tools\nSecond line'), 'Builds tools. Second line.');
});

test('a line that already ends in a period gets no second one', () => {
  assert.equal(descriptionFromBio('Builds tools.\nSecond line'), 'Builds tools. Second line.');
});

test('a line ending in ! or ? keeps its mark', () => {
  assert.equal(descriptionFromBio('Builds tools!\nWhy not?'), 'Builds tools! Why not?');
});

test('a one-line bio becomes one sentence', () => {
  assert.equal(descriptionFromBio('Builds tools'), 'Builds tools.');
});
