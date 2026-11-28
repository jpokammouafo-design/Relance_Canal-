import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTicketBlock, parseInfosClientBlock, parseFormuleBlock } from '../js/parseSygalin.js';

// Données fictives, structurellement identiques aux blocs réels de l'export
// Sygalin (mêmes libellés, même mise en forme) — voir la note de la Tâche 1
// dans le ledger : aucune vraie donnée d'abonné n'est committée dans le code.
const TICKET_REABO_TRAITE = `N°000000000000
ouvert le 31-10-2026 19:25:44 (UTC +1)
Fermé le 31-10-2026 19:28:56 (UTC +1)
Etat :
TRAITÉ`;

const INFOS_CLIENT = `Nom : CLIENT TEST .
N° Carte : 00000000000000
Tél. 1 : 600000000
Tél. 2 : 600000000
Montant : 7,000 XAF
Durée : 1 mois`;

const FORMULE_REABO = `De : ACCESS
Option : PRMMT
Durée : 1 MOIS`;

test('parseTicketBlock lit état TRAITÉ et la date de fermeture', () => {
  const r = parseTicketBlock(TICKET_REABO_TRAITE);
  assert.equal(r.etat, 'TRAITÉ');
  assert.equal(r.dateFermetureISO, '2026-10-31');
});

test('parseTicketBlock renvoie null si aucune date de fermeture (ticket encore ouvert)', () => {
  const ouvert = `N°1\nouvert le 01-11-2026 10:00:00 (UTC +1)\nEtat :\nEN COURS`;
  assert.equal(parseTicketBlock(ouvert).dateFermetureISO, null);
});

test('parseInfosClientBlock extrait le numéro de carte, les téléphones, et convertit le montant en nombre', () => {
  const r = parseInfosClientBlock(INFOS_CLIENT);
  assert.equal(r.cardNumber, '00000000000000');
  assert.equal(r.tel1, '600000000');
  assert.equal(r.montant, 7000); // "7,000 XAF" -> 7000, pas 7 ni NaN
  assert.equal(r.duree, '1 mois');
});

test('parseFormuleBlock lit le bouquet pour un REABONNEMENT (champ "De :")', () => {
  const r = parseFormuleBlock(FORMULE_REABO);
  assert.equal(r.bouquet, 'ACCESS');
  assert.equal(r.option, 'PRMMT');
});
