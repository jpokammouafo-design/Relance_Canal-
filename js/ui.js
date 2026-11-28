import { getClients, saveClients, getSettings, saveSettings } from './store.js';
import { computeStats } from './dashboard.js';
import { computeTodayList, markSent, recordOutcome } from './relance.js';
import { buildMessage, resolveWhatsAppPhone, buildWhatsAppLink } from './messages.js';
import { exportBackupFile, importBackupFile } from './backup.js';
import { importSygalinFile } from './sygalinImport.js';
import { todayISO, formatDateFR, daysBetween } from './dateUtils.js';

const SYGALIN_URL = 'https://www.sygalin-tvsat.com/';

function el(html) {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
}

export function renderAccueil(container) {
  const clients = getClients();
  const settings = getSettings();
  const today = todayISO();
  const stats = computeStats(clients, today);

  const needsBackup =
    !settings.lastBackupDate || daysBetween(settings.lastBackupDate, today) > 7;

  container.innerHTML = '';

  if (needsBackup) {
    container.appendChild(
      el(`<div class="alert">⚠️ Aucune sauvegarde depuis plus de 7 jours. Pensez à exporter une sauvegarde.</div>`)
    );
  }

  container.appendChild(
    el(`
      <div class="stat-row">
        <div class="stat-tile"><span class="value">${stats.relancesDuJour}</span>Relances du jour</div>
        <div class="stat-tile"><span class="value">${stats.reabonnementsDuMois}</span>Réabonnements du mois</div>
        <div class="stat-tile"><span class="value">${stats.clientsPerdus}</span>Clients perdus</div>
      </div>
    `)
  );

  const ouvrirSygalin = el(`<button class="big-button">Ouvrir Sygalin</button>`);
  ouvrirSygalin.addEventListener('click', () => window.open(SYGALIN_URL, '_blank'));
  container.appendChild(ouvrirSygalin);

  const importerBtn = el(`<button class="big-button secondary">Importer l'export Sygalin</button>`);
  importerBtn.addEventListener('click', () => document.querySelector('[data-screen="import"]').click());
  container.appendChild(importerBtn);
}

export function renderListeDuJour(container) {
  const clients = getClients();
  const today = todayISO();
  const items = computeTodayList(clients, today);

  container.innerHTML = '';

  if (items.length === 0) {
    container.appendChild(el(`<p>Aucune relance à faire aujourd'hui 🎉</p>`));
    return;
  }

  for (const { client, palier } of items) {
    const settings = getSettings();
    const template = settings.messageTemplates[palier];
    const message = buildMessage(template, client);
    const { phone, needsCheck } = resolveWhatsAppPhone(client);

    const card = el(`
      <div class="card">
        <strong>${client.nom}</strong> — ${client.bouquet}<br>
        Échéance : ${formatDateFR(client.echeance)} — Palier : ${palier}
        <div class="actions"></div>
        <div class="outcome-buttons">
          <button data-outcome="reabonne">Réabonné</button>
          <button data-outcome="promet">Promet de payer</button>
          <button data-outcome="injoignable">Injoignable</button>
          <button data-outcome="parti">Parti chez un concurrent</button>
        </div>
      </div>
    `);

    const actions = card.querySelector('.actions');
    if (needsCheck) {
      actions.appendChild(el(`<p class="badge-check">⚠️ Téléphone à vérifier</p>`));
    } else {
      const waBtn = el(`<button class="big-button">Envoyer sur WhatsApp</button>`);
      waBtn.addEventListener('click', () => {
        window.open(buildWhatsAppLink(phone, message), '_blank');
        const updated = markSent(client, palier, todayISO());
        const allClients = getClients().map((c) => (c.cardNumber === client.cardNumber ? updated : c));
        saveClients(allClients);
        renderListeDuJour(container);
      });
      actions.appendChild(waBtn);
    }

    card.querySelectorAll('[data-outcome]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const updated = recordOutcome(client, btn.dataset.outcome, todayISO());
        const allClients = getClients().map((c) => (c.cardNumber === client.cardNumber ? updated : c));
        saveClients(allClients);
        renderListeDuJour(container);
      });
    });

    container.appendChild(card);
  }
}

export function renderImport(container) {
  container.innerHTML = '';
  container.appendChild(el(`<p>Sélectionnez le fichier Excel exporté depuis Sygalin.</p>`));

  const input = el(`<input type="file" accept=".xlsx,.xls">`);
  const resume = el(`<div class="card" style="display:none"></div>`);

  input.addEventListener('change', async () => {
    const file = input.files[0];
    if (!file) return;
    const { stats } = await importSygalinFile(file);
    resume.style.display = 'block';
    resume.textContent = `${stats.nouveaux} nouveaux, ${stats.misAJour} mis à jour, ${stats.reabonnes} réabonnés détectés.`;
  });

  container.appendChild(input);
  container.appendChild(resume);
}

export function renderSauvegarde(container) {
  container.innerHTML = '';

  const exportBtn = el(`<button class="big-button">Exporter la sauvegarde</button>`);
  exportBtn.addEventListener('click', () => {
    const clients = getClients();
    const settings = getSettings();
    exportBackupFile(clients, settings);
    settings.lastBackupDate = todayISO();
    saveSettings(settings);
  });

  const restoreLabel = el(`<p>Restaurer depuis une sauvegarde :</p>`);
  const restoreInput = el(`<input type="file" accept=".xlsx,.xls">`);
  restoreInput.addEventListener('change', async () => {
    const file = restoreInput.files[0];
    if (!file) return;
    const { clients, settings } = await importBackupFile(file);
    saveClients(clients);
    saveSettings(settings);
    window.alert('Sauvegarde restaurée.');
  });

  container.appendChild(exportBtn);
  container.appendChild(restoreLabel);
  container.appendChild(restoreInput);
}

export function renderReglages(container) {
  const settings = getSettings();
  container.innerHTML = '';

  const paliers = ['J-3', 'J-1', 'J0', 'J+3'];
  const textareas = {};

  for (const palier of paliers) {
    container.appendChild(el(`<label>${palier}</label>`));
    const textarea = el(`<textarea></textarea>`);
    textarea.value = settings.messageTemplates[palier];
    textareas[palier] = textarea;
    container.appendChild(textarea);
  }

  const saveBtn = el(`<button class="big-button">Enregistrer</button>`);
  saveBtn.addEventListener('click', () => {
    const updated = getSettings();
    for (const palier of paliers) {
      updated.messageTemplates[palier] = textareas[palier].value;
    }
    saveSettings(updated);
    window.alert('Réglages enregistrés.');
  });
  container.appendChild(saveBtn);
}

const SCREENS = {
  accueil: renderAccueil,
  'liste-du-jour': renderListeDuJour,
  import: renderImport,
  sauvegarde: renderSauvegarde,
  reglages: renderReglages,
};

export function showScreen(name) {
  const app = document.getElementById('app');
  document.querySelectorAll('.tab-button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.screen === name);
  });
  SCREENS[name](app);
}
