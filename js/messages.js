import { formatDateFR } from './dateUtils.js';
import { normalizeCameroonPhone } from './phone.js';

function formatMontant(montant) {
  return `${montant.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} XAF`;
}

export function buildMessage(template, client) {
  return template
    .replaceAll('{Prénom}', client.nom)
    .replaceAll('{Bouquet}', client.bouquet)
    .replaceAll('{DateEcheance}', formatDateFR(client.echeance))
    .replaceAll('{Montant}', formatMontant(client.montant));
}

export function resolveWhatsAppPhone(client) {
  const phone1 = normalizeCameroonPhone(client.tel1);
  if (phone1) return { phone: phone1, needsCheck: false };

  const phone2 = normalizeCameroonPhone(client.tel2);
  if (phone2) return { phone: phone2, needsCheck: false };

  return { phone: null, needsCheck: true };
}

export function buildWhatsAppLink(phone, message) {
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}
