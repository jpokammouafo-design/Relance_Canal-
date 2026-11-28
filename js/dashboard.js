import { computeTodayList } from './relance.js';
import { daysBetween } from './dateUtils.js';

function sameMonth(dateISO, todayISO) {
  return dateISO.slice(0, 7) === todayISO.slice(0, 7);
}

export function computeStats(clients, todayISO) {
  const relancesDuJour = computeTodayList(clients, todayISO).length;

  let reabonnementsDuMois = 0;
  for (const client of clients) {
    for (const entry of client.historique) {
      if (entry.type === 'reabonnement' && sameMonth(entry.date, todayISO)) {
        reabonnementsDuMois += 1;
      }
    }
  }

  let clientsPerdus = 0;
  for (const client of clients) {
    const partiCeMois = client.historique.some(
      (e) => e.type === 'resultat' && e.detail === 'parti' && sameMonth(e.date, todayISO)
    );
    if (partiCeMois) {
      clientsPerdus += 1;
      continue;
    }

    const sansReponse30Jours = daysBetween(client.echeance, todayISO) > 30;
    const reabonneDepuisEcheance = client.historique.some(
      (e) => e.type === 'reabonnement' && e.date > client.echeance
    );
    if (sansReponse30Jours && !reabonneDepuisEcheance) {
      clientsPerdus += 1;
    }
  }

  return { relancesDuJour, reabonnementsDuMois, clientsPerdus };
}
