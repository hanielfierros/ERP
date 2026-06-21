/* Modal System */
const Modals = {
  open(options = {}) {
    const overlay = document.getElementById('modal-overlay');
    const container = document.getElementById('modal-container');
    if (!overlay || !container) return;

    container.innerHTML = `
      <div class="modal-header">
        <span class="modal-title">${options.title || 'Detalle'}</span>
        <button class="modal-close" id="modal-close-btn">&times;</button>
      </div>
      <div class="modal-body">${options.content || ''}</div>
      ${options.footer ? `<div class="modal-footer">${options.footer}</div>` : ''}`;

    overlay.classList.remove('hidden');
    container.classList.remove('hidden');

    const close = () => this.close();
    document.getElementById('modal-close-btn')?.addEventListener('click', close);
    overlay.addEventListener('click', close);

    if (options.onOpen) options.onOpen(container);
    if (options.width) container.style.minWidth = options.width;
  },

  close() {
    document.getElementById('modal-overlay')?.classList.add('hidden');
    document.getElementById('modal-container')?.classList.add('hidden');
  },

  confirm(title, message, onConfirm) {
    this.open({
      title,
      content: `<p style="font-size:13px;color:var(--text-secondary)">${message}</p>`,
      footer: `
        <button class="btn" id="modal-cancel">Cancelar</button>
        <button class="btn btn-primary" id="modal-confirm">Confirmar</button>`,
      onOpen: () => {
        document.getElementById('modal-cancel')?.addEventListener('click', () => this.close());
        document.getElementById('modal-confirm')?.addEventListener('click', () => {
          if (onConfirm) onConfirm();
          this.close();
        });
      }
    });
  },

  drillDown(record) {
    this.open({
      title: `Detalle: ${record.id || record}`,
      content: `
        <div class="grid-2" style="gap:12px">
          ${Object.entries(typeof record === 'object' ? record : { id: record }).map(([k, v]) => `
            <div><span style="font-size:10px;color:var(--text-tertiary)">${k}</span><br><strong style="font-size:12px">${v}</strong></div>
          `).join('')}
        </div>`,
      footer: `<button class="btn btn-primary" id="modal-close-footer">Cerrar</button>`,
      onOpen: () => {
        document.getElementById('modal-close-footer')?.addEventListener('click', () => this.close());
      },
      width: '600px'
    });
  },

  quickAccess() {
    const modules = window.ERPModules?.getMenuItems() || [];
    this.open({
      title: 'Acceso Rápido',
      content: `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
        ${modules.slice(0, 20).map(m => `
          <button class="btn btn-ghost" style="justify-content:flex-start" data-route="${m.id}">
            <span>${m.icon || '📋'}</span> ${m.label}
          </button>
        `).join('')}
      </div>`,
      width: '500px',
      onOpen: (container) => {
        container.querySelectorAll('[data-route]').forEach(btn => {
          btn.addEventListener('click', () => {
            Router.navigate(btn.dataset.route);
            this.close();
          });
        });
      }
    });
  }
};

window.Modals = Modals;