const CLIENTS_KEY = 'relance-cp:clients';
const SETTINGS_KEY = 'relance-cp:settings';

export function getDefaultSettings() {
  return {
    messageTemplates: {
      'J-3': "Bonjour {Prénom}, j'espère que vous allez bien. Petit rappel amical : votre abonnement {Bouquet} ({Montant}) arrive à échéance le {DateEcheance}. Vous pouvez renouveler en boutique, par Orange Money ou MTN MoMo dès que vous le souhaitez. Belle journée à vous !",
      'J-1': "Bonjour {Prénom}, votre abonnement {Bouquet} ({Montant}) expire demain, le {DateEcheance}. Pour éviter toute coupure, vous pouvez renouveler dès aujourd'hui en boutique, Orange Money ou MTN MoMo. Je reste à votre disposition si besoin.",
      'J0': "Bonjour {Prénom}, votre abonnement {Bouquet} ({Montant}) arrive à échéance aujourd'hui ({DateEcheance}). N'hésitez pas à renouveler dès que possible — en boutique, Orange Money ou MTN MoMo — pour garder l'accès à vos programmes sans interruption.",
      'J+3': "Bonjour {Prénom}, j'ai remarqué que votre abonnement {Bouquet} ({Montant}, échu le {DateEcheance}) n'a pas encore été renouvelé. Si vous le souhaitez, je reste disponible pour vous accompagner — en boutique, Orange Money ou MTN MoMo. Au plaisir de vous revoir parmi nos abonnés actifs !",
    },
    lastBackupDate: null,
  };
}

function resolveStorage(storage) {
  return storage || globalThis.localStorage;
}

export function getClients(storage) {
  const raw = resolveStorage(storage).getItem(CLIENTS_KEY);
  return raw ? JSON.parse(raw) : [];
}

export function saveClients(clients, storage) {
  resolveStorage(storage).setItem(CLIENTS_KEY, JSON.stringify(clients));
}

export function getSettings(storage) {
  const raw = resolveStorage(storage).getItem(SETTINGS_KEY);
  return raw ? JSON.parse(raw) : getDefaultSettings();
}

export function saveSettings(settings, storage) {
  resolveStorage(storage).setItem(SETTINGS_KEY, JSON.stringify(settings));
}
