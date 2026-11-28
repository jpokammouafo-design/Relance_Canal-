import { showScreen } from './ui.js';

document.querySelectorAll('.tab-button').forEach((btn) => {
  btn.addEventListener('click', () => showScreen(btn.dataset.screen));
});

showScreen('accueil');

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js');
}
