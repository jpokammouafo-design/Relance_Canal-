import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getDefaultSettings, getClients, saveClients, getSettings, saveSettings } from '../js/store.js';

class FakeStorage {
  constructor() { this.map = new Map(); }
  getItem(k) { return this.map.has(k) ? this.map.get(k) : null; }
  setItem(k, v) { this.map.set(k, v); }
}

test('getClients retourne un tableau vide si rien n\'est stocké', () => {
  assert.deepEqual(getClients(new FakeStorage()), []);
});

test('saveClients puis getClients restitue les mêmes données', () => {
  const s = new FakeStorage();
  const clients = [{ cardNumber: '123', nom: 'TEST' }];
  saveClients(clients, s);
  assert.deepEqual(getClients(s), clients);
});

test('getSettings retourne les réglages par défaut si rien n\'est stocké', () => {
  const s = new FakeStorage();
  const settings = getSettings(s);
  assert.ok(settings.messageTemplates['J-3']);
  assert.equal(settings.lastBackupDate, null);
});

test('saveSettings puis getSettings restitue les mêmes données', () => {
  const s = new FakeStorage();
  const settings = getDefaultSettings();
  settings.lastBackupDate = '2026-11-28';
  saveSettings(settings, s);
  assert.equal(getSettings(s).lastBackupDate, '2026-11-28');
});
