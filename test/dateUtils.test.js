import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMonths, daysBetween, formatDateFR, todayISO } from '../js/dateUtils.js';

test('addMonths ajoute un mois en conservant le jour', () => {
  assert.equal(addMonths('2026-10-31', 1), '2026-11-30'); // jour inexistant -> dernier jour du mois
});

test('daysBetween calcule un nombre de jours positif et négatif', () => {
  assert.equal(daysBetween('2026-11-01', '2026-11-04'), 3);
  assert.equal(daysBetween('2026-11-04', '2026-11-01'), -3);
});

test('formatDateFR convertit au format jour/mois/année', () => {
  assert.equal(formatDateFR('2026-11-28'), '28/11/2026');
});

test('todayISO retourne une date au format ISO', () => {
  assert.match(todayISO(), /^\d{4}-\d{2}-\d{2}$/);
});
