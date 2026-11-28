import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mergeImportedClients } from '../js/merge.js';

test('un client absent de l\'existant est ajouté et compté "nouveaux"', () => {
  const imported = [{ cardNumber: '1', nom: 'A', echeance: '2026-11-30', echeanceId: '2026-11-30', paliersEnvoyes: [], historique: [], exclusRelancePourEcheance: null }];
  const { clients, stats } = mergeImportedClients([], imported);
  assert.equal(clients.length, 1);
  assert.equal(clients[0].cardNumber, '1');
  assert.equal(stats.nouveaux, 1);
  assert.equal(stats.misAJour, 0);
  assert.equal(stats.reabonnes, 0);
});

test('un client déjà existant avec la même échéance est mis à jour sans perdre son historique de relance', () => {
  const existing = [{ cardNumber: '1', nom: 'A', echeance: '2026-11-30', echeanceId: '2026-11-30', paliersEnvoyes: ['J-3'], historique: [{ type: 'relance' }], exclusRelancePourEcheance: null }];
  const imported = [{ cardNumber: '1', nom: 'A MODIFIE', echeance: '2026-11-30', echeanceId: '2026-11-30', paliersEnvoyes: [], historique: [], exclusRelancePourEcheance: null }];
  const { clients, stats } = mergeImportedClients(existing, imported);
  assert.equal(clients[0].nom, 'A MODIFIE');
  assert.deepEqual(clients[0].paliersEnvoyes, ['J-3']); // pas réinitialisé
  assert.equal(stats.misAJour, 1);
  assert.equal(stats.reabonnes, 0);
});

test('une échéance plus récente déclenche un réabonnement et réinitialise la séquence', () => {
  const existing = [{ cardNumber: '1', echeance: '2026-10-31', echeanceId: '2026-10-31', paliersEnvoyes: ['J-3', 'J-1', 'J0', 'J+3'], historique: [], exclusRelancePourEcheance: '2026-10-31' }];
  const imported = [{ cardNumber: '1', echeance: '2026-11-30', echeanceId: '2026-11-30', paliersEnvoyes: [], historique: [], exclusRelancePourEcheance: null }];
  const { clients, stats } = mergeImportedClients(existing, imported);
  assert.equal(stats.reabonnes, 1);
  assert.equal(stats.misAJour, 1);
  assert.deepEqual(clients[0].paliersEnvoyes, []);
  assert.equal(clients[0].exclusRelancePourEcheance, null);
  assert.equal(clients[0].echeanceId, '2026-11-30');
  assert.ok(clients[0].historique.some((h) => h.type === 'reabonnement'));
});

test('ré-importer exactement les mêmes données ne change rien et ne compte aucun réabonnement', () => {
  const c = { cardNumber: '1', nom: 'A', echeance: '2026-11-30', echeanceId: '2026-11-30', paliersEnvoyes: ['J-3'], historique: [], exclusRelancePourEcheance: null };
  const { stats } = mergeImportedClients([c], [{ ...c }]);
  assert.equal(stats.nouveaux, 0);
  assert.equal(stats.reabonnes, 0);
});

test('un client absent du nouvel import reste inchangé et n\'est compté nulle part', () => {
  const existing = [
    { cardNumber: '1', nom: 'A', echeance: '2026-11-30', echeanceId: '2026-11-30', paliersEnvoyes: [], historique: [], exclusRelancePourEcheance: null },
    { cardNumber: '2', nom: 'B', echeance: '2026-11-15', echeanceId: '2026-11-15', paliersEnvoyes: [], historique: [], exclusRelancePourEcheance: null },
  ];
  const imported = [{ cardNumber: '1', nom: 'A', echeance: '2026-11-30', echeanceId: '2026-11-30', paliersEnvoyes: [], historique: [], exclusRelancePourEcheance: null }];
  const { clients, stats } = mergeImportedClients(existing, imported);
  assert.equal(clients.length, 2);
  const clientB = clients.find((c) => c.cardNumber === '2');
  assert.deepEqual(clientB, existing[1]);
  assert.equal(stats.nouveaux, 0);
  assert.equal(stats.misAJour, 1);
  assert.equal(stats.reabonnes, 0);
});
