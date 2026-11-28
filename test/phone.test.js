import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCameroonPhone } from '../js/phone.js';

test('normalise un numéro commençant par 0', () => {
  assert.equal(normalizeCameroonPhone('0691017624'), '237691017624');
});

test('normalise un numéro de 9 chiffres sans préfixe', () => {
  assert.equal(normalizeCameroonPhone('691017624'), '237691017624');
});

test('retourne null pour un numéro trop court (vu réellement dans l\'export Sygalin, ex "60")', () => {
  assert.equal(normalizeCameroonPhone('60'), null);
});

test('retourne null pour une valeur vide ou absente', () => {
  assert.equal(normalizeCameroonPhone(''), null);
  assert.equal(normalizeCameroonPhone(undefined), null);
});
