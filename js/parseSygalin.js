import { addMonths } from './dateUtils.js';
import { normalizeCameroonPhone } from './phone.js';

function toISODate(ddmmyyyy) {
  const [d, m, y] = ddmmyyyy.split('-');
  return `${y}-${m}-${d}`;
}

// Dans le fichier réel exporté par Sygalin, les champs d'un même bloc ne
// sont pas séparés par des retours à la ligne mais par de longues suites
// d'espaces (le bloc est une seule ligne) ; une valeur ne contient elle-même
// jamais 3 espaces consécutifs ou plus, donc une suite de 3+ espaces (ou la
// fin du texte) marque la fin d'une valeur, qu'elle qu'en soit le séparateur
// avec son libellé (parfois 1 espace, parfois une suite d'espaces).
function extractLabel(text, label) {
  const escaped = label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(escaped + '\\s*([\\s\\S]*?)(?:\\s{3,}|$)');
  const m = text.match(re);
  return m ? m[1].replace(/\s{2,}/g, ' ').trim() : '';
}

export function parseTicketBlock(text) {
  const idMatch = text.match(/N°(\S+)/);
  const ticketId = idMatch ? idMatch[1] : null;

  const fermetureMatch = text.match(/Fermé le (\d{2}-\d{2}-\d{4})/);
  const dateFermetureISO = fermetureMatch ? toISODate(fermetureMatch[1]) : null;

  const etat = extractLabel(text, 'Etat :') || null;

  return { ticketId, dateFermetureISO, etat };
}

export function parseInfosClientBlock(text) {
  const nom = extractLabel(text, 'Nom :');
  const cardNumber = extractLabel(text, 'N° Carte :');
  const tel1 = extractLabel(text, 'Tél. 1 :');
  const tel2 = extractLabel(text, 'Tél. 2 :');
  const montantRaw = extractLabel(text, 'Montant :');
  const montant = Number(montantRaw.replace(/[^\d]/g, ''));
  const duree = extractLabel(text, 'Durée :');

  return { nom, cardNumber, tel1, tel2, montant, duree };
}

export function parseFormuleBlock(text) {
  const bouquet = extractLabel(text, 'De :');
  const option = extractLabel(text, 'Option :');
  const duree = extractLabel(text, 'Durée :');

  return { bouquet, option, duree };
}

export function extractTicketRows(sheetRows) {
  const rows = [];
  for (const row of sheetRows) {
    const [numero, ticketText, type, , infosClientText, formuleText] = row;
    if (typeof numero !== 'number') continue; // ignore titre, en-tête, lignes vides
    rows.push({ type, ticketText, infosClientText, formuleText });
  }
  return rows;
}

function moisDepuisDuree(duree) {
  const m = String(duree).match(/(\d+)\s*mois/i);
  return m ? Number(m[1]) : 1;
}

export function buildClientsFromRows(rows, today) {
  const byCard = new Map();

  for (const row of rows) {
    if (row.type !== 'REABONNEMENT') continue;
    const ticket = parseTicketBlock(row.ticketText);
    if (ticket.etat !== 'TRAITÉ') continue;
    if (!ticket.dateFermetureISO) continue;

    const infos = parseInfosClientBlock(row.infosClientText);
    const formule = parseFormuleBlock(row.formuleText);

    const existing = byCard.get(infos.cardNumber);
    if (existing && existing.ticket.dateFermetureISO >= ticket.dateFermetureISO) continue;

    byCard.set(infos.cardNumber, { ticket, infos, formule });
  }

  const clients = [];
  for (const [cardNumber, { ticket, infos, formule }] of byCard) {
    const echeance = addMonths(ticket.dateFermetureISO, moisDepuisDuree(formule.duree || infos.duree));
    const phoneWhatsApp = normalizeCameroonPhone(infos.tel1);

    clients.push({
      cardNumber,
      nom: infos.nom,
      tel1: infos.tel1,
      tel2: infos.tel2,
      phoneWhatsApp,
      phoneNeedsCheck: phoneWhatsApp === null,
      bouquet: formule.bouquet,
      option: formule.option,
      montant: infos.montant,
      duree: formule.duree || infos.duree,
      dateDernierReabo: ticket.dateFermetureISO,
      echeance,
      echeanceId: echeance,
      paliersEnvoyes: [],
      exclusRelancePourEcheance: null,
      historique: [{ date: ticket.dateFermetureISO, type: 'reabonnement', detail: `Ticket ${ticket.ticketId}` }],
      dateCreation: today,
    });
  }

  return clients;
}
