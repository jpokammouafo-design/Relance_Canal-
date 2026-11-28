import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PALIERS, palierDu, computeTodayList, markSent, recordOutcome } from '../js/relance.js';

test('PALIERS expose les 4 paliers avec leurs seuils', () => {
  assert.deepEqual(PALIERS, [
    { id: 'J-3', seuil: 3 },
    { id: 'J-1', seuil: 1 },
    { id: 'J0', seuil: 0 },
    { id: 'J+3', seuil: -3 },
  ]);
});

test('palierDu propose J-3 exactement 3 jours avant l\'échéance', () => {
  const c = { echeance: '2026-12-01', paliersEnvoyes: [], exclusRelancePourEcheance: null, echeanceId: '2026-12-01' };
  assert.equal(palierDu(c, '2026-11-28'), 'J-3');
});

test('palierDu ne propose pas deux fois le même palier', () => {
  const c = { echeance: '2026-12-01', paliersEnvoyes: ['J-3'], exclusRelancePourEcheance: null, echeanceId: '2026-12-01' };
  assert.equal(palierDu(c, '2026-11-28'), null);
});

test('palierDu propose le palier le plus avancé non envoyé en cas de rattrapage (app non ouverte plusieurs jours)', () => {
  // échéance passée depuis 5 jours, aucun palier envoyé -> doit proposer J+3 une seule fois, pas les 4
  const c = { echeance: '2026-11-20', paliersEnvoyes: [], exclusRelancePourEcheance: null, echeanceId: '2026-11-20' };
  assert.equal(palierDu(c, '2026-11-25'), 'J+3');
});

test('palierDu ne revient pas à un palier plus ancien une fois un palier plus avancé envoyé le même jour', () => {
  // J0 envoyé alors que J-3 et J-1 n'avaient jamais été envoyés (ex: app ouverte pour la
  // première fois le jour J0) -> ne doit JAMAIS proposer J-3 ou J-1 après coup le même jour.
  const c = { echeance: '2026-11-28', paliersEnvoyes: ['J0'], exclusRelancePourEcheance: null, echeanceId: '2026-11-28' };
  assert.equal(palierDu(c, '2026-11-28'), null);
});

test('palierDu retourne null pour un client exclu sur l\'échéance en cours', () => {
  const c = { echeance: '2026-12-01', paliersEnvoyes: [], exclusRelancePourEcheance: '2026-12-01', echeanceId: '2026-12-01' };
  assert.equal(palierDu(c, '2026-12-01'), null);
});

test('computeTodayList trie par échéance la plus proche en premier', () => {
  const clients = [
    { cardNumber: '1', echeance: '2026-12-04', paliersEnvoyes: [], exclusRelancePourEcheance: null, echeanceId: '2026-12-04' }, // J-3 (joursRestants=3 le 2026-12-01)
    { cardNumber: '2', echeance: '2026-12-01', paliersEnvoyes: [], exclusRelancePourEcheance: null, echeanceId: '2026-12-01' }, // J0 le 2026-12-01
    { cardNumber: '3', echeance: '2027-01-01', paliersEnvoyes: [], exclusRelancePourEcheance: null, echeanceId: '2027-01-01' }, // pas de palier dû
  ];
  const list = computeTodayList(clients, '2026-12-01');
  assert.equal(list.length, 2);
  assert.equal(list[0].client.cardNumber, '2');
  assert.equal(list[0].palier, 'J0');
  assert.equal(list[1].client.cardNumber, '1');
  assert.equal(list[1].palier, 'J-3');
});

test('markSent ajoute le palier sans dupliquer et sans muter l\'original', () => {
  const c = { paliersEnvoyes: ['J-3'], historique: [] };
  const updated = markSent(c, 'J-1', '2026-11-28');
  assert.deepEqual(updated.paliersEnvoyes, ['J-3', 'J-1']);
  assert.deepEqual(c.paliersEnvoyes, ['J-3']); // original inchangé
  assert.ok(updated.historique.some((h) => h.type === 'relance'));
});

test('recordOutcome "injoignable" exclut le client pour l\'échéance en cours', () => {
  const c = { echeanceId: '2026-12-01', historique: [] };
  const updated = recordOutcome(c, 'injoignable', '2026-11-28');
  assert.equal(updated.exclusRelancePourEcheance, '2026-12-01');
  assert.ok(updated.historique.some((h) => h.type === 'resultat'));
});

test('recordOutcome "promet" n\'exclut pas le client', () => {
  const c = { echeanceId: '2026-12-01', historique: [] };
  const updated = recordOutcome(c, 'promet', '2026-11-28');
  assert.equal(updated.exclusRelancePourEcheance, undefined);
});
