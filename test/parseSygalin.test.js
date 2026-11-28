import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseTicketBlock, parseInfosClientBlock, parseFormuleBlock, extractTicketRows, buildClientsFromRows } from '../js/parseSygalin.js';

// Dans le vrai fichier Sygalin, un bloc est une seule ligne : les champs
// sont séparés par de longues suites d'espaces, jamais par des retours à
// la ligne — vérifié en Tâche 11 en rejouant le pipeline sur le vrai
// fichier fourni (voir le ledger). GAP reproduit cette suite d'espaces.
const GAP = ' '.repeat(50);

// Données fictives, structurellement identiques aux blocs réels de l'export
// Sygalin (mêmes libellés, même mise en forme) — voir la note de la Tâche 1
// dans le ledger : aucune vraie donnée d'abonné n'est committée dans le code.
const TICKET_REABO_TRAITE = [
  'N°000000000000',
  'ouvert le 31-10-2026 19:25:44 (UTC +1)',
  'Fermé le 31-10-2026 19:28:56 (UTC +1)',
  'Etat :',
  'TRAITÉ',
].join(GAP);

const INFOS_CLIENT = [
  'Nom : CLIENT TEST .',
  'N° Carte : 00000000000000',
  'Tél. 1 : 600000000',
  'Tél. 2 : 600000000',
  'Montant : 7,000 XAF',
  'Durée : 1 mois',
].join(GAP);

const FORMULE_REABO = ['De : ACCESS', 'Option : PRMMT', 'Durée : 1 MOIS'].join(GAP);

test('parseTicketBlock lit état TRAITÉ et la date de fermeture', () => {
  const r = parseTicketBlock(TICKET_REABO_TRAITE);
  assert.equal(r.etat, 'TRAITÉ');
  assert.equal(r.dateFermetureISO, '2026-10-31');
});

test('parseTicketBlock renvoie null si aucune date de fermeture (ticket encore ouvert)', () => {
  const ouvert = ['N°1', 'ouvert le 01-11-2026 10:00:00 (UTC +1)', 'Etat :', 'EN COURS'].join(GAP);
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

const TICKET_REABO_PLUS_ANCIEN = [
  'N°000000000001',
  'ouvert le 01-10-2026 09:00:00 (UTC +1)',
  'Fermé le 01-10-2026 09:05:00 (UTC +1)',
  'Etat :',
  'TRAITÉ',
].join(GAP);

const TICKET_UPGRADE_PLUS_RECENT = [
  'N°000000000002',
  'ouvert le 15-11-2026 10:00:00 (UTC +1)',
  'Fermé le 15-11-2026 10:05:00 (UTC +1)',
  'Etat :',
  'TRAITÉ',
].join(GAP);

const FORMULE_UPGRADE = ['De : ACCESS A :ACCESS', 'Option : ENGLISH PLUS DD + 5000 A :'].join(GAP);

const TICKET_REJETE_PLUS_RECENT = [
  'N°000000000003',
  'ouvert le 20-11-2026 10:00:00 (UTC +1)',
  'Fermé le 20-11-2026 10:05:00 (UTC +1)',
  'Etat :',
  'REJETÉ',
].join(GAP);

const TICKET_OUVERT = ['N°000000000004', 'ouvert le 25-11-2026 10:00:00 (UTC +1)', 'Etat :', 'EN COURS'].join(GAP);

function infosClientPourCarte(cardNumber) {
  return INFOS_CLIENT.replace('00000000000000', cardNumber);
}

test('extractTicketRows ignore la ligne de titre et les lignes sans N°', () => {
  const sheetRows = [
    ['Requêtes de réabonnements...'],
    ['N°', 'Ticket', 'Type', 'Initiateur', 'Infos Client', 'Formule', 'Statut', 'Factures'],
    [1, TICKET_REABO_TRAITE, 'REABONNEMENT', 'Initiateur', INFOS_CLIENT, FORMULE_REABO, 'Statut', 'Factures'],
    [], // ligne vide éventuelle
  ];
  const rows = extractTicketRows(sheetRows);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].type, 'REABONNEMENT');
  assert.equal(rows[0].ticketText, TICKET_REABO_TRAITE);
  assert.equal(rows[0].infosClientText, INFOS_CLIENT);
  assert.equal(rows[0].formuleText, FORMULE_REABO);
});

test('buildClientsFromRows ignore les tickets UPGRADE et REJETÉ pour le calcul d\'échéance', () => {
  const rows = [
    { type: 'REABONNEMENT', ticketText: TICKET_REABO_TRAITE, infosClientText: INFOS_CLIENT, formuleText: FORMULE_REABO },
    { type: 'UPGRADE', ticketText: TICKET_UPGRADE_PLUS_RECENT, infosClientText: INFOS_CLIENT, formuleText: FORMULE_UPGRADE },
    { type: 'REABONNEMENT', ticketText: TICKET_REJETE_PLUS_RECENT, infosClientText: INFOS_CLIENT, formuleText: FORMULE_REABO },
  ];
  const clients = buildClientsFromRows(rows, '2026-11-28');
  assert.equal(clients.length, 1);
  assert.equal(clients[0].echeance, '2026-11-30'); // date de fermeture REABO (31-10-2026) + 1 mois
  assert.equal(clients[0].bouquet, 'ACCESS');
});

test('buildClientsFromRows prend le ticket REABONNEMENT/TRAITÉ le plus récent parmi plusieurs', () => {
  const rows = [
    { type: 'REABONNEMENT', ticketText: TICKET_REABO_PLUS_ANCIEN, infosClientText: INFOS_CLIENT, formuleText: FORMULE_REABO },
    { type: 'REABONNEMENT', ticketText: TICKET_REABO_TRAITE, infosClientText: INFOS_CLIENT, formuleText: FORMULE_REABO },
  ];
  const clients = buildClientsFromRows(rows, '2026-11-28');
  assert.equal(clients.length, 1);
  assert.equal(clients[0].dateDernierReabo, '2026-10-31'); // le plus récent des deux, pas le plus ancien (01-10-2026)
  assert.equal(clients[0].echeance, '2026-11-30');
});

test('buildClientsFromRows ignore un ticket sans date de fermeture (encore ouvert)', () => {
  const rows = [
    { type: 'REABONNEMENT', ticketText: TICKET_REABO_TRAITE, infosClientText: INFOS_CLIENT, formuleText: FORMULE_REABO },
    { type: 'REABONNEMENT', ticketText: TICKET_OUVERT, infosClientText: INFOS_CLIENT, formuleText: FORMULE_REABO },
  ];
  const clients = buildClientsFromRows(rows, '2026-11-28');
  assert.equal(clients.length, 1);
  assert.equal(clients[0].dateDernierReabo, '2026-10-31'); // le ticket ouvert n'est jamais pris comme "plus récent"
});

test('buildClientsFromRows regroupe par n° de carte, pas par nom', () => {
  const rows = [
    { type: 'REABONNEMENT', ticketText: TICKET_REABO_TRAITE, infosClientText: infosClientPourCarte('11111111111111'), formuleText: FORMULE_REABO },
    { type: 'REABONNEMENT', ticketText: TICKET_REABO_TRAITE, infosClientText: infosClientPourCarte('22222222222222'), formuleText: FORMULE_REABO },
  ];
  const clients = buildClientsFromRows(rows, '2026-11-28');
  assert.equal(clients.length, 2);
  const cardNumbers = clients.map((c) => c.cardNumber).sort();
  assert.deepEqual(cardNumbers, ['11111111111111', '22222222222222']);
});
