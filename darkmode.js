/* Dark Mode V8 */
const DarkMode = {
  STORAGE_KEY: 'eea-erp-dark-mode',

  init() {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved === 'true') {
      this.enable(false);
    } else if (saved === null && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      this.enable(false);
    } else if (document.documentElement.classList.contains('dark-mode')) {
      document.body.classList.add('dark-mode');
    }
    document.getElementById('btn-darkmode')?.addEventListener('click', () => this.toggle());
  },

  isEnabled() {
    return document.documentElement.classList.contains('dark-mode') ||
      document.body.classList.contains('dark-mode');
  },

  enable(persist = true) {
    document.documentElement.classList.add('dark-mode');
    document.body.classList.add('dark-mode');
    if (persist) localStorage.setItem(this.STORAGE_KEY, 'true');
    setTimeout(() => Charts.refreshAll(), 100);
  },

  disable(persist = true) {
    document.documentElement.classList.remove('dark-mode');
    document.body.classList.remove('dark-mode');
    if (persist) localStorage.setItem(this.STORAGE_KEY, 'false');
    setTimeout(() => Charts.refreshAll(), 100);
  },

  toggle() {
    if (this.isEnabled()) {
      this.disable();
      Notifications.toast('Modo claro activado');
    } else {
      this.enable();
      Notifications.toast('Modo oscuro activado');
    }
  }
};

window.DarkMode = DarkMode;