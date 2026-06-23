/* Sidebar Navigation */
const Sidebar = {
  nav: null,
  collapsed: false,

  init() {
    this.nav = document.getElementById('sidebar-nav');
    document.getElementById('sidebar-toggle')?.addEventListener('click', () => this.toggle());
    this.render();
  },

  toggle() {
    this.collapsed = !this.collapsed;
    document.getElementById('sidebar')?.classList.toggle('collapsed', this.collapsed);
  },

  render() {
    if (!this.nav || !window.ERPModules) return;
    const groups = ERPModules.getMenuGroups();
    this.nav.innerHTML = groups.map(group => `
      <div class="nav-group">
        <div class="nav-group-title">${group.title}</div>
        ${group.items.map(item => `
          <button class="nav-item ${Router.currentRoute === item.id ? 'active' : ''}" data-route="${item.id}">
            <span class="nav-icon">${item.icon}</span>
            <span>${item.label}</span>
            ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
          </button>
          ${item.submodules ? `<div class="nav-subitems">${item.submodules.slice(0, 4).map(sub => {
            const label = typeof sub === 'string' ? sub.split('(')[0].trim() : (sub.label || sub.nombre || '');
            return `<span class="nav-subitem">${label}</span>`;
          }).join('')}</div>` : ''}
        `).join('')}
      </div>
    `).join('');

    this.nav.querySelectorAll('[data-route]').forEach(btn => {
      btn.addEventListener('click', () => Router.navigate(btn.dataset.route));
    });
  },

  setActive(route) {
    this.nav?.querySelectorAll('[data-route]').forEach(btn => {
      const r = btn.dataset.route;
      const active = r === route
        || (r === 'finanzas' && route.startsWith('finanzas'))
        || (r === 'contabilidad' && route.startsWith('contabilidad'))
        || (r === 'tesoreria' && route.startsWith('tesoreria'))
        || (r === 'presupuestos' && route.startsWith('presupuestos'))
        || (r === 'compras' && route.startsWith('compras'))
        || (r === 'inventarios' && route.startsWith('inventarios'))
        || (r === 'almacenes' && route.startsWith('almacenes'))
        || (r === 'logistica' && route.startsWith('logistica'))
        || (r === 'transporte' && route.startsWith('transporte'))
        || (r === 'ventas' && route.startsWith('ventas'))
        || (r === 'crm' && route.startsWith('crm'))
        || (r === 'marketing' && route.startsWith('marketing'))
        || (r === 'calidad' && route.startsWith('calidad'))
        || (r === 'iso' && route.startsWith('iso'))
        || (r === 'riesgos' && route.startsWith('riesgos'))
        || (r === 'compliance' && route.startsWith('compliance'))
        || (r === 'mantenimiento' && route.startsWith('mantenimiento'))
        || (r === 'produccion' && route.startsWith('produccion'))
        || (r === 'manufactura' && route.startsWith('manufactura'))
        || (r === 'okrs' && route.startsWith('okrs'))
        || (r === 'kpis' && route.startsWith('kpis'))
        || (r === 'bi' && route.startsWith('bi'))
        || (r === 'analytics' && route.startsWith('analytics'))
        || (r === 'calculadora' && route.startsWith('calculadora'))
        || (r === 'ceo-eea' && route.startsWith('ceo-eea'));
      btn.classList.toggle('active', active);
    });
  }
};

window.Sidebar = Sidebar;