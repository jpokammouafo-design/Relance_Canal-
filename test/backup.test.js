import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildBackupRows, parseBackupRows } from '../js/backup.js';
import { getDefaultSettings } from '../js/store.js';

// Fixture complète (tous les champs du modèle Client) — voir le ledger,
// Tâche 10 : la fixture du brief n'en couvrait qu'une partie, ce qui ne
// permet pas de vérifier un aller-retour fidèle sur le modèle réel.
function fullClient(overrides = {}) {
  return {
    cardNumber: '1',
    nom: 'A',
    tel1: '600000001',
    tel2: '',
    phoneWhatsApp: '237600000001',
    phoneNeedsCheck: false,
    bouquet: 'ACCESS',
    option: 'PRMMT',
    montant: 7000,
    duree: '1 mois',
    dateDernierReabo: '2026-10-31',
    echeance: '2026-11-30',
    echeanceId: '2026-11-30',
    paliersEnvoyes: ['J-3'],
    exclusRelancePourEcheance: null,
    historique: [{ date: '2026-10-31', type: 'reabonnement', detail: 'Ticket 1' }],
    dateCreation: '2026-11-01',
    ...overrides,
  };
}

test('buildBackupRows puis parseBackupRows restitue les mêmes clients et réglages', () => {
  const clients = [fullClient()];
  const settings = getDefaultSettings();
  const { clientsSheet, settingsSheet } = buildBackupRows(clients, settings);
  const restored = parseBackupRows(clientsSheet, settingsSheet);
  assert.deepEqual(restored.clients, clients);
  assert.deepEqual(restored.settings, settings);
});

test('buildBackupRows puis parseBackupRows restitue un champ nullable (exclusRelancePourEcheance) après exclusion', () => {
  const clients = [fullClient({ exclusRelancePourEcheance: '2026-11-30', phoneWhatsApp: null, phoneNeedsCheck: true })];
  const settings = getDefaultSettings();
  settings.lastBackupDate = '2026-11-28';
  const { clientsSheet, settingsSheet } = buildBackupRows(clients, settings);
  const restored = parseBackupRows(clientsSheet, settingsSheet);
  assert.deepEqual(restored.clients, clients);
  assert.equal(restored.settings.lastBackupDate, '2026-11-28');
});

test('buildBackupRows produit une feuille Clients avec une ligne d\'en-tête et une ligne par client', () => {
  const clients = [fullClient(), fullClient({ cardNumber: '2' })];
  const { clientsSheet } = buildBackupRows(clients, getDefaultSettings());
  assert.equal(clientsSheet.length, 3); // en-tête + 2 clients
});
