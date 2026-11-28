import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeStats } from '../js/dashboard.js';

test('relancesDuJour reflète la liste du jour', () => {
  const clients = [
    { cardNumber: '1', echeance: '2026-11-28', paliersEnvoyes: [], exclusRelancePourEcheance: null, echeanceId: '2026-11-28', historique: [] }, // J0 dû aujourd'hui
    { cardNumber: '2', echeance: '2027-01-01', paliersEnvoyes: [], exclusRelancePourEcheance: null, echeanceId: '2027-01-01', historique: [] }, // rien dû
  ];
  assert.equal(computeStats(clients, '2026-11-28').relancesDuJour, 1);
});

test('reabonnementsDuMois compte les événements de réabonnement du mois en cours uniquement', () => {
  // échéance au 2026-12-31 (sans effet sur ce test, juste pour fournir une forme Client valide)
  const clients = [
    { echeance: '2026-12-31', historique: [{ date: '2026-11-15', type: 'reabonnement' }] }, // ce mois
    { echeance: '2026-12-31', historique: [{ date: '2026-10-15', type: 'reabonnement' }] }, // mois précédent, pas compté
  ];
  assert.equal(computeStats(clients, '2026-11-28').reabonnementsDuMois, 1);
});

test('clientsPerdus compte un client marqué "parti" ce mois', () => {
  const clients = [{ echeance: '2026-11-01', historique: [{ date: '2026-11-10', type: 'resultat', detail: 'parti' }] }];
  assert.equal(computeStats(clients, '2026-11-28').clientsPerdus, 1);
});

test('clientsPerdus compte un client sans réponse 30+ jours après son échéance, même sans marquage explicite', () => {
  const clients = [{ echeance: '2026-10-20', historique: [] }]; // > 30 jours avant le 2026-11-28
  assert.equal(computeStats(clients, '2026-11-28').clientsPerdus, 1);
});

test('clientsPerdus ne compte pas un client réabonné après son échéance', () => {
  const clients = [{ echeance: '2026-09-01', historique: [{ date: '2026-09-05', type: 'reabonnement' }] }];
  assert.equal(computeStats(clients, '2026-11-28').clientsPerdus, 0);
});
