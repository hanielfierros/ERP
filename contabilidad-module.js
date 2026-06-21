/* Contabilidad General V10 — 22 Menús Empresariales */
const ContabilidadModule = {
  route: 'contabilidad',
  subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', tipo: 'Todos', fechaDesde: '', fechaHasta: '' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc',
  mayorCuenta: '1102', balanzaPeriodo: '2026-05', tabIdx: 0,
  _chartInst: {},

  _subId(route) {
    if (route === 'contabilidad') return 'dashboard';
    return route.replace('contabilidad-', '');
  },

  render(route) {
    ContabilidadData.init();
    this.route = route || 'contabilidad';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;

    area.innerHTML = `
      <div class="contabilidad-module">
        <aside class="contabilidad-sidebar">${this._nav()}</aside>
        <div class="contabilidad-main" id="contabilidad-main">${this._panel()}</div>
      </div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const cfg = ContabilidadData.data?.configuracion;
    const groups = {};
    ContabilidadData.MENUS.forEach(m => { (groups[m.group] ||= []).push(m); });
    return `
      <div class="contabilidad-sidebar-header">
        <h2>📒 Contabilidad General</h2>
        <p>${cfg?.empresa || 'El Sabor Norteño'} · V10</p>
      </div>
      ${Object.entries(groups).map(([g, items]) => `
        <div class="contabilidad-nav-group">
          <div class="contabilidad-nav-title">${g}</div>
          ${items.map(s => `
            <a href="#contabilidad${s.id === 'dashboard' ? '' : '-' + s.id}" class="contabilidad-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
              <i data-lucide="${s.icon}"></i>${s.label}
            </a>`).join('')}
        </div>`).join('')}`;
  },

  _roleBar() {
    const u = ContabilidadData.CURRENT_USER;
    const roles = Object.entries(ContabilidadData.ROLES);
    return `<div class="ct-role-bar">
      <span>Rol activo:</span>
      <select id="ct-rol-select">${roles.map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--ct-muted)">IP: ${u.ip} · Usuario: ${u.nombre}</span>
    </div>`;
  },

  _header(title, desc, actions = '') {
    return `<div class="ct-header"><div><h1>${title}</h1><p>${desc}</p></div><div class="ct-actions">${actions}</div></div>`;
  },

  _kpis(cards) {
    return `<div class="ct-kpi-grid">${cards.map(k => `
      <div class="ct-kpi ${k.cls || ''}"><div class="ct-kpi-label">${k.label}</div>
      <div class="ct-kpi-value">${k.value}</div>${k.sub ? `<div class="ct-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`;
  },

  _badge(s) {
    const m = { contabilizada: 'green', conciliada: 'green', activo: 'green', abierto: 'blue', aprobada: 'blue', borrador: 'yellow', en_proceso: 'yellow', cerrado: 'gray', cancelada: 'red', eliminado: 'red' };
    return `<span class="ct-badge ct-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },

  _filters(extra = '') {
    const f = this.filters;
    return `<div class="ct-filters">
      <div class="ct-filter"><label>Buscar</label><input class="ct-fi" data-f="search" value="${f.search}" placeholder="Buscar…"></div>
      <div class="ct-filter"><label>Estatus</label><select class="ct-fi" data-f="estatus">${['Todos','contabilizada','borrador','aprobada','cancelada','abierto','cerrado','activo'].map(s=>`<option ${f.estatus===s?'selected':''}>${s}</option>`).join('')}</select></div>
      <div class="ct-filter"><label>Tipo</label><select class="ct-fi" data-f="tipo">${['Todos','Ingreso','Egreso','Diario','Ajuste','Cierre','Apertura','Reclasificación'].map(s=>`<option ${f.tipo===s?'selected':''}>${s}</option>`).join('')}</select></div>
      <div class="ct-filter"><label>Desde</label><input type="date" class="ct-fi" data-f="fechaDesde" value="${f.fechaDesde}"></div>
      <div class="ct-filter"><label>Hasta</label><input type="date" class="ct-fi" data-f="fechaHasta" value="${f.fechaHasta}"></div>${extra}
    </div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => {
      const va = a[f], vb = b[f];
      return typeof va === 'number' ? (va - vb) * d : String(va || '').localeCompare(String(vb || '')) * d;
    });
  },

  _table(title, cols, rows, collection, actions = '') {
    const filtered = ContabilidadData.filter(this._sort(rows.filter(r => !r.deleted_at)), this.filters);
    const { rows: pr, page, pages, total } = ContabilidadData.paginate(filtered, this.page, this.pageSize);
    const ths = cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}${this.sortField === c.f ? (this.sortDir === 'asc' ? ' ▲' : ' ▼') : ''}</th>`).join('');
    const trs = pr.map(r => `<tr>
      ${cols.map(c => { let v = r[c.f]; if (c.money) v = ContabilidadData._fmt(v); if (c.badge) v = this._badge(v); return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`; }).join('')}
      ${collection ? `<td>${actions || `<button class="ct-btn ct-btn-sm" data-act="edit" data-t="${collection}" data-id="${r.id}">Editar</button>
        <button class="ct-btn ct-btn-sm" data-act="del" data-t="${collection}" data-id="${r.id}">Eliminar</button>`}</td>` : ''}
    </tr>`).join('');
    return `<div class="ct-card"><div class="ct-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--ct-muted)">${total} registros</span></div>
      <div class="ct-table-wrap"><table class="ct-table"><thead><tr>${ths}${collection ? '<th>Acciones</th>' : ''}</tr></thead>
      <tbody>${trs || '<tr><td colspan="99">Sin registros</td></tr>'}</tbody></table></div>
      <div class="ct-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="ct-btn ct-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="ct-btn ct-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) {
    return `<div class="ct-chart-box"><h3>${title}</h3><div class="ct-chart-canvas"><canvas id="${id}"></canvas></div></div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(),
      catalogo: () => this._pCatalogo(),
      clasificacion: () => this._pClasificacion(),
      polizas: () => this._pPolizas(),
      movimientos: () => this._pMovimientos(),
      'centros-costo': () => this._pCentrosCosto(),
      departamentos: () => this._pDepartamentos(),
      ejercicios: () => this._pEjercicios(),
      periodos: () => this._pPeriodos(),
      'asientos-auto': () => this._pAsientosAuto(),
      diario: () => this._pDiario(),
      mayor: () => this._pMayor(),
      balanza: () => this._pBalanza(),
      resultados: () => this._pResultados(),
      balance: () => this._pBalance(),
      flujo: () => this._pFlujo(),
      consolidacion: () => this._pConsolidacion(),
      conciliaciones: () => this._pConciliaciones(),
      auditoria: () => this._pAuditoria(),
      config: () => this._pConfig(),
      reportes: () => this._pReportes(),
      bitacora: () => this._pBitacora()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.contabilidad-nav-item').forEach(el => {
      el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'contabilidad' : 'contabilidad-' + el.dataset.sub); };
    });
    area.querySelectorAll('[data-act]').forEach(el => el.onclick = () => this._action(el.dataset.act, el.dataset));
    area.querySelectorAll('[data-action]').forEach(el => el.onclick = () => this._action(el.dataset.action, el.dataset));
    area.querySelectorAll('.ct-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => {
      const f = el.dataset.sort;
      if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
      else { this.sortField = f; this.sortDir = 'asc'; }
      this._refresh();
    });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.ct-tab').forEach((el, i) => el.onclick = () => { this.tabIdx = i; this._refresh(); });
    area.querySelector('#ct-rol-select')?.addEventListener('change', e => {
      ContabilidadData.CURRENT_USER.rol = e.target.value;
      Notifications?.toast?.('Rol: ' + ContabilidadData.ROLES[e.target.value].label);
      this._refresh();
    });
    area.querySelector('#ct-mayor-cuenta')?.addEventListener('change', e => { this.mayorCuenta = e.target.value; this._refresh(); });
    area.querySelector('#ct-balanza-periodo')?.addEventListener('change', e => { this.balanzaPeriodo = e.target.value; this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('contabilidad-main');
    if (!main) return;
    Object.values(this._chartInst).forEach(c => c.destroy?.());
    this._chartInst = {};
    main.innerHTML = this._panel();
    this._bind(document.getElementById('content-area'));
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _action(act, ds) {
    if (act === 'export') return Notifications?.toast?.(`Exportando ${ds.fmt}…`);
    if (act === 'reset') { if (confirm('¿Restaurar datos semilla?')) { ContabilidadData.reset(); this.render(this.route); } return; }
    if (act === 'nueva-poliza') return this._modalPoliza();
    if (act === 'nueva-cuenta') return this._modalCuenta();
    if (act === 'nuevo-cc') return this._modalSimple('centros_costo', { codigo: '', nombre: '', responsable: '', presupuesto_anual: 0 });
    if (act === 'aprobar1' || act === 'aprobar2') {
      const r = ContabilidadData.aprobarPoliza(ds.id, act === 'aprobar1' ? 1 : 2);
      Notifications?.toast?.(r.error || 'Póliza aprobada'); this._refresh();
    }
    if (act === 'cancelar-pol') {
      const m = prompt('Motivo de cancelación:'); if (m) { ContabilidadData.cancelarPoliza(ds.id, m); this._refresh(); }
    }
    if (act === 'cerrar-per') { ContabilidadData.cerrarPeriodo(ds.id); this._refresh(); }
    if (act === 'reabrir-per') { ContabilidadData.reabrirPeriodo(ds.id); this._refresh(); }
    if (act === 'ver-mayor') { this.mayorCuenta = ds.codigo; Router.navigate('contabilidad-mayor'); }
    if (act === 'edit') this._modalEdit(ds.t, ContabilidadData.data[ds.t].find(x => x.id === ds.id));
    if (act === 'del') { if (confirm('¿Eliminar?')) { ContabilidadData.crudDelete(ds.t, ds.id); this._refresh(); } }
    if (act === 'toggle-regla') {
      const r = ContabilidadData.data.asientos_automaticos.find(x => x.id === ds.id);
      ContabilidadData.crudUpdate('asientos_automaticos', ds.id, { activo: !r.activo });
      this._refresh();
    }
  },

  _modalSimple(table, defaults, fields) {
    const defs = fields || Object.keys(defaults).map(k => ({ key: k, label: k, type: typeof defaults[k] === 'number' ? 'number' : 'text' }));
    const ov = document.createElement('div'); ov.className = 'ct-modal-overlay';
    ov.innerHTML = `<div class="ct-modal"><div class="ct-modal-head"><h2>Nuevo registro</h2><button class="ct-btn ct-btn-sm" id="ct-x">✕</button></div>
      <div class="ct-modal-body"><form id="ct-f">${defs.map(d => `<div class="ct-form-group"><label>${d.label}</label>
        <input name="${d.key}" type="${d.type || 'text'}" value="${defaults[d.key] ?? ''}"></div>`).join('')}</form></div>
      <div class="ct-modal-foot"><button class="ct-btn" id="ct-c">Cancelar</button><button class="ct-btn ct-btn-primary" id="ct-s">Guardar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#ct-x').onclick = ov.querySelector('#ct-c').onclick = close;
    ov.onclick = e => { if (e.target === ov) close(); };
    ov.querySelector('#ct-s').onclick = () => {
      const fd = new FormData(ov.querySelector('#ct-f')), obj = {};
      defs.forEach(d => { obj[d.key] = d.type === 'number' ? parseFloat(fd.get(d.key)) || 0 : fd.get(d.key); });
      const r = ContabilidadData.crudAdd(table, obj);
      Notifications?.toast?.(r.error || 'Guardado'); close(); this._refresh();
    };
  },

  _modalCuenta() {
    this._modalSimple('catalogo_cuentas', { codigo: '', nombre: '', nivel: 3, padre_id: 'CTA-1100', tipo: 'Activo', naturaleza: 'Deudora', rubro: 'Activo Circulante', requiere_cc: false, saldo: 0 },
      [{ key: 'codigo', label: 'Código' }, { key: 'nombre', label: 'Nombre' }, { key: 'nivel', label: 'Nivel', type: 'number' },
       { key: 'tipo', label: 'Tipo' }, { key: 'naturaleza', label: 'Naturaleza' }, { key: 'rubro', label: 'Rubro' }]);
  },

  _modalPoliza() {
    const periodoAbierto = ContabilidadData.data.periodos_contables.find(p => p.estatus === 'abierto');
    const ov = document.createElement('div'); ov.className = 'ct-modal-overlay';
    ov.innerHTML = `<div class="ct-modal"><div class="ct-modal-head"><h2>Nueva Póliza Contable</h2><button class="ct-btn ct-btn-sm" id="ct-x">✕</button></div>
      <div class="ct-modal-body">
        <div class="ct-form-group"><label>Tipo</label><select id="mp-tipo"><option>Ingreso</option><option>Egreso</option><option>Diario</option><option>Ajuste</option></select></div>
        <div class="ct-form-group"><label>Fecha</label><input type="date" id="mp-fecha" value="${new Date().toISOString().slice(0, 10)}"></div>
        <div class="ct-form-group"><label>Concepto</label><textarea id="mp-concepto" rows="2"></textarea></div>
        <div class="ct-form-group"><label>Periodo</label><input id="mp-periodo" value="${periodoAbierto?.id || 'PER-2026-05'}" readonly></div>
        <p style="font-size:12px;color:var(--ct-muted)">Movimiento demo: Debe Caja $10,000 · Haber Ventas $10,000</p>
      </div>
      <div class="ct-modal-foot"><button class="ct-btn" id="ct-c">Cancelar</button><button class="ct-btn ct-btn-primary" id="ct-s">Guardar Póliza</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#ct-x').onclick = ov.querySelector('#ct-c').onclick = close;
    ov.querySelector('#ct-s').onclick = () => {
      const pol = { tipo: ov.querySelector('#mp-tipo').value, fecha: ov.querySelector('#mp-fecha').value, concepto: ov.querySelector('#mp-concepto').value || 'Póliza manual', periodo_id: ov.querySelector('#mp-periodo').value, departamento_id: 'DEP-001' };
      const movs = [{ cuenta_codigo: '1101', centro_costo_id: 'CC-001', debe: 10000, haber: 0, concepto: pol.concepto, fecha: pol.fecha }, { cuenta_codigo: '4100', centro_costo_id: 'CC-001', debe: 0, haber: 10000, concepto: pol.concepto, fecha: pol.fecha }];
      const r = ContabilidadData.addPoliza(pol, movs);
      Notifications?.toast?.(r.error || 'Póliza creada — pendiente aprobación');
      close(); this._refresh();
    };
  },

  _modalEdit(table, record) {
    if (!record) return;
    const keys = Object.keys(record).filter(k => !['id', 'created_at', 'updated_at', 'created_by', 'updated_by', 'deleted_at'].includes(k));
    const defs = keys.slice(0, 8).map(k => ({ key: k, label: k, type: typeof record[k] === 'number' ? 'number' : 'text' }));
    const ov = document.createElement('div'); ov.className = 'ct-modal-overlay';
    ov.innerHTML = `<div class="ct-modal"><div class="ct-modal-head"><h2>Editar registro</h2><button class="ct-btn ct-btn-sm" id="ct-x">✕</button></div>
      <div class="ct-modal-body"><form id="ct-f">${defs.map(d => `<div class="ct-form-group"><label>${d.label}</label>
        <input name="${d.key}" type="${d.type || 'text'}" value="${record[d.key] ?? ''}"></div>`).join('')}</form></div>
      <div class="ct-modal-foot"><button class="ct-btn" id="ct-c">Cancelar</button><button class="ct-btn ct-btn-primary" id="ct-s">Guardar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#ct-x').onclick = ov.querySelector('#ct-c').onclick = close;
    ov.querySelector('#ct-s').onclick = () => {
      const fd = new FormData(ov.querySelector('#ct-f')), obj = {};
      defs.forEach(d => { obj[d.key] = d.type === 'number' ? parseFloat(fd.get(d.key)) || 0 : fd.get(d.key); });
      const r = ContabilidadData.crudUpdate(table, record.id, obj);
      Notifications?.toast?.(r.error || 'Actualizado'); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const d = ContabilidadData.data;
    const months = d.meta.months.map(m => m.slice(5) + '/' + m.slice(2, 4));
    const cfgs = {
      'ct-chart-ventas': { type: 'line', labels: months, data: d.meta.ventas, label: 'Ventas', color: '#1e40af' },
      'ct-chart-util': { type: 'bar', labels: ['Ingresos', 'Costos', 'Gastos', 'Utilidad'], data: [d.meta.totalIngresos, d.meta.totalCostos, d.meta.totalGastos, d.meta.utilidad], label: 'ER', color: '#3b82f6' },
      'ct-chart-polizas': { type: 'doughnut', labels: ['Contabilizadas', 'Borrador', 'Canceladas'], data: [
        d.polizas.filter(p => p.estatus_poliza === 'contabilizada').length,
        d.polizas.filter(p => p.estatus_poliza === 'borrador').length,
        d.polizas.filter(p => p.estatus_poliza === 'cancelada').length
      ]},
      'ct-chart-balanza': { type: 'bar', labels: ['Activo', 'Pasivo', 'Capital'], data: (() => { const b = ContabilidadData.getBalanceGeneral(); return [b.activo.total, b.pasivo.total, b.capital.total]; })(), color: '#1e40af' }
    };
    document.querySelectorAll('.ct-chart-canvas canvas').forEach(cv => {
      const c = cfgs[cv.id]; if (!c) return;
      const ctx = cv.getContext('2d');
      if (c.type === 'doughnut') {
        this._chartInst[cv.id] = new Chart(ctx, { type: 'doughnut', data: { labels: c.labels, datasets: [{ data: c.data, backgroundColor: ['#1e40af', '#f59e0b', '#ef4444'] }] }, options: { responsive: true, maintainAspectRatio: false } });
      } else {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type, data: { labels: c.labels, datasets: [{ label: c.label, data: c.data, borderColor: c.color, backgroundColor: c.type === 'bar' ? c.color + '99' : 'transparent', fill: false, tension: 0.3 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      }
    });
  },

  /* ── 22 PANELES ── */
  _pDashboard() {
    const k = ContabilidadData.getKpis(), er = ContabilidadData.getEstadoResultados();
    return `${this._roleBar()}
      ${this._header('Dashboard Contable', 'KPIs en tiempo real · NIF · SAT',
        `<button class="ct-btn" data-action="export" data-fmt="PDF">PDF</button>
         <button class="ct-btn ct-btn-primary" data-action="nueva-poliza">+ Nueva Póliza</button>`)}
      ${this._kpis([
        { label: 'Activo Total', value: ContabilidadData._fmt(k.activo_total), cls: 'ok' },
        { label: 'Utilidad Neta', value: ContabilidadData._fmt(k.utilidad_neta), sub: 'Margen ' + er.margen_neto.toFixed(1) + '%', cls: 'ok' },
        { label: 'Pólizas Mayo 2026', value: k.polizas_mes, cls: '' },
        { label: 'Pendientes Aprobación', value: k.polizas_pendientes, cls: 'warn' },
        { label: 'Cuentas Activas', value: k.cuentas_activas, cls: '' },
        { label: 'Periodo Actual', value: k.periodo_actual.replace('PER-', ''), cls: '' }
      ])}
      <div class="ct-chart-grid">
        ${this._chart('ct-chart-ventas', 'Tendencia Ventas 12 meses')}
        ${this._chart('ct-chart-util', 'Estado de Resultados Resumido')}
        ${this._chart('ct-chart-polizas', 'Pólizas por Estatus')}
      </div>`;
  },

  _pCatalogo() {
    const d = ContabilidadData.data;
    return `${this._roleBar()}${this._header('Catálogo de Cuentas', 'Plan de cuentas jerárquico Nivel 1–5 · NIF',
      `<button class="ct-btn" data-action="export" data-fmt="Excel">Excel</button>
       <button class="ct-btn ct-btn-primary" data-action="nueva-cuenta">+ Nueva Cuenta</button>`)}
      ${this._filters()}${this._table('Plan de Cuentas', [
        { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' }, { l: 'Nivel', f: 'nivel', num: true },
        { l: 'Tipo', f: 'tipo' }, { l: 'Naturaleza', f: 'naturaleza' }, { l: 'Rubro', f: 'rubro' },
        { l: 'Req. CC', f: 'requiere_cc' }, { l: 'Saldo', f: 'saldo', num: true, money: true }
      ], d.catalogo_cuentas, 'catalogo_cuentas')}`;
  },

  _pClasificacion() {
    const rubros = [...new Set(ContabilidadData.data.catalogo_cuentas.map(c => c.rubro))];
    return `${this._roleBar()}${this._header('Clasificación Contable', 'Vista por rubros contables')}
      <div class="ct-rubro-grid">${rubros.map(r => {
        const cuentas = ContabilidadData.data.catalogo_cuentas.filter(c => c.rubro === r && c.nivel >= 2 && !c.deleted_at);
        const total = cuentas.reduce((s, c) => s + Math.abs(c.saldo || 0), 0);
        return `<div class="ct-rubro-card"><h4>${r}</h4>
          ${cuentas.slice(0, 6).map(c => `<div class="ct-fin-line"><span>${c.codigo} ${c.nombre}</span><span>${ContabilidadData._fmt(c.saldo)}</span></div>`).join('')}
          <div class="ct-fin-total"><span>Subtotal</span><span>${ContabilidadData._fmt(total)}</span></div></div>`;
      }).join('')}</div>`;
  },

  _pPolizas() {
    const d = ContabilidadData.data;
    const acts = (r) => `${r.estatus_poliza === 'borrador' || r.estatus_poliza === 'aprobada' ? `<button class="ct-btn ct-btn-sm" data-act="aprobar1" data-id="${r.id}">Aprobar N1</button><button class="ct-btn ct-btn-sm" data-act="aprobar2" data-id="${r.id}">Aprobar N2</button>` : ''}
      <button class="ct-btn ct-btn-sm" data-act="cancelar-pol" data-id="${r.id}">Cancelar</button>`;
    let html = `${this._roleBar()}${this._header('Pólizas Contables', 'Ingreso · Egreso · Diario · Ajuste · Cierre · Apertura · Reclasificación',
      `<button class="ct-btn" data-action="export" data-fmt="Excel">Excel</button>
       <button class="ct-btn ct-btn-primary" data-action="nueva-poliza">+ Nueva Póliza</button>`)}
      ${this._filters()}`;
    const filtered = ContabilidadData.filter(this._sort(d.polizas.filter(p => !p.deleted_at)), this.filters);
    const { rows: pr, page, pages, total } = ContabilidadData.paginate(filtered, this.page, this.pageSize);
    html += `<div class="ct-card"><div class="ct-card-head">Pólizas · ${total} registros</div><div class="ct-table-wrap"><table class="ct-table"><thead><tr>
      <th>Número</th><th>Fecha</th><th>Tipo</th><th>Concepto</th><th>Debe</th><th>Haber</th><th>Estatus</th><th>Origen</th><th>Acciones</th></tr></thead><tbody>
      ${pr.map(r => `<tr><td>${r.numero}</td><td>${r.fecha}</td><td>${r.tipo}</td><td>${r.concepto}</td>
        <td class="num">${ContabilidadData._fmt(r.total_debe)}</td><td class="num">${ContabilidadData._fmt(r.total_haber)}</td>
        <td>${this._badge(r.estatus_poliza)}</td><td>${r.origen}</td><td>${acts(r)}</td></tr>`).join('')}
      </tbody></table></div><div class="ct-pagination"><span>Pág. ${page}/${pages}</span></div></div>`;
    return html;
  },

  _pMovimientos() {
    const movs = ContabilidadData.data.poliza_movimientos.map(m => ({
      ...m, poliza_num: ContabilidadData.data.polizas.find(p => p.id === m.poliza_id)?.numero
    }));
    return `${this._roleBar()}${this._header('Movimientos Contables', 'Consulta avanzada con filtros y exportación',
      `<button class="ct-btn" data-action="export" data-fmt="CSV">CSV</button>`)}
      ${this._filters()}${this._table('Movimientos', [
        { l: 'Póliza', f: 'poliza_num' }, { l: 'Fecha', f: 'fecha' }, { l: 'Cuenta', f: 'cuenta_codigo' },
        { l: 'Concepto', f: 'concepto' }, { l: 'Debe', f: 'debe', num: true, money: true },
        { l: 'Haber', f: 'haber', num: true, money: true }, { l: 'CC', f: 'centro_costo_id' }
      ], movs, null)}`;
  },

  _pCentrosCosto() {
    return `${this._roleBar()}${this._header('Centros de Costos', 'CRUD + presupuesto anual',
      `<button class="ct-btn ct-btn-primary" data-action="nuevo-cc">+ Nuevo Centro</button>`)}
      ${this._table('Centros de Costo', [
        { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' }, { l: 'Responsable', f: 'responsable' },
        { l: 'Presupuesto Anual', f: 'presupuesto_anual', num: true, money: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ContabilidadData.data.centros_costo, 'centros_costo')}`;
  },

  _pDepartamentos() {
    return `${this._roleBar()}${this._header('Departamentos', 'Estructura organizacional')}
      ${this._table('Departamentos', [
        { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' }, { l: 'Director', f: 'director' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ContabilidadData.data.departamentos, 'departamentos')}`;
  },

  _pEjercicios() {
    return `${this._roleBar()}${this._header('Ejercicios Fiscales', 'Apertura y cierre de ejercicios')}
      ${this._table('Ejercicios', [
        { l: 'ID', f: 'id' }, { l: 'Año', f: 'anio', num: true }, { l: 'Inicio', f: 'fecha_inicio' }, { l: 'Fin', f: 'fecha_fin' },
        { l: 'Estatus', f: 'estatus_contable', badge: true }
      ], ContabilidadData.data.ejercicios_fiscales, null)}`;
  },

  _pPeriodos() {
    const acts = r => r.estatus === 'abierto'
      ? `<button class="ct-btn ct-btn-sm" data-act="cerrar-per" data-id="${r.id}">Cerrar</button>`
      : `<button class="ct-btn ct-btn-sm" data-act="reabrir-per" data-id="${r.id}">Reabrir</button>`;
    let h = `${this._roleBar()}${this._header('Periodos Contables', 'Abrir · Cerrar · Reabrir · Bloquear movimientos')}`;
    const rows = ContabilidadData.data.periodos_contables;
    h += `<div class="ct-card"><div class="ct-card-head">12 Periodos</div><div class="ct-table-wrap"><table class="ct-table"><thead><tr>
      <th>Periodo</th><th>Nombre</th><th>Estatus</th><th>Bloqueado</th><th>Cierre</th><th>Acciones</th></tr></thead><tbody>
      ${rows.map(r => `<tr><td>${r.periodo}</td><td>${r.nombre}</td><td>${this._badge(r.estatus)}</td>
        <td>${r.bloqueado ? 'Sí' : 'No'}</td><td>${r.fecha_cierre || '—'}</td><td>${acts(r)}</td></tr>`).join('')}
      </tbody></table></div></div>`;
    return h;
  },

  _pAsientosAuto() {
    const acts = r => `<button class="ct-btn ct-btn-sm" data-act="toggle-regla" data-id="${r.id}">${r.activo ? 'Desactivar' : 'Activar'}</button>`;
    let h = `${this._roleBar()}${this._header('Asientos Automáticos', 'Reglas de integración Ventas · Compras · Nómina · Bancos · Inventarios')}`;
    h += `<div class="ct-card"><div class="ct-table-wrap"><table class="ct-table"><thead><tr>
      <th>Módulo</th><th>Evento</th><th>Debe</th><th>Haber</th><th>Descripción</th><th>Activo</th><th>Acciones</th></tr></thead><tbody>
      ${ContabilidadData.data.asientos_automaticos.map(r => `<tr><td>${r.modulo_origen}</td><td>${r.evento}</td>
        <td>${r.cuenta_debe}</td><td>${r.cuenta_haber}</td><td>${r.descripcion}</td>
        <td>${r.activo ? '✓' : '—'}</td><td>${acts(r)}</td></tr>`).join('')}
      </tbody></table></div></div>`;
    return h;
  },

  _pDiario() {
    const diario = ContabilidadData.data.polizas.filter(p => p.estatus_poliza === 'contabilizada').flatMap(p => {
      const movs = ContabilidadData.data.poliza_movimientos.filter(m => m.poliza_id === p.id);
      return movs.map(m => ({ ...m, poliza: p.numero, tipo: p.tipo }));
    });
    return `${this._roleBar()}${this._header('Diario General', 'Registro cronológico de operaciones')}
      ${this._filters()}${this._table('Diario General', [
        { l: 'Fecha', f: 'fecha' }, { l: 'Póliza', f: 'poliza' }, { l: 'Tipo', f: 'tipo' },
        { l: 'Cuenta', f: 'cuenta_codigo' }, { l: 'Debe', f: 'debe', num: true, money: true },
        { l: 'Haber', f: 'haber', num: true, money: true }, { l: 'Concepto', f: 'concepto' }
      ], diario, null)}`;
  },

  _pMayor() {
    const cuentas = ContabilidadData.data.catalogo_cuentas.filter(c => c.nivel >= 3);
    const mayor = ContabilidadData.getMayor(this.mayorCuenta);
    return `${this._roleBar()}${this._header('Libro Mayor', 'Consulta por cuenta con saldos acumulados')}
      <div class="ct-filters"><div class="ct-filter"><label>Cuenta</label>
        <select id="ct-mayor-cuenta">${cuentas.map(c => `<option value="${c.codigo}" ${c.codigo === this.mayorCuenta ? 'selected' : ''}>${c.codigo} — ${c.nombre}</option>`).join('')}</select></div></div>
      ${this._table('Movimientos — Cuenta ' + this.mayorCuenta, [
        { l: 'Fecha', f: 'fecha' }, { l: 'Póliza', f: 'poliza' }, { l: 'Debe', f: 'debe', num: true, money: true },
        { l: 'Haber', f: 'haber', num: true, money: true }, { l: 'Saldo Acum.', f: 'saldo_acumulado', num: true, money: true },
        { l: 'Concepto', f: 'concepto' }
      ], mayor, null)}`;
  },

  _pBalanza() {
    const bal = ContabilidadData.getBalanza(this.balanzaPeriodo);
    return `${this._roleBar()}${this._header('Balanza de Comprobación', 'Mensual · Trimestral · Anual')}
      <div class="ct-filters"><div class="ct-filter"><label>Periodo</label>
        <select id="ct-balanza-periodo">${ContabilidadData.data.meta.months.map(m => `<option value="${m}" ${m === this.balanzaPeriodo ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
        <button class="ct-btn" data-action="export" data-fmt="Excel">Exportar</button></div>
      ${this._chart('ct-chart-balanza', 'Resumen Activo / Pasivo / Capital')}
      ${this._table('Balanza de Comprobación', [
        { l: 'Código', f: 'codigo' }, { l: 'Cuenta', f: 'nombre' },
        { l: 'Saldo Inicial', f: 'saldo_inicial', num: true, money: true }, { l: 'Cargos', f: 'cargos', num: true, money: true },
        { l: 'Abonos', f: 'abonos', num: true, money: true }, { l: 'Saldo Final', f: 'saldo_final', num: true, money: true }
      ], bal, null)}`;
  },

  _pResultados() {
    const er = ContabilidadData.getEstadoResultados();
    return `${this._roleBar()}${this._header('Estado de Resultados', 'Generación automática NIF',
      `<button class="ct-btn" data-action="export" data-fmt="PDF">PDF</button>`)}
      <div class="ct-fin-report"><div class="ct-fin-section"><h3>Ingresos</h3>
        ${er.ingresos.map(i => `<div class="ct-fin-line"><span>${i.concepto}</span><span>${ContabilidadData._fmt(i.monto)}</span></div>`).join('')}
        <div class="ct-fin-total"><span>Total Ingresos</span><span>${ContabilidadData._fmt(ContabilidadData.data.meta.totalIngresos)}</span></div></div>
        <div class="ct-fin-section"><h3>Costos y Gastos</h3>
        ${er.costos.concat(er.gastos).map(i => `<div class="ct-fin-line"><span>${i.concepto}</span><span>${ContabilidadData._fmt(i.monto)}</span></div>`).join('')}
        <div class="ct-fin-line"><span>Utilidad Bruta</span><span>${ContabilidadData._fmt(er.utilidad_bruta)} (${(er.margen_bruto || 0).toFixed?.(1) || er.margen_bruto}%)</span></div>
        <div class="ct-fin-line"><span>Utilidad Operativa</span><span>${ContabilidadData._fmt(er.utilidad_operativa)}</span></div>
        <div class="ct-fin-line"><span>ISR</span><span>${ContabilidadData._fmt(er.isr)}</span></div>
        <div class="ct-fin-total"><span>Utilidad Neta</span><span>${ContabilidadData._fmt(er.utilidad_neta)} (${er.margen_neto.toFixed(1)}%)</span></div></div></div>`;
  },

  _pBalance() {
    const b = ContabilidadData.getBalanceGeneral();
    return `${this._roleBar()}${this._header('Balance General', 'Clasificación NIF · ' + (Math.abs(b.ecuacion) < 1 ? '✓ Cuadrado' : 'Δ ' + ContabilidadData._fmt(b.ecuacion)),
      `<button class="ct-btn" data-action="export" data-fmt="PDF">PDF</button>`)}
      <div class="ct-fin-report">
        <div class="ct-fin-section"><h3>ACTIVO</h3>
          <div class="ct-fin-line"><span>Circulante</span><span>${ContabilidadData._fmt(b.activo.circulante)}</span></div>
          <div class="ct-fin-line"><span>Fijo</span><span>${ContabilidadData._fmt(b.activo.fijo)}</span></div>
          <div class="ct-fin-total"><span>Total Activo</span><span>${ContabilidadData._fmt(b.activo.total)}</span></div></div>
        <div class="ct-fin-section"><h3>PASIVO + CAPITAL</h3>
          <div class="ct-fin-line"><span>Pasivo Corto Plazo</span><span>${ContabilidadData._fmt(b.pasivo.corto_plazo)}</span></div>
          <div class="ct-fin-line"><span>Pasivo Largo Plazo</span><span>${ContabilidadData._fmt(b.pasivo.largo_plazo)}</span></div>
          <div class="ct-fin-line"><span>Capital Social</span><span>${ContabilidadData._fmt(b.capital.social)}</span></div>
          <div class="ct-fin-line"><span>Utilidades</span><span>${ContabilidadData._fmt(b.capital.utilidades)}</span></div>
          <div class="ct-fin-total"><span>Total P + C</span><span>${ContabilidadData._fmt(b.pasivo.total + b.capital.total)}</span></div></div></div>`;
  },

  _pFlujo() {
    const f = ContabilidadData.getFlujoEfectivo();
    return `${this._roleBar()}${this._header('Flujo de Efectivo', 'Método Directo e Indirecto (simulado)')}
      <div class="ct-tabs"><button class="ct-tab ${this.tabIdx === 0 ? 'active' : ''}">Directo</button><button class="ct-tab ${this.tabIdx === 1 ? 'active' : ''}">Indirecto</button></div>
      ${this.tabIdx === 0 ? `<div class="ct-card"><div class="ct-card-body">
        <div class="ct-fin-line"><span>Actividades de Operación</span><span>${ContabilidadData._fmt(f.directo.operacion)}</span></div>
        <div class="ct-fin-line"><span>Actividades de Inversión</span><span>${ContabilidadData._fmt(f.directo.inversion)}</span></div>
        <div class="ct-fin-line"><span>Actividades de Financiamiento</span><span>${ContabilidadData._fmt(f.directo.financiamiento)}</span></div>
        <div class="ct-fin-total"><span>Flujo Neto</span><span>${ContabilidadData._fmt(f.directo.neto)}</span></div></div></div>` :
        `<div class="ct-card"><div class="ct-card-body">
        <div class="ct-fin-line"><span>Utilidad Neta</span><span>${ContabilidadData._fmt(f.indirecto.utilidad)}</span></div>
        <div class="ct-fin-line"><span>+ Depreciación</span><span>${ContabilidadData._fmt(f.indirecto.depreciacion)}</span></div>
        <div class="ct-fin-line"><span>± Cambio CxC</span><span>${ContabilidadData._fmt(f.indirecto.cambio_cxc)}</span></div>
        <div class="ct-fin-line"><span>± Cambio CxP</span><span>${ContabilidadData._fmt(f.indirecto.cambio_cxp)}</span></div>
        <div class="ct-fin-total"><span>Flujo Neto</span><span>${ContabilidadData._fmt(f.indirecto.neto)}</span></div></div></div>`}`;
  },

  _pConsolidacion() {
    return `${this._roleBar()}${this._header('Consolidación Financiera', 'Grupo corporativo — 3 empresas')}
      ${this._table('Empresas', [
        { l: 'Empresa', f: 'nombre' }, { l: 'RFC', f: 'rfc' }, { l: 'Part. %', f: 'participacion', num: true },
        { l: 'Ingresos', f: 'ingresos', num: true, money: true }, { l: 'Activos', f: 'activos', num: true, money: true },
        { l: 'Pasivos', f: 'pasivos', num: true, money: true }, { l: 'Utilidad', f: 'utilidad', num: true, money: true }
      ], ContabilidadData.data.empresas_consolidacion, null)}`;
  },

  _pConciliaciones() {
    return `${this._roleBar()}${this._header('Conciliaciones', 'Bancaria y contable')}
      ${this._table('Conciliaciones', [
        { l: 'Tipo', f: 'tipo' }, { l: 'Cuenta', f: 'cuenta' }, { l: 'Periodo', f: 'periodo' },
        { l: 'Libros', f: 'saldo_libros', num: true, money: true }, { l: 'Banco/Ext.', f: 'saldo_banco', num: true, money: true },
        { l: 'Diferencia', f: 'diferencia', num: true, money: true }, { l: 'Partidas', f: 'partidas', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], ContabilidadData.data.conciliaciones, null)}`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría Contable', 'Bitácora con filtros y exportación de evidencias',
      `<button class="ct-btn" data-action="export" data-fmt="CSV">Exportar</button>`)}
      ${this._filters()}${this._table('Bitácora de Auditoría', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'IP', f: 'ip' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], ContabilidadData.data.auditoria, null)}`;
  },

  _pConfig() {
    const c = ContabilidadData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración Contable', 'Parámetros generales · NIF · SAT · Integración')}
      <div class="ct-card"><div class="ct-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'created_by', 'updated_by', 'deleted_at'].includes(k)).map(([k, v]) =>
          `<div class="ct-fin-line"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
      </div></div>`;
  },

  _pReportes() {
    const reps = ['Balanza de Comprobación', 'Estado de Resultados', 'Balance General', 'Flujo de Efectivo', 'Libro Mayor', 'Diario General', 'Auxiliar de Cuentas', 'Razones Financieras', 'Comparativo Anual', 'Comparativo Mensual', 'KPIs Contables', 'Exportación SAT'];
    return `${this._roleBar()}${this._header('Reportes Contables', 'PDF · Excel · CSV')}
      <div class="ct-rubro-grid">${reps.map(r => `
        <div class="ct-rubro-card" style="cursor:pointer" data-action="export" data-fmt="PDF">
          <h4>📄 ${r}</h4>
          <p style="font-size:12px;color:var(--ct-muted);margin:8px 0 0">PDF · Excel · CSV</p>
          <button class="ct-btn ct-btn-sm" style="margin-top:8px" data-action="export" data-fmt="PDF">Generar</button>
        </div>`).join('')}</div>`;
  },

  _pBitacora() {
    return `${this._roleBar()}${this._header('Bitácora de Cambios', 'Historial detallado de modificaciones',
      `<button class="ct-btn" data-action="reset">Restaurar Datos</button>`)}
      ${this._filters()}${this._table('Bitácora', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' }, { l: 'IP', f: 'ip' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }
      ], ContabilidadData.data.bitacora_cambios, null)}`;
  }
};

// Fix ROUTES init — MENUS available at parse time via lazy getter
Object.defineProperty(ContabilidadModule, 'ROUTES', {
  get() {
    return ['contabilidad'].concat(
      (ContabilidadData.MENUS || []).filter(m => m.id !== 'dashboard').map(m => 'contabilidad-' + m.id)
    );
  }
});

ContabilidadModule.isContabilidadRoute = function (r) {
  return r === 'contabilidad' || (r && r.startsWith('contabilidad-'));
};

window.ContabilidadModule = ContabilidadModule;