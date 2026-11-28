function toISODate(ddmmyyyy) {
  const [d, m, y] = ddmmyyyy.split('-');
  return `${y}-${m}-${d}`;
}

function extractLabel(text, label) {
  const re = new RegExp(label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*\\n?\\s*([^\\n]*)');
  const m = text.match(re);
  return m ? m[1].trim() : '';
}

export function parseTicketBlock(text) {
  const idMatch = text.match(/N°(\S+)/);
  const ticketId = idMatch ? idMatch[1] : null;

  const fermetureMatch = text.match(/Fermé le (\d{2}-\d{2}-\d{4})/);
  const dateFermetureISO = fermetureMatch ? toISODate(fermetureMatch[1]) : null;

  const etatMatch = text.match(/Etat\s*:\s*\n?\s*([^\n]+)/);
  const etat = etatMatch ? etatMatch[1].trim() : null;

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
