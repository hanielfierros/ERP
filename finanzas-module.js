/* Finanzas Module V9 — 20 Submódulos · Restaurante El Sabor Norteño */
const FinanzasModule = {
  route: 'finanzas',
  subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', fechaDesde: '', fechaHasta: '', centroCosto: 'Todos', categoria: 'Todos' },
  page: 1,
  pageSize: 12,
  sortField: 'fecha',
  sortDir: 'desc',
  contabTab: 0,
  _chartInst: {},
  _tableKey: '',

  FINANZAS_ROUTES: [
    'finanzas', 'finanzas-contabilidad', 'finanzas-cxc', 'finanzas-cxp', 'finanzas-tesoreria',
    'finanzas-presupuestos', 'finanzas-cfdi', 'finanzas-activos', 'finanzas-impuestos', 'finanzas-costos',
    'finanzas-bancos', 'finanzas-ingresos', 'finanzas-egresos', 'finanzas-viaticos', 'finanzas-cobranza',
    'finanzas-planeacion', 'finanzas-bi', 'finanzas-auditoria', 'finanzas-inversiones',
    'finanzas-multiempresa', 'finanzas-deuda'
  ],

  isFinanzasRoute(route) {
    return this.FINANZAS_ROUTES.includes(route);
  },

  _subId(route) {
    if (route === 'finanzas') return 'dashboard';
    return route.replace('finanzas-', '');
  },

  render(route) {
    FinanzasData.init();
    this.route = route || 'finanzas';
    this.subRoute = this._subId(this.route);
    const area = document.getElementById('content-area');
    if (!area) return;

    const emp = FinanzasData.empresa;
    area.innerHTML = `
      <div class="finanzas-module">
        <aside class="finanzas-sidebar" id="finanzas-sidebar">
          <div class="finanzas-sidebar-header">
            <h2>💰 Módulo Finanzas</h2>
            <p>${emp.nombre} · V9</p>
          </div>
          ${this._renderNav()}
        </aside>
        <div class="finanzas-main" id="finanzas-main">
          ${this._renderPanel()}
        </div>
      </div>`;

    this._bindNav(area);
    this._mountCharts();
    if (window.lucide) lucide.createIcons();
  },

  _renderNav() {
    const groups = {};
    FinanzasData.SUBMODULES.forEach(s => {
      if (!groups[s.group]) groups[s.group] = [];
      groups[s.group].push(s);
    });
    return Object.entries(groups).map(([g, items]) => `
      <div class="finanzas-nav-group">
        <div class="finanzas-nav-group-title">${g}</div>
        ${items.map(s => `
          <a href="#finanzas${s.id === 'dashboard' ? '' : '-' + s.id}" class="finanzas-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
            <i data-lucide="${s.icon}"></i>${s.label}
          </a>
        `).join('')}
      </div>`).join('');
  },

  _bindNav(area) {
    area.querySelectorAll('.finanzas-nav-item').forEach(el => {
      el.addEventListener('click', e => {
        e.preventDefault();
        const sub = el.dataset.sub;
        Router.navigate(sub === 'dashboard' ? 'finanzas' : 'finanzas-' + sub);
      });
    });
    area.querySelectorAll('[data-action]').forEach(el => {
      el.addEventListener('click', () => this._handleAction(el.dataset.action, el.dataset));
    });
    area.querySelectorAll('[data-sort]').forEach(el => {
      el.addEventListener('click', () => {
        const f = el.dataset.sort;
        if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
        else { this.sortField = f; this.sortDir = 'asc'; }
        this._refreshPanel();
      });
    });
    area.querySelectorAll('.fn-filter-input').forEach(el => {
      el.addEventListener('input', () => this._applyFilter(el));
      el.addEventListener('change', () => this._applyFilter(el));
    });
    area.querySelectorAll('[data-page]').forEach(el => {
      el.addEventListener('click', () => {
        this.page = parseInt(el.dataset.page, 10);
        this._refreshPanel();
      });
    });
    area.querySelectorAll('.fn-tab').forEach((el, i) => {
      el.addEventListener('click', () => {
        this.contabTab = i;
        this._refreshPanel();
      });
    });
  },

  _applyFilter(el) {
    const key = el.dataset.filter;
    if (key) this.filters[key] = el.value;
    this.page = 1;
    this._refreshPanel();
  },

  _refreshPanel() {
    const main = document.getElementById('finanzas-main');
    if (!main) return;
    Object.values(this._chartInst).forEach(c => c.destroy?.());
    this._chartInst = {};
    main.innerHTML = this._renderPanel();
    const area = document.getElementById('content-area');
    this._bindNav(area);
    this._mountCharts();
    if (window.lucide) lucide.createIcons();
  },

  _handleAction(action, ds) {
    const handlers = {
      'nuevo-cliente': () => this._openForm('clientes', { nombre: '', rfc: '', contacto: '', telefono: '', limiteCredito: 50000, diasCredito: 15, saldo: 0 }),
      'nuevo-proveedor': () => this._openForm('proveedores', { nombre: '', rfc: '', giro: '', contacto: '', telefono: '', diasCredito: 15, saldo: 0 }),
      'nuevo-ingreso': () => this._openForm('ingresos', { fecha: new Date().toISOString().slice(0, 10), categoria: 'Ventas Restaurante', subcategoria: 'Alimentos', centroCosto: 'Cocina', monto: 0, metodoPago: 'Efectivo', estatus: 'Confirmado' }),
      'nuevo-egreso': () => this._openForm('egresos', { fecha: new Date().toISOString().slice(0, 10), categoria: 'Compras Insumos', subcategoria: '', centroCosto: 'Cocina', monto: 0, proveedor: '', estatus: 'Pendiente', autorizadoPor: '' }),
      'nuevo-viatico': () => this._openForm('viaticos', { solicitante: '', destino: '', fechaInicio: '', fechaFin: '', montoSolicitado: 0, montoComprobado: 0, estatus: 'Solicitado', reembolso: 0 }),
      'export-excel': () => this._exportSim('Excel'),
      'export-pdf': () => this._exportSim('PDF'),
      'reset-data': () => { if (confirm('¿Restaurar datos semilla? Se perderán cambios locales.')) { FinanzasData.reset(); this.render(this.route); Notifications?.toast?.('Datos restaurados'); } }
    };
    if (action === 'edit') this._openForm(ds.collection, FinanzasData.data[ds.collection].find(x => x.id === ds.id), true);
    if (action === 'delete') {
      if (confirm('¿Eliminar registro?')) {
        FinanzasData.remove(ds.collection, ds.id);
        this._refreshPanel();
        Notifications?.toast?.('Registro eliminado');
      }
    }
    handlers[action]?.();
  },

  _exportSim(format) {
    Notifications?.toast?.(`Exportando a ${format}…`);
    setTimeout(() => Notifications?.toast?.(`${format} generado correctamente`), 800);
  },

  _renderPanel() {
    const panels = {
      dashboard: () => this._panelDashboard(),
      contabilidad: () => this._panelContabilidad(),
      cxc: () => this._panelCxC(),
      cxp: () => this._panelCxP(),
      tesoreria: () => this._panelTesoreria(),
      presupuestos: () => this._panelPresupuestos(),
      cfdi: () => this._panelCfdi(),
      activos: () => this._panelActivos(),
      impuestos: () => this._panelImpuestos(),
      costos: () => this._panelCostos(),
      bancos: () => this._panelBancos(),
      ingresos: () => this._panelIngresos(),
      egresos: () => this._panelEgresos(),
      viaticos: () => this._panelViaticos(),
      cobranza: () => this._panelCobranza(),
      planeacion: () => this._panelPlaneacion(),
      bi: () => this._panelBI(),
      auditoria: () => this._panelAuditoria(),
      inversiones: () => this._panelInversiones(),
      multiempresa: () => this._panelMultiempresa(),
      deuda: () => this._panelDeuda()
    };
    return (panels[this.subRoute] || panels.dashboard)();
  },

  /* ── Componentes compartidos ── */
  _header(title, desc, actions = '') {
    return `<div class="finanzas-page-header">
      <div><h1>${title}</h1><p>${desc}</p></div>
      <div class="finanzas-actions">${actions}</div>
    </div>`;
  },

  _kpis(cards) {
    return `<div class="fn-kpi-grid">${cards.map(k => `
      <div class="fn-kpi-card ${k.cls || 'accent'}">
        <div class="fn-kpi-label">${k.label}</div>
        <div class="fn-kpi-value">${k.value}</div>
        ${k.sub ? `<div class="fn-kpi-sub">${k.sub}</div>` : ''}
      </div>`).join('')}</div>`;
  },

  _filters(extra = '') {
    const f = this.filters;
    return `<div class="fn-filters">
      <div class="fn-filter-group"><label>Buscar</label>
        <input type="search" class="fn-filter-input" data-filter="search" value="${f.search}" placeholder="Buscar…"></div>
      <div class="fn-filter-group"><label>Estatus</label>
        <select class="fn-filter-input" data-filter="estatus">
          ${['Todos', 'Pagada', 'Pendiente', 'Autorizado', 'Confirmado', 'Vigente', 'Comprobado'].map(s =>
            `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}
        </select></div>
      <div class="fn-filter-group"><label>Desde</label>
        <input type="date" class="fn-filter-input" data-filter="fechaDesde" value="${f.fechaDesde}"></div>
      <div class="fn-filter-group"><label>Hasta</label>
        <input type="date" class="fn-filter-input" data-filter="fechaHasta" value="${f.fechaHasta}"></div>
      ${extra}
    </div>`;
  },

  _badge(estatus) {
    const map = { Pagada: 'green', Confirmado: 'green', Vigente: 'green', Contabilizada: 'green', Comprobado: 'green', Autorizado: 'blue', Pendiente: 'yellow', 'En Proceso': 'yellow', Solicitado: 'gray', Cancelada: 'red' };
    const cls = map[estatus] || 'gray';
    return `<span class="fn-badge fn-badge-${cls}">${estatus || '—'}</span>`;
  },

  _sortRows(rows) {
    const f = this.sortField;
    const dir = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const va = a[f], vb = b[f];
      if (typeof va === 'number') return (va - vb) * dir;
      return String(va || '').localeCompare(String(vb || '')) * dir;
    });
  },

  _table(title, columns, rows, collection) {
    const filtered = FinanzasData.filterData(this._sortRows(rows), this.filters);
    const { rows: pageRows, page, pages, total } = FinanzasData.paginate(filtered, this.page, this.pageSize);
    this._tableKey = collection;
    const ths = columns.map(c => `<th data-sort="${c.field}" class="${c.num ? 'num' : ''}">${c.label}${this.sortField === c.field ? (this.sortDir === 'asc' ? ' ▲' : ' ▼') : ''}</th>`).join('');
    const trs = pageRows.map(r => `<tr>
      ${columns.map(c => {
        let v = r[c.field];
        if (c.fmt === 'money') v = FinanzasData._fmt(v);
        if (c.fmt === 'badge') v = this._badge(v);
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}
      ${collection ? `<td class="actions">
        <button class="fn-btn fn-btn-sm" data-action="edit" data-collection="${collection}" data-id="${r.id}">Editar</button>
        <button class="fn-btn fn-btn-sm" data-action="delete" data-collection="${collection}" data-id="${r.id}">Eliminar</button>
      </td>` : ''}
    </tr>`).join('');
    return `<div class="fn-card">
      <div class="fn-card-header"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--fn-muted)">${total} registros</span></div>
      <div class="fn-table-wrap"><table class="fn-table"><thead><tr>${ths}${collection ? '<th>Acciones</th>' : ''}</tr></thead><tbody>${trs || '<tr><td colspan="99">Sin registros</td></tr>'}</tbody></table></div>
      <div class="fn-pagination">
        <span>Página ${page} de ${pages} · ${total} registros</span>
        <div class="fn-pagination-btns">
          <button class="fn-btn fn-btn-sm" data-page="${Math.max(1, page - 1)}" ${page <= 1 ? 'disabled' : ''}>Anterior</button>
          <button class="fn-btn fn-btn-sm" data-page="${Math.min(pages, page + 1)}" ${page >= pages ? 'disabled' : ''}>Siguiente</button>
        </div>
      </div>
    </div>`;
  },

  _chart(id, type, labels, datasets, opts = {}) {
    return `<div class="fn-chart-box"><h3>${opts.title || ''}</h3><div class="fn-chart-canvas"><canvas id="${id}"></canvas></div></div>`;
  },

  _mountCharts() {
    if (!window.Chart) return;
    const d = FinanzasData.data;
    const months = d.meta.months.map(m => m.slice(5) + '/' + m.slice(2, 4));
    const colors = { primary: '#0f766e', secondary: '#14b8a6', accent: '#f59e0b', danger: '#ef4444' };

    const configs = {
      'chart-ventas': { type: 'line', labels: months, data: d.meta.ventasMensuales, label: 'Ventas', color: colors.primary },
      'chart-flujo': { type: 'bar', labels: months, data: d.flujoEfectivo.map(f => f.operacion), label: 'Flujo Operativo', color: colors.secondary },
      'chart-presup': { type: 'bar', labels: d.presupuestos.map(p => p.centroCosto), data: d.presupuestos.map(p => p.meses.reduce((s, m) => s + m.real, 0)), label: 'Gasto Real', color: colors.accent },
      'chart-esc-real': { type: 'line', labels: months, data: d.escenarios.realista.map(e => e.ingresos), label: 'Ingresos Realista', color: colors.primary },
      'chart-esc-opt': { type: 'line', labels: months, data: d.escenarios.optimista.map(e => e.ingresos), label: 'Optimista', color: colors.secondary },
      'chart-esc-pes': { type: 'line', labels: months, data: d.escenarios.pesimista.map(e => e.ingresos), label: 'Pesimista', color: colors.danger },
      'chart-bi-1': { type: 'doughnut', labels: ['Alimentos', 'Bebidas', 'Eventos'], data: [62, 28, 10], label: 'Mix Ventas %' },
      'chart-bi-2': { type: 'bar', labels: months.slice(-6), data: d.meta.ventasMensuales.slice(-6), label: 'Últimos 6 meses', color: colors.primary },
      'chart-iva': { type: 'bar', labels: ['Trasladado', 'Acreditable', 'Por Pagar'], data: [d.meta.ivaTrasladado, d.meta.ivaAcreditable, d.meta.ivaNeto], label: 'IVA', color: colors.accent },
      'chart-costos': { type: 'bar', labels: d.platillos.map(p => p.nombre.slice(0, 12)), data: d.platillos.map(p => p.costoTotal), label: 'Costo', color: colors.primary }
    };

    document.querySelectorAll('.fn-chart-canvas canvas').forEach(canvas => {
      const cfg = configs[canvas.id];
      if (!cfg) return;
      const ctx = canvas.getContext('2d');
      if (cfg.type === 'doughnut') {
        this._chartInst[canvas.id] = new Chart(ctx, {
          type: 'doughnut',
          data: { labels: cfg.labels, datasets: [{ data: cfg.data, backgroundColor: ['#0f766e', '#14b8a6', '#f59e0b'] }] },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom' } } }
        });
      } else {
        this._chartInst[canvas.id] = new Chart(ctx, {
          type: cfg.type,
          data: {
            labels: cfg.labels,
            datasets: [{ label: cfg.label, data: cfg.data, borderColor: cfg.color || colors.primary, backgroundColor: cfg.type === 'bar' ? (cfg.color || colors.primary) + '99' : 'transparent', fill: cfg.type === 'line', tension: 0.3 }]
          },
          options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: cfg.type === 'line' } }, scales: cfg.type !== 'doughnut' ? { y: { beginAtZero: true } } : undefined }
        });
      }
    });
  },

  _openForm(collection, record, isEdit = false) {
    const fields = {
      clientes: [
        { key: 'nombre', label: 'Nombre / Razón Social', type: 'text' },
        { key: 'rfc', label: 'RFC', type: 'text' },
        { key: 'contacto', label: 'Contacto', type: 'text' },
        { key: 'telefono', label: 'Teléfono', type: 'text' },
        { key: 'limiteCredito', label: 'Límite de Crédito', type: 'number' },
        { key: 'diasCredito', label: 'Días de Crédito', type: 'number' }
      ],
      proveedores: [
        { key: 'nombre', label: 'Proveedor', type: 'text' },
        { key: 'rfc', label: 'RFC', type: 'text' },
        { key: 'giro', label: 'Giro', type: 'text' },
        { key: 'contacto', label: 'Contacto', type: 'text' },
        { key: 'telefono', label: 'Teléfono', type: 'text' },
        { key: 'diasCredito', label: 'Días Crédito', type: 'number' }
      ],
      ingresos: [
        { key: 'fecha', label: 'Fecha', type: 'date' },
        { key: 'categoria', label: 'Categoría', type: 'text' },
        { key: 'subcategoria', label: 'Subcategoría', type: 'text' },
        { key: 'centroCosto', label: 'Centro de Costo', type: 'text' },
        { key: 'monto', label: 'Monto', type: 'number' },
        { key: 'metodoPago', label: 'Método de Pago', type: 'text' },
        { key: 'estatus', label: 'Estatus', type: 'text' }
      ],
      egresos: [
        { key: 'fecha', label: 'Fecha', type: 'date' },
        { key: 'categoria', label: 'Categoría', type: 'text' },
        { key: 'subcategoria', label: 'Subcategoría', type: 'text' },
        { key: 'centroCosto', label: 'Centro de Costo', type: 'text' },
        { key: 'monto', label: 'Monto', type: 'number' },
        { key: 'proveedor', label: 'Proveedor', type: 'text' },
        { key: 'estatus', label: 'Estatus', type: 'text' },
        { key: 'autorizadoPor', label: 'Autorizado Por', type: 'text' }
      ],
      viaticos: [
        { key: 'solicitante', label: 'Solicitante', type: 'text' },
        { key: 'destino', label: 'Destino', type: 'text' },
        { key: 'fechaInicio', label: 'Fecha Inicio', type: 'date' },
        { key: 'fechaFin', label: 'Fecha Fin', type: 'date' },
        { key: 'montoSolicitado', label: 'Monto Solicitado', type: 'number' },
        { key: 'estatus', label: 'Estatus', type: 'text' }
      ]
    };
    const defs = fields[collection] || [];
    const overlay = document.createElement('div');
    overlay.className = 'fn-modal-overlay';
    overlay.innerHTML = `
      <div class="fn-modal">
        <div class="fn-modal-header"><h2>${isEdit ? 'Editar' : 'Nuevo'} registro</h2>
          <button class="fn-btn fn-btn-sm" id="fn-modal-close">✕</button></div>
        <div class="fn-modal-body">
          <form id="fn-form">${defs.map(f => `
            <div class="fn-form-group"><label>${f.label}</label>
              <input type="${f.type}" name="${f.key}" value="${record[f.key] ?? ''}" ${f.type === 'number' ? 'step="0.01"' : ''}></div>
          `).join('')}</form>
        </div>
        <div class="fn-modal-footer">
          <button class="fn-btn" id="fn-modal-cancel">Cancelar</button>
          <button class="fn-btn fn-btn-primary" id="fn-modal-save">Guardar</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    const close = () => overlay.remove();
    overlay.querySelector('#fn-modal-close').onclick = close;
    overlay.querySelector('#fn-modal-cancel').onclick = close;
    overlay.onclick = e => { if (e.target === overlay) close(); };
    overlay.querySelector('#fn-modal-save').onclick = () => {
      const fd = new FormData(overlay.querySelector('#fn-form'));
      const obj = { ...record };
      defs.forEach(f => {
        const v = fd.get(f.key);
        obj[f.key] = f.type === 'number' ? parseFloat(v) || 0 : v;
      });
      if (isEdit) FinanzasData.update(collection, record.id, obj);
      else FinanzasData.add(collection, obj);
      close();
      this._refreshPanel();
      Notifications?.toast?.('Registro guardado');
    };
  },

  /* ── Paneles por submódulo ── */
  _panelDashboard() {
    const k = FinanzasData.getKpis();
    const emp = FinanzasData.empresa;
    return `
      ${this._header('Dashboard General de Finanzas', `${emp.razonSocial} · RFC ${emp.rfc} · ${emp.ciudad}, ${emp.estado}`,
        `<button class="fn-btn" data-action="export-excel"><i data-lucide="download"></i> Excel</button>
         <button class="fn-btn" data-action="export-pdf"><i data-lucide="file-text"></i> PDF</button>
         <button class="fn-btn fn-btn-primary" data-action="nuevo-ingreso"><i data-lucide="plus"></i> Nuevo Ingreso</button>`)}
      ${this._kpis([
        { label: 'Ventas 12 meses', value: FinanzasData._fmt(k.ventasAnuales), sub: 'Jun 2025 – May 2026', cls: 'accent' },
        { label: 'Efectivo Total', value: FinanzasData._fmt(k.efectivoTotal), sub: 'Cajas + Bancos', cls: 'success' },
        { label: 'Cuentas por Cobrar', value: FinanzasData._fmt(k.cxcTotal), cls: 'warning' },
        { label: 'Cuentas por Pagar', value: FinanzasData._fmt(k.cxpTotal), cls: 'danger' },
        { label: 'EBITDA', value: FinanzasData._fmt(k.ebitda), sub: 'Estimado anual', cls: 'success' },
        { label: 'Margen Neto', value: k.margenNeto.toFixed(1) + '%', cls: 'accent' },
        { label: 'Liquidez', value: k.liquidez.toFixed(2) + 'x', sub: 'Activo corriente / Pasivo', cls: 'success' },
        { label: 'IVA por Pagar', value: FinanzasData._fmt(k.ivaPorPagar), cls: 'warning' }
      ])}
      <div class="fn-chart-grid">
        ${this._chart('chart-ventas', 'line', [], [], { title: 'Ventas Mensuales' })}
        ${this._chart('chart-flujo', 'bar', [], [], { title: 'Flujo Operativo Mensual' })}
      </div>`;
  },

  _panelContabilidad() {
    const d = FinanzasData.data;
    const tabs = ['Catálogo de Cuentas', 'Pólizas Contables', 'Movimientos'];
    return `
      ${this._header('1. Contabilidad General', 'Catálogo · Pólizas · Movimientos contables',
        `<button class="fn-btn" data-action="export-excel">Exportar</button>`)}
      <div class="fn-tabs">${tabs.map((t, i) => `<button class="fn-tab ${this.contabTab === i ? 'active' : ''}">${t}</button>`).join('')}</div>
      ${this.contabTab === 0 ? `
        <div class="fn-card"><div class="fn-card-body">
          <ul class="fn-account-tree">${d.catalogoCuentas.map(c => `
            <li class="lvl-${c.nivel}">${c.id} — ${c.nombre} ${c.saldo != null ? `<span class="num" style="float:right">${FinanzasData._fmt(c.saldo)}</span>` : ''}</li>
          `).join('')}</ul>
        </div></div>` : ''}
      ${this.contabTab === 1 ? this._table('Pólizas Contables', [
        { label: 'ID', field: 'id' }, { label: 'Fecha', field: 'fecha' }, { label: 'Tipo', field: 'tipo' },
        { label: 'Concepto', field: 'concepto' }, { label: 'Debe', field: 'totalDebe', num: true, fmt: 'money' },
        { label: 'Haber', field: 'totalHaber', num: true, fmt: 'money' }, { label: 'Estatus', field: 'estatus', fmt: 'badge' }
      ], d.polizas, null) : ''}
      ${this.contabTab === 2 ? this._table('Movimientos Contables', [
        { label: 'Póliza', field: 'polizaId' }, { label: 'Fecha', field: 'fecha' }, { label: 'Cuenta', field: 'cuenta' },
        { label: 'Concepto', field: 'concepto' }, { label: 'Debe', field: 'debe', num: true, fmt: 'money' },
        { label: 'Haber', field: 'haber', num: true, fmt: 'money' }
      ], d.movimientosContables, null) : ''}`;
  },

  _panelCxC() {
    const d = FinanzasData.data;
    return `
      ${this._header('2. Cuentas por Cobrar', 'Clientes · Facturas · Cobranza',
        `<button class="fn-btn fn-btn-primary" data-action="nuevo-cliente"><i data-lucide="plus"></i> Nuevo Cliente</button>`)}
      ${this._kpis([
        { label: 'Total por Cobrar', value: FinanzasData._fmt(d.clientes.reduce((s, c) => s + c.saldo, 0)), cls: 'warning' },
        { label: 'Clientes Activos', value: d.clientes.length, cls: 'accent' },
        { label: 'Facturas Emitidas', value: d.facturasEmitidas.length, cls: 'success' }
      ])}
      ${this._table('Clientes', [
        { label: 'ID', field: 'id' }, { label: 'Nombre', field: 'nombre' }, { label: 'RFC', field: 'rfc' },
        { label: 'Contacto', field: 'contacto' }, { label: 'Límite', field: 'limiteCredito', num: true, fmt: 'money' },
        { label: 'Saldo', field: 'saldo', num: true, fmt: 'money' }
      ], d.clientes, 'clientes')}
      ${this._filters()}
      ${this._table('Facturas Emitidas', [
        { label: 'Folio', field: 'id' }, { label: 'Fecha', field: 'fecha' }, { label: 'Cliente', field: 'cliente' },
        { label: 'Subtotal', field: 'subtotal', num: true, fmt: 'money' }, { label: 'IVA', field: 'iva', num: true, fmt: 'money' },
        { label: 'Total', field: 'total', num: true, fmt: 'money' }, { label: 'Estatus', field: 'estatus', fmt: 'badge' }
      ], d.facturasEmitidas, null)}
      ${this._table('Cobranza — Pagos Recibidos', [
        { label: 'ID', field: 'id' }, { label: 'Fecha', field: 'fecha' }, { label: 'Factura', field: 'facturaId' },
        { label: 'Monto', field: 'monto', num: true, fmt: 'money' }, { label: 'Método', field: 'metodoPago' }
      ], d.cobros, null)}`;
  },

  _panelCxP() {
    const d = FinanzasData.data;
    return `
      ${this._header('3. Cuentas por Pagar', 'Proveedores · Facturas · Pagos',
        `<button class="fn-btn fn-btn-primary" data-action="nuevo-proveedor"><i data-lucide="plus"></i> Nuevo Proveedor</button>`)}
      ${this._kpis([
        { label: 'Total por Pagar', value: FinanzasData._fmt(d.proveedores.reduce((s, p) => s + p.saldo, 0)), cls: 'danger' },
        { label: 'Proveedores', value: d.proveedores.length, cls: 'accent' },
        { label: 'Compras 12 meses', value: FinanzasData._fmt(d.meta.totalCompras), cls: 'warning' }
      ])}
      ${this._table('Proveedores', [
        { label: 'ID', field: 'id' }, { label: 'Nombre', field: 'nombre' }, { label: 'RFC', field: 'rfc' },
        { label: 'Giro', field: 'giro' }, { label: 'Días Crédito', field: 'diasCredito', num: true },
        { label: 'Saldo', field: 'saldo', num: true, fmt: 'money' }
      ], d.proveedores, 'proveedores')}
      ${this._table('Facturas de Proveedores', [
        { label: 'Folio', field: 'id' }, { label: 'Fecha', field: 'fecha' }, { label: 'Proveedor', field: 'proveedor' },
        { label: 'Subtotal', field: 'subtotal', num: true, fmt: 'money' }, { label: 'IVA', field: 'iva', num: true, fmt: 'money' },
        { label: 'Total', field: 'total', num: true, fmt: 'money' }, { label: 'Estatus', field: 'estatus', fmt: 'badge' }
      ], d.facturasProveedor, null)}
      ${this._table('Pagos Realizados', [
        { label: 'ID', field: 'id' }, { label: 'Fecha', field: 'fecha' }, { label: 'Proveedor', field: 'proveedorId' },
        { label: 'Factura', field: 'facturaId' }, { label: 'Monto', field: 'monto', num: true, fmt: 'money' },
        { label: 'Método', field: 'metodoPago' }
      ], d.pagosProveedor, null)}`;
  },

  _panelTesoreria() {
    const d = FinanzasData.data;
    const efectivo = d.cajas.reduce((s, c) => s + c.saldo, 0);
    return `
      ${this._header('4. Tesorería', 'Cajas · Movimientos · Flujo de efectivo')}
      ${this._kpis([
        { label: 'Efectivo en Cajas', value: FinanzasData._fmt(efectivo), cls: 'success' },
        { label: 'Movimientos', value: d.movimientosTesoreria.length, cls: 'accent' },
        { label: 'Flujo Neto May', value: FinanzasData._fmt(d.flujoEfectivo[11]?.operacion || 0), sub: 'Último mes', cls: 'success' }
      ])}
      ${this._table('Cajas y Fondos', [
        { label: 'ID', field: 'id' }, { label: 'Nombre', field: 'nombre' }, { label: 'Responsable', field: 'responsable' },
        { label: 'Fondo Fijo', field: 'fondoFijo', num: true, fmt: 'money' }, { label: 'Saldo', field: 'saldo', num: true, fmt: 'money' }
      ], d.cajas, null)}
      ${this._table('Movimientos de Tesorería', [
        { label: 'ID', field: 'id' }, { label: 'Fecha', field: 'fecha' }, { label: 'Tipo', field: 'tipo' },
        { label: 'Concepto', field: 'concepto' }, { label: 'Monto', field: 'monto', num: true, fmt: 'money' },
        { label: 'Origen', field: 'origen' }, { label: 'Destino', field: 'destino' }, { label: 'Estatus', field: 'estatus', fmt: 'badge' }
      ], d.movimientosTesoreria, null)}
      ${this._chart('chart-flujo', 'bar', [], [], { title: 'Flujo de Efectivo Proyectado' })}`;
  },

  _panelPresupuestos() {
    const d = FinanzasData.data;
    const rows = d.presupuestos.flatMap(p => p.meses.map(m => ({
      id: p.id + '-' + m.mes, centroCosto: p.centroCosto, mes: m.mes,
      presupuesto: m.presupuesto, real: m.real, variacion: m.variacion.toFixed(1) + '%'
    })));
    return `
      ${this._header('5. Presupuestos', 'Seguimiento presupuestal vs real por centro de costo')}
      ${this._chart('chart-presup', 'bar', [], [], { title: 'Gasto Real por Centro de Costo' })}
      ${this._table('Seguimiento Presupuestal', [
        { label: 'Centro', field: 'centroCosto' }, { label: 'Mes', field: 'mes' },
        { label: 'Presupuesto', field: 'presupuesto', num: true, fmt: 'money' },
        { label: 'Real', field: 'real', num: true, fmt: 'money' }, { label: 'Variación', field: 'variacion' }
      ], rows, null)}`;
  },

  _panelCfdi() {
    const d = FinanzasData.data;
    return `
      ${this._header('6. Facturación Electrónica (CFDI)', 'Emisión y consulta de comprobantes fiscales')}
      ${this._kpis([
        { label: 'CFDIs Emitidos', value: d.cfdis.length, cls: 'accent' },
        { label: 'IVA Trasladado', value: FinanzasData._fmt(d.meta.ivaTrasladado), cls: 'warning' },
        { label: 'Vigentes', value: d.cfdis.filter(c => c.estatus === 'Vigente').length, cls: 'success' }
      ])}
      ${this._filters()}
      ${this._table('Comprobantes CFDI', [
        { label: 'Folio', field: 'id' }, { label: 'UUID', field: 'uuid' }, { label: 'Fecha', field: 'fecha' },
        { label: 'Receptor', field: 'receptor' }, { label: 'Subtotal', field: 'subtotal', num: true, fmt: 'money' },
        { label: 'IVA', field: 'iva', num: true, fmt: 'money' }, { label: 'Total', field: 'total', num: true, fmt: 'money' },
        { label: 'Estatus', field: 'estatus', fmt: 'badge' }
      ], d.cfdis, null)}`;
  },

  _panelActivos() {
    const d = FinanzasData.data;
    const totalNeto = d.activos.reduce((s, a) => s + a.valorNeto, 0);
    return `
      ${this._header('7. Activos Fijos', 'Catálogo y depreciaciones')}
      ${this._kpis([
        { label: 'Valor Neto Total', value: FinanzasData._fmt(totalNeto), cls: 'accent' },
        { label: 'Activos', value: d.activos.length, cls: 'success' },
        { label: 'Depreciación Acum.', value: FinanzasData._fmt(d.activos.reduce((s, a) => s + a.depreciacionAcum, 0)), cls: 'warning' }
      ])}
      ${this._table('Catálogo de Activos', [
        { label: 'ID', field: 'id' }, { label: 'Nombre', field: 'nombre' }, { label: 'Categoría', field: 'categoria' },
        { label: 'Adquisición', field: 'fechaAdq' }, { label: 'Costo', field: 'costo', num: true, fmt: 'money' },
        { label: 'Dep. Acum.', field: 'depreciacionAcum', num: true, fmt: 'money' },
        { label: 'Valor Neto', field: 'valorNeto', num: true, fmt: 'money' }, { label: 'Centro', field: 'centroCosto' }
      ], d.activos, null)}`;
  },

  _panelImpuestos() {
    const d = FinanzasData.data;
    return `
      ${this._header('8. Impuestos', 'IVA · ISR · Declaraciones')}
      ${this._kpis([
        { label: 'IVA Trasladado', value: FinanzasData._fmt(d.meta.ivaTrasladado), cls: 'warning' },
        { label: 'IVA Acreditable', value: FinanzasData._fmt(d.meta.ivaAcreditable), cls: 'success' },
        { label: 'IVA Neto por Pagar', value: FinanzasData._fmt(d.meta.ivaNeto), cls: 'danger' },
        { label: 'ISR Estimado Anual', value: FinanzasData._fmt(Math.round(d.meta.totalVentas * 0.02)), cls: 'accent' }
      ])}
      ${this._chart('chart-iva', 'bar', [], [], { title: 'Resumen IVA' })}
      ${this._table('Declaraciones (Simuladas)', [
        { label: 'ID', field: 'id' }, { label: 'Periodo', field: 'periodo' }, { label: 'Tipo', field: 'tipo' },
        { label: 'Monto', field: 'monto', num: true, fmt: 'money' }, { label: 'Presentación', field: 'fechaPresentacion' },
        { label: 'Estatus', field: 'estatus', fmt: 'badge' }
      ], d.declaraciones, null)}`;
  },

  _panelCostos() {
    const d = FinanzasData.data;
    return `
      ${this._header('9. Costos', 'Centros de costo · Costeo de platillos')}
      ${this._chart('chart-costos', 'bar', [], [], { title: 'Costo por Platillo' })}
      ${this._table('Costeo de Platillos / Servicios', [
        { label: 'Platillo', field: 'nombre' }, { label: 'Categoría', field: 'categoria' },
        { label: 'Mat. Directo', field: 'materialDirecto', num: true, fmt: 'money' },
        { label: 'Mano Obra', field: 'manoObra', num: true, fmt: 'money' },
        { label: 'Gtos. Indirectos', field: 'gastosIndirectos', num: true, fmt: 'money' },
        { label: 'Costo Total', field: 'costoTotal', num: true, fmt: 'money' },
        { label: 'Precio Venta', field: 'precioVenta', num: true, fmt: 'money' },
        { label: 'Margen %', field: 'margen', num: true }
      ], d.platillos, null)}`;
  },

  _panelBancos() {
    const d = FinanzasData.data;
    return `
      ${this._header('10. Gestión Bancaria', 'Cuentas · Movimientos · Conciliaciones')}
      ${this._kpis([
        { label: 'Saldo Bancario Total', value: FinanzasData._fmt(d.cuentasBancarias.reduce((s, b) => s + b.saldo, 0)), cls: 'success' },
        { label: 'Cuentas', value: d.cuentasBancarias.length, cls: 'accent' },
        { label: 'Conciliaciones Pend.', value: d.conciliaciones.filter(c => c.estatus !== 'Conciliada').length, cls: 'warning' }
      ])}
      ${this._table('Cuentas Bancarias', [
        { label: 'ID', field: 'id' }, { label: 'Banco', field: 'banco' }, { label: 'No. Cuenta', field: 'numero' },
        { label: 'CLABE', field: 'clabe' }, { label: 'Tipo', field: 'tipo' }, { label: 'Saldo', field: 'saldo', num: true, fmt: 'money' }
      ], d.cuentasBancarias, null)}
      ${this._table('Movimientos Bancarios', [
        { label: 'ID', field: 'id' }, { label: 'Fecha', field: 'fecha' }, { label: 'Cuenta', field: 'cuentaId' },
        { label: 'Tipo', field: 'tipo' }, { label: 'Concepto', field: 'concepto' },
        { label: 'Monto', field: 'monto', num: true, fmt: 'money' }, { label: 'Conciliado', field: 'conciliado', fmt: 'badge' }
      ], d.movimientosBancarios.map(m => ({ ...m, conciliado: m.conciliado ? 'Sí' : 'No' })), null)}
      ${this._table('Conciliaciones Bancarias', [
        { label: 'ID', field: 'id' }, { label: 'Cuenta', field: 'cuentaId' }, { label: 'Periodo', field: 'periodo' },
        { label: 'Saldo Libros', field: 'saldoLibros', num: true, fmt: 'money' }, { label: 'Saldo Banco', field: 'saldoBanco', num: true, fmt: 'money' },
        { label: 'Diferencia', field: 'diferencia', num: true, fmt: 'money' }, { label: 'Estatus', field: 'estatus', fmt: 'badge' }
      ], d.conciliaciones, null)}`;
  },

  _panelIngresos() {
    const d = FinanzasData.data;
    const total = d.ingresos.reduce((s, i) => s + i.monto, 0);
    return `
      ${this._header('11. Gestión de Ingresos', 'Registro y clasificación de ingresos',
        `<button class="fn-btn fn-btn-primary" data-action="nuevo-ingreso"><i data-lucide="plus"></i> Nuevo Ingreso</button>`)}
      ${this._kpis([{ label: 'Ingresos Totales', value: FinanzasData._fmt(total), cls: 'success' }, { label: 'Registros', value: d.ingresos.length, cls: 'accent' }])}
      ${this._filters()}
      ${this._table('Registro de Ingresos', [
        { label: 'ID', field: 'id' }, { label: 'Fecha', field: 'fecha' }, { label: 'Categoría', field: 'categoria' },
        { label: 'Subcategoría', field: 'subcategoria' }, { label: 'Centro Costo', field: 'centroCosto' },
        { label: 'Monto', field: 'monto', num: true, fmt: 'money' }, { label: 'Método', field: 'metodoPago' },
        { label: 'Estatus', field: 'estatus', fmt: 'badge' }
      ], d.ingresos, 'ingresos')}`;
  },

  _panelEgresos() {
    const d = FinanzasData.data;
    const total = d.egresos.reduce((s, e) => s + e.monto, 0);
    return `
      ${this._header('12. Gestión de Egresos', 'Registro de gastos y flujo de autorizaciones',
        `<button class="fn-btn fn-btn-primary" data-action="nuevo-egreso"><i data-lucide="plus"></i> Nuevo Gasto</button>`)}
      ${this._kpis([{ label: 'Egresos Totales', value: FinanzasData._fmt(total), cls: 'danger' }, { label: 'Registros', value: d.egresos.length, cls: 'accent' }])}
      ${this._filters()}
      ${this._table('Registro de Gastos', [
        { label: 'ID', field: 'id' }, { label: 'Fecha', field: 'fecha' }, { label: 'Categoría', field: 'categoria' },
        { label: 'Subcategoría', field: 'subcategoria' }, { label: 'Centro', field: 'centroCosto' },
        { label: 'Monto', field: 'monto', num: true, fmt: 'money' }, { label: 'Proveedor', field: 'proveedor' },
        { label: 'Autorizado', field: 'autorizadoPor' }, { label: 'Estatus', field: 'estatus', fmt: 'badge' }
      ], d.egresos, 'egresos')}`;
  },

  _panelViaticos() {
    const d = FinanzasData.data;
    return `
      ${this._header('13. Viáticos y Gastos de Viaje', 'Solicitudes · Comprobaciones · Reembolsos',
        `<button class="fn-btn fn-btn-primary" data-action="nuevo-viatico"><i data-lucide="plus"></i> Nueva Solicitud</button>`)}
      ${this._table('Solicitudes de Viáticos', [
        { label: 'ID', field: 'id' }, { label: 'Solicitante', field: 'solicitante' }, { label: 'Destino', field: 'destino' },
        { label: 'Inicio', field: 'fechaInicio' }, { label: 'Fin', field: 'fechaFin' },
        { label: 'Solicitado', field: 'montoSolicitado', num: true, fmt: 'money' },
        { label: 'Comprobado', field: 'montoComprobado', num: true, fmt: 'money' },
        { label: 'Reembolso', field: 'reembolso', num: true, fmt: 'money' }, { label: 'Estatus', field: 'estatus', fmt: 'badge' }
      ], d.viaticos, 'viaticos')}`;
  },

  _panelCobranza() {
    const ck = FinanzasData.getCollectionKpis();
    const d = FinanzasData.data;
    return `
      ${this._header('14. Gestión de Cobranza', 'Seguimiento de morosos e indicadores')}
      ${this._kpis([
        { label: 'Cartera Vencida', value: FinanzasData._fmt(ck.totalPendiente), cls: 'danger' },
        { label: 'Facturas Pendientes', value: ck.facturasPendientes, cls: 'warning' },
        { label: 'DSO Promedio', value: ck.dso + ' días', cls: 'accent' },
        { label: 'Clientes Morosos', value: ck.morosos, cls: 'danger' }
      ])}
      ${this._table('Clientes Morosos', [
        { label: 'Cliente', field: 'nombre' }, { label: 'RFC', field: 'rfc' }, { label: 'Saldo', field: 'saldo', num: true, fmt: 'money' },
        { label: 'Días Mora', field: 'diasMora', num: true }, { label: 'Facturas', field: 'facturasPendientes', num: true },
        { label: 'Gestor', field: 'gestor' }, { label: 'Último Contacto', field: 'ultimoContacto' }
      ], d.cobranzaMorosos, null)}`;
  },

  _panelPlaneacion() {
    const d = FinanzasData.data;
    return `
      ${this._header('15. Planeación Financiera', 'Escenarios Optimista · Realista · Pesimista')}
      <div class="fn-chart-grid">
        ${this._chart('chart-esc-real', 'line', [], [], { title: 'Escenario Realista' })}
        ${this._chart('chart-esc-opt', 'line', [], [], { title: 'Escenario Optimista' })}
        ${this._chart('chart-esc-pes', 'line', [], [], { title: 'Escenario Pesimista' })}
      </div>
      ${this._table('Forecast — Escenario Realista', [
        { label: 'Mes', field: 'mes' }, { label: 'Ingresos', field: 'ingresos', num: true, fmt: 'money' },
        { label: 'Egresos', field: 'egresos', num: true, fmt: 'money' },
        { label: 'Neto', field: 'neto', num: true, fmt: 'money' }
      ], d.escenarios.realista.map(e => ({ ...e, neto: e.ingresos - e.egresos, mes: e.mes })), null)}`;
  },

  _panelBI() {
    const k = FinanzasData.getKpis();
    return `
      ${this._header('16. Business Intelligence Financiero', 'KPIs · Tendencias · Análisis')}
      ${this._kpis([
        { label: 'ROI', value: k.roi.toFixed(1) + '%', cls: 'success' },
        { label: 'ROE', value: k.roe.toFixed(1) + '%', cls: 'accent' },
        { label: 'EBITDA', value: FinanzasData._fmt(k.ebitda), cls: 'success' },
        { label: 'Endeudamiento', value: k.endeudamiento.toFixed(1) + '%', cls: 'warning' },
        { label: 'Liquidez', value: k.liquidez.toFixed(2) + 'x', cls: 'success' },
        { label: 'Margen Neto', value: k.margenNeto.toFixed(1) + '%', cls: 'accent' }
      ])}
      <div class="fn-chart-grid">
        ${this._chart('chart-bi-1', 'doughnut', [], [], { title: 'Mix de Ventas' })}
        ${this._chart('chart-bi-2', 'bar', [], [], { title: 'Tendencia Semestral' })}
      </div>`;
  },

  _panelAuditoria() {
    const d = FinanzasData.data;
    return `
      ${this._header('17. Auditoría y Cumplimiento', 'Bitácora · Checklist fiscal',
        `<button class="fn-btn" data-action="reset-data">Restaurar Datos</button>`)}
      ${this._table('Checklist de Cumplimiento', [
        { label: 'Requisito', field: 'requisito' }, { label: 'Cumple', field: 'cumple', fmt: 'badge' },
        { label: 'Evidencia', field: 'evidencia' }
      ], d.checklist.map(c => ({ ...c, cumple: c.cumple ? 'Sí' : 'No' })), null)}
      ${this._table('Bitácora de Movimientos', [
        { label: 'Fecha', field: 'fecha' }, { label: 'Usuario', field: 'usuario' },
        { label: 'Acción', field: 'accion' }, { label: 'Entidad', field: 'entidad' }, { label: 'Detalle', field: 'detalle' }
      ], d.auditoria, null)}`;
  },

  _panelInversiones() {
    const d = FinanzasData.data;
    return `
      ${this._header('18. Gestión de Inversiones', 'Portafolio de inversiones')}
      ${this._kpis([
        { label: 'Portafolio Activo', value: FinanzasData._fmt(d.inversiones.filter(i => i.estatus === 'Activo').reduce((s, i) => s + i.monto, 0)), cls: 'success' },
        { label: 'Rendimiento Est.', value: FinanzasData._fmt(d.inversiones.reduce((s, i) => s + i.rendimiento, 0)), cls: 'accent' }
      ])}
      ${this._table('Inversiones', [
        { label: 'ID', field: 'id' }, { label: 'Instrumento', field: 'instrumento' }, { label: 'Monto', field: 'monto', num: true, fmt: 'money' },
        { label: 'Tasa %', field: 'tasa', num: true }, { label: 'Inicio', field: 'fechaInicio' }, { label: 'Vencimiento', field: 'vencimiento' },
        { label: 'Rendimiento', field: 'rendimiento', num: true, fmt: 'money' }, { label: 'Estatus', field: 'estatus', fmt: 'badge' }
      ], d.inversiones, null)}`;
  },

  _panelMultiempresa() {
    const d = FinanzasData.data;
    const consol = {
      ingresos: d.empresasGrupo.reduce((s, e) => s + e.ingresos, 0),
      activos: d.empresasGrupo.reduce((s, e) => s + e.activos, 0),
      pasivos: d.empresasGrupo.reduce((s, e) => s + e.pasivos, 0)
    };
    return `
      ${this._header('19. Multiempresa y Consolidación', 'Grupo corporativo — 3 empresas demo')}
      ${this._kpis([
        { label: 'Ingresos Consolidados', value: FinanzasData._fmt(consol.ingresos), cls: 'success' },
        { label: 'Activos Consolidados', value: FinanzasData._fmt(consol.activos), cls: 'accent' },
        { label: 'Pasivos Consolidados', value: FinanzasData._fmt(consol.pasivos), cls: 'warning' }
      ])}
      ${this._table('Empresas del Grupo', [
        { label: 'ID', field: 'id' }, { label: 'Empresa', field: 'nombre' }, { label: 'RFC', field: 'rfc' },
        { label: 'Participación %', field: 'participacion', num: true }, { label: 'Ingresos', field: 'ingresos', num: true, fmt: 'money' },
        { label: 'Activos', field: 'activos', num: true, fmt: 'money' }, { label: 'Pasivos', field: 'pasivos', num: true, fmt: 'money' }
      ], d.empresasGrupo, null)}`;
  },

  _panelDeuda() {
    const d = FinanzasData.data;
    return `
      ${this._header('20. Financiamiento y Deuda', 'Créditos · Préstamos · Amortizaciones')}
      ${this._kpis([
        { label: 'Deuda Total', value: FinanzasData._fmt(d.creditos.reduce((s, c) => s + c.saldoActual, 0)), cls: 'danger' },
        { label: 'Pago Mensual Total', value: FinanzasData._fmt(d.creditos.reduce((s, c) => s + c.pagoMensual, 0)), cls: 'warning' },
        { label: 'Créditos Activos', value: d.creditos.length, cls: 'accent' }
      ])}
      ${this._table('Créditos y Préstamos', [
        { label: 'ID', field: 'id' }, { label: 'Institución', field: 'institucion' }, { label: 'Tipo', field: 'tipo' },
        { label: 'Monto Original', field: 'montoOriginal', num: true, fmt: 'money' }, { label: 'Saldo Actual', field: 'saldoActual', num: true, fmt: 'money' },
        { label: 'Tasa %', field: 'tasaAnual', num: true }, { label: 'Plazo (meses)', field: 'plazoMeses', num: true },
        { label: 'Pago Mensual', field: 'pagoMensual', num: true, fmt: 'money' }
      ], d.creditos, null)}
      ${this._table('Tabla de Amortización — Banorte', [
        { label: 'Periodo', field: 'periodo', num: true }, { label: 'Mes', field: 'mes' },
        { label: 'Pago', field: 'pago', num: true, fmt: 'money' }, { label: 'Capital', field: 'capital', num: true, fmt: 'money' },
        { label: 'Interés', field: 'interes', num: true, fmt: 'money' }, { label: 'Saldo', field: 'saldoRestante', num: true, fmt: 'money' }
      ], d.amortizacion, null)}`;
  }
};

window.FinanzasModule = FinanzasModule;