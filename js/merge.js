export function mergeImportedClients(existingClients, importedClients) {
  const existingByCard = new Map(existingClients.map((c) => [c.cardNumber, c]));
  const importedCards = new Set(importedClients.map((c) => c.cardNumber));

  const stats = { nouveaux: 0, misAJour: 0, reabonnes: 0 };
  const merged = [];

  for (const imported of importedClients) {
    const existing = existingByCard.get(imported.cardNumber);

    if (!existing) {
      stats.nouveaux += 1;
      merged.push({ ...imported });
      continue;
    }

    const reabonnement = imported.echeance > existing.echeance;
    stats.misAJour += 1;
    if (reabonnement) stats.reabonnes += 1;

    merged.push({
      ...imported,
      paliersEnvoyes: reabonnement ? [] : existing.paliersEnvoyes,
      exclusRelancePourEcheance: reabonnement ? null : existing.exclusRelancePourEcheance,
      historique: reabonnement
        ? [...existing.historique, { date: imported.dateDernierReabo || imported.echeance, type: 'reabonnement', detail: 'Réabonnement détecté à l\'import' }]
        : existing.historique,
      echeanceId: reabonnement ? imported.echeance : existing.echeanceId,
      dateCreation: existing.dateCreation ?? imported.dateCreation,
    });
  }

  for (const existing of existingClients) {
    if (!importedCards.has(existing.cardNumber)) {
      merged.push(existing);
    }
  }

  return { clients: merged, stats };
}
