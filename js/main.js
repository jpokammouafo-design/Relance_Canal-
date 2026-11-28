import { showScreen } from './ui.js';

document.querySelectorAll('.tab-button').forEach((btn) => {
  btn.addEventListener('click', () => showScreen(btn.dataset.screen));
});

showScreen('accueil');

function showUpdateBanner(registration) {
  const banner = document.createElement('div');
  banner.className = 'alert';
  banner.style.position = 'fixed';
  banner.style.top = '0';
  banner.style.left = '0';
  banner.style.right = '0';
  banner.style.zIndex = '1000';
  banner.style.textAlign = 'center';
  banner.textContent = 'Une mise à jour est disponible, appuyez pour l\'appliquer';
  banner.addEventListener('click', () => {
    registration.waiting.postMessage('skipWaiting');
  });
  document.body.appendChild(banner);
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then((registration) => {
    if (registration.waiting) {
      showUpdateBanner(registration);
    }
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && registration.waiting) {
          showUpdateBanner(registration);
        }
      });
    });
  });

  let refreshed = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (refreshed) return;
    refreshed = true;
    window.location.reload();
  });
}
