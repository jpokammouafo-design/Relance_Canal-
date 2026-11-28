const CLIENT_COLUMNS = [
  'cardNumber', 'nom', 'tel1', 'tel2', 'phoneWhatsApp', 'phoneNeedsCheck',
  'bouquet', 'option', 'montant', 'duree', 'dateDernierReabo', 'echeance',
  'echeanceId', 'paliersEnvoyes', 'exclusRelancePourEcheance', 'historique',
  'dateCreation',
];

const NULLABLE_COLUMNS = new Set(['phoneWhatsApp', 'exclusRelancePourEcheance']);
const JSON_COLUMNS = new Set(['paliersEnvoyes', 'historique']);
const BOOLEAN_COLUMNS = new Set(['phoneNeedsCheck']);
const NUMBER_COLUMNS = new Set(['montant']);

const SETTINGS_COLUMNS = ['J-3', 'J-1', 'J0', 'J+3', 'lastBackupDate'];

function cellOut(column, value) {
  if (JSON_COLUMNS.has(column)) return JSON.stringify(value);
  if (NULLABLE_COLUMNS.has(column) && value === null) return '';
  return value;
}

function cellIn(column, value) {
  if (JSON_COLUMNS.has(column)) return JSON.parse(value);
  if (NULLABLE_COLUMNS.has(column) && value === '') return null;
  if (BOOLEAN_COLUMNS.has(column)) return value === true || value === 'true';
  if (NUMBER_COLUMNS.has(column)) return Number(value);
  return value;
}

export function buildBackupRows(clients, settings) {
  const clientsSheet = [CLIENT_COLUMNS];
  for (const client of clients) {
    clientsSheet.push(CLIENT_COLUMNS.map((col) => cellOut(col, client[col])));
  }

  const settingsSheet = [
    SETTINGS_COLUMNS,
    [
      settings.messageTemplates['J-3'],
      settings.messageTemplates['J-1'],
      settings.messageTemplates['J0'],
      settings.messageTemplates['J+3'],
      settings.lastBackupDate === null ? '' : settings.lastBackupDate,
    ],
  ];

  return { clientsSheet, settingsSheet };
}

export function parseBackupRows(clientsSheet, settingsSheet) {
  const [, ...clientRows] = clientsSheet;
  const clients = clientRows.map((row) => {
    const client = {};
    CLIENT_COLUMNS.forEach((col, i) => {
      client[col] = cellIn(col, row[i]);
    });
    return client;
  });

  const [, dataRow] = settingsSheet;
  const [j3, j1, j0, jp3, lastBackupDateRaw] = dataRow;
  const settings = {
    messageTemplates: { 'J-3': j3, 'J-1': j1, 'J0': j0, 'J+3': jp3 },
    lastBackupDate: lastBackupDateRaw === '' ? null : lastBackupDateRaw,
  };

  return { clients, settings };
}

export function exportBackupFile(clients, settings) {
  const { clientsSheet, settingsSheet } = buildBackupRows(clients, settings);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(clientsSheet), 'Clients');
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet(settingsSheet), 'Réglages');
  XLSX.writeFile(workbook, `sauvegarde-relance-canal-plus-${new Date().toISOString().slice(0, 10)}.xlsx`);
}

export async function importBackupFile(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const clientsSheet = XLSX.utils.sheet_to_json(workbook.Sheets['Clients'], { header: 1 });
  const settingsSheet = XLSX.utils.sheet_to_json(workbook.Sheets['Réglages'], { header: 1 });
  return parseBackupRows(clientsSheet, settingsSheet);
}
