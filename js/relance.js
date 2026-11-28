import { daysBetween } from './dateUtils.js';

export const PALIERS = [
  { id: 'J-3', seuil: 3 },
  { id: 'J-1', seuil: 1 },
  { id: 'J0', seuil: 0 },
  { id: 'J+3', seuil: -3 },
];

export function palierDu(client, todayISO) {
  if (client.exclusRelancePourEcheance === client.echeanceId) return null;

  const joursRestants = daysBetween(todayISO, client.echeance);

  // Un palier déjà envoyé « supersède » tout palier antérieur (seuil plus
  // grand) qui n'aurait jamais été envoyé : sans cette règle, après avoir
  // sauté directement à J0 (ex. première ouverture de l'appli ce jour-là),
  // J-3/J-1 seraient proposés après coup alors qu'ils n'ont plus de sens.
  const sentSeuils = client.paliersEnvoyes
    .map((id) => PALIERS.find((p) => p.id === id)?.seuil)
    .filter((s) => s !== undefined);
  const minSentSeuil = sentSeuils.length ? Math.min(...sentSeuils) : Infinity;

  const candidats = PALIERS.filter(
    (p) => p.seuil >= joursRestants && p.seuil < minSentSeuil
  );
  if (candidats.length === 0) return null;

  candidats.sort((a, b) => a.seuil - b.seuil);
  return candidats[0].id;
}

export function computeTodayList(clients, todayISO) {
  const list = [];
  for (const client of clients) {
    const palier = palierDu(client, todayISO);
    if (palier) list.push({ client, palier });
  }
  list.sort((a, b) => (a.client.echeance < b.client.echeance ? -1 : a.client.echeance > b.client.echeance ? 1 : 0));
  return list;
}

export function markSent(client, palier, dateISO) {
  return {
    ...client,
    paliersEnvoyes: [...client.paliersEnvoyes, palier],
    historique: [...client.historique, { date: dateISO, type: 'relance', detail: `Palier ${palier}` }],
  };
}

export function recordOutcome(client, outcome, dateISO) {
  const updated = {
    ...client,
    historique: [...client.historique, { date: dateISO, type: 'resultat', detail: outcome }],
  };
  if (outcome === 'injoignable' || outcome === 'parti') {
    updated.exclusRelancePourEcheance = client.echeanceId;
  }
  return updated;
}
