/**
 * Portada V31 — Pantalla completa · ERP estático · Fondo satélite/Tierra
 * Solo afecta #welcome-screen
 */
const Welcome = {
  init() {
    document.getElementById('btn-enter-system')?.addEventListener('click', () => this.enterSystem());
  },

  enterSystem() {
    const welcome = document.getElementById('welcome-screen');
    const app = document.getElementById('app-container');
    if (!welcome || !app) return;

    app.classList.remove('hidden');
    app.style.display = 'flex';
    app.style.visibility = 'visible';
    app.style.opacity = '1';
    app.style.animation = 'fadeIn 0.5s ease';

    welcome.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    welcome.style.opacity = '0';
    welcome.style.transform = 'scale(1.05)';
    welcome.style.pointerEvents = 'none';

    setTimeout(() => {
      welcome.classList.add('hidden');
      welcome.style.display = 'none';
      document.body.style.overflow = 'hidden';
      App.onEnter();
    }, 600);
  }
};

window.Welcome = Welcome;