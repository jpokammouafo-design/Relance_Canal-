import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildMessage, resolveWhatsAppPhone, buildWhatsAppLink } from '../js/messages.js';

test('buildMessage remplace toutes les variables', () => {
  const client = { nom: 'Michelle', bouquet: 'ACCESS', echeance: '2026-11-30', montant: 7000 };
  const msg = buildMessage('Bonjour {Prénom}, {Bouquet} expire le {DateEcheance} ({Montant}).', client);
  assert.equal(msg, 'Bonjour Michelle, ACCESS expire le 30/11/2026 (7 000 XAF).');
});

test('resolveWhatsAppPhone utilise Tél.1 quand il est valide', () => {
  const r = resolveWhatsAppPhone({ tel1: '600000001', tel2: '600000001' });
  assert.equal(r.phone, '237600000001');
  assert.equal(r.needsCheck, false);
});

test('resolveWhatsAppPhone retombe sur Tél.2 quand Tél.1 est invalide (ex: "60", vu réellement dans l\'export)', () => {
  const r = resolveWhatsAppPhone({ tel1: '60', tel2: '600000002' });
  assert.equal(r.phone, '237600000002');
  assert.equal(r.needsCheck, false);
});

test('resolveWhatsAppPhone signale needsCheck si aucun numéro n\'est valide', () => {
  const r = resolveWhatsAppPhone({ tel1: '60', tel2: '' });
  assert.equal(r.phone, null);
  assert.equal(r.needsCheck, true);
});

test('buildWhatsAppLink encode le message dans l\'URL wa.me', () => {
  const link = buildWhatsAppLink('237600000001', 'Bonjour toi !');
  assert.equal(link, 'https://wa.me/237600000001?text=Bonjour%20toi%20!');
});
