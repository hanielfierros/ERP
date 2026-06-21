/* Notifications System */
const Notifications = {
  panel: null,

  init() {
    this.panel = document.getElementById('notification-panel');
    this.renderPanel();
  },

  renderPanel() {
    if (!this.panel) return;
    this.panel.innerHTML = `
      <div class="notification-header">
        Notificaciones
        <span style="font-size:11px;color:var(--text-tertiary);font-weight:400"> (${MockData.notificaciones.length})</span>
      </div>
      ${MockData.notificaciones.map(n => `
        <div class="notification-item" data-id="${n.id}">
          <div class="notif-title">${n.title}</div>
          <div class="notif-body">${n.body}</div>
          <div class="notif-time">${n.time}</div>
        </div>
      `).join('')}`;

    this.panel.querySelectorAll('.notification-item').forEach(item => {
      item.addEventListener('click', () => {
        this.toast('Notificación marcada como leída');
        item.style.opacity = '0.5';
      });
    });
  },

  toggle() {
    if (!this.panel) return;
    this.panel.classList.toggle('hidden');
    this.panel.classList.toggle('open');
  },

  close() {
    if (!this.panel) return;
    this.panel.classList.add('hidden');
    this.panel.classList.remove('open');
  },

  toast(message, duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transition = 'opacity 0.3s';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  showAlerts() {
    Modals.open({
      title: 'Alertas del Sistema',
      content: MockData.alertas.map(a => `
        <div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--border-light)">
          <span class="status-pill ${a.level}">${a.level.toUpperCase()}</span>
          <div>
            <div style="font-size:12px;font-weight:500">${a.title}</div>
            <div style="font-size:10px;color:var(--text-tertiary)">${a.module}</div>
          </div>
        </div>
      `).join(''),
      width: '550px'
    });
  }
};

window.Notifications = Notifications;