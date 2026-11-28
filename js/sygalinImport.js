import { extractTicketRows, buildClientsFromRows } from './parseSygalin.js';
import { mergeImportedClients } from './merge.js';
import { getClients, saveClients } from './store.js';
import { todayISO } from './dateUtils.js';

export async function importSygalinFile(file) {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheetName = workbook.SheetNames[0];
  const sheetRows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], { header: 1 });

  const rows = extractTicketRows(sheetRows);
  const importedClients = buildClientsFromRows(rows, todayISO());

  const existingClients = getClients();
  const { clients, stats } = mergeImportedClients(existingClients, importedClients);
  saveClients(clients);

  return { clients, stats };
}
