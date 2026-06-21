/* Tesorería V11 — 23 Menús · Cash Management Corporativo */
const TesoreriaModule = {
  route: 'tesoreria',
  subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', tipo: 'Todos', fechaDesde: '', fechaHasta: '' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  _chartInst: {},

  _subId(route) { return route === 'tesoreria' ? 'dashboard' : route.replace('tesoreria-', ''); },

  isTesoreriaRoute(r) { return r === 'tesoreria' || (r && r.startsWith('tesoreria-')); },

  render(route) {
    TesoreriaData.init();
    this.route = route || 'tesoreria';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="tesoreria-module">
      <aside class="tesoreria-sidebar">${this._nav()}</aside>
      <div class="tesoreria-main" id="tesoreria-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._mountCharts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const groups = {};
    TesoreriaData.MENUS.forEach(m => { (groups[m.group] ||= []).push(m); });
    return `<div class="tesoreria-sidebar-header"><h2>🏦 Tesorería</h2><p>${TesoreriaData.data?.meta?.empresa || 'El Sabor Norteño'} · V11</p></div>
      ${Object.entries(groups).map(([g, items]) => `<div class="tesoreria-nav-group"><div class="tesoreria-nav-title">${g}</div>
        ${items.map(s => `<a href="#tesoreria${s.id === 'dashboard' ? '' : '-' + s.id}" class="tesoreria-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = TesoreriaData.CURRENT_USER;
    return `<div class="ts-role-bar"><span>Rol:</span>
      <select id="ts-rol">${Object.entries(TesoreriaData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--ts-muted)">${u.nombre} · IP ${u.ip} · ${u.sesion?.slice(0, 12)}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="ts-header"><div><h1>${t}</h1><p>${d}</p></div><div class="ts-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="ts-kpi-grid">${c.map(k => `<div class="ts-kpi ${k.cls || ''}"><div class="ts-kpi-label">${k.label}</div><div class="ts-kpi-value">${k.value}</div>${k.sub ? `<div class="ts-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },
  _badge(s) { const m = { confirmado: 'green', ejecutada: 'green', conciliada: 'green', pagado: 'green', cobrado: 'green', liquidado: 'green', activa: 'blue', abierta: 'blue', vigente: 'blue', programado: 'yellow', autorizado: 'blue', pendiente: 'yellow', pendiente_aprobacion: 'yellow', en_proceso: 'yellow', emitido: 'gray', entregado: 'blue', rechazada: 'red', cancelado: 'red', alta: 'red', media: 'yellow', baja: 'blue' }; return `<span class="ts-badge ts-badge-${m[s] || 'gray'}">${s || '—'}</span>`; },

  _filters(ex = '') {
    const f = this.filters;
    return `<div class="ts-filters">
      <div class="ts-filter"><label>Buscar</label><input class="ts-fi" data-f="search" value="${f.search}"></div>
      <div class="ts-filter"><label>Estatus</label><select class="ts-fi" data-f="estatus">${['Todos','pendiente','programado','autorizado','pagado','ejecutada','conciliada','activa','vigente','confirmado'].map(s=>`<option ${f.estatus===s?'selected':''}>${s}</option>`).join('')}</select></div>
      <div class="ts-filter"><label>Tipo</label><select class="ts-fi" data-f="tipo">${['Todos','Ingreso','Egreso','Depósito','Retiro','Transferencia'].map(s=>`<option ${f.tipo===s?'selected':''}>${s}</option>`).join('')}</select></div>
      <div class="ts-filter"><label>Desde</label><input type="date" class="ts-fi" data-f="fechaDesde" value="${f.fechaDesde}"></div>
      <div class="ts-filter"><label>Hasta</label><input type="date" class="ts-fi" data-f="fechaHasta" value="${f.fechaHasta}"></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll) {
    const filtered = TesoreriaData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = TesoreriaData.paginate(filtered, this.page, this.pageSize);
    return `<div class="ts-card"><div class="ts-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--ts-muted)">${total} registros</span></div>
      <div class="ts-table-wrap"><table class="ts-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${coll ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr>${cols.map(c => { let v = r[c.f]; if (c.money) v = TesoreriaData._fmt(v); if (c.badge) v = this._badge(v); return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`; }).join('')}
      ${coll ? `<td><button class="ts-btn ts-btn-sm" data-act="edit" data-t="${coll}" data-id="${r.id}">Editar</button>
        <button class="ts-btn ts-btn-sm" data-act="del" data-t="${coll}" data-id="${r.id}">Eliminar</button></td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="ts-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="ts-btn ts-btn-sm" data-pg="${page-1}" ${page<=1?'disabled':''}>Ant.</button>
        <button class="ts-btn ts-btn-sm" data-pg="${page+1}" ${page>=pages?'disabled':''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="ts-chart-box"><h3>${title}</h3><div class="ts-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), cajas: () => this._pCajas(), 'cuentas-bancarias': () => this._pBancos(),
      'movimientos-caja': () => this._pMovCaja(), 'movimientos-bancarios': () => this._pMovBanco(),
      ingresos: () => this._pIngresos(), egresos: () => this._pEgresos(), transferencias: () => this._pTransferencias(),
      'programacion-pagos': () => this._pProgPagos(), 'programacion-cobros': () => this._pProgCobros(),
      'flujo-efectivo': () => this._pFlujo(), 'posicion-diaria': () => this._pPosicion(),
      conciliaciones: () => this._pConciliaciones(), 'fondos-fijos': () => this._pFondosFijos(),
      anticipos: () => this._pAnticipos(), cheques: () => this._pCheques(), inversiones: () => this._pInversiones(),
      creditos: () => this._pCreditos(), alertas: () => this._pAlertas(), autorizaciones: () => this._pAutorizaciones(),
      reportes: () => this._pReportes(), auditoria: () => this._pAuditoria(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.tesoreria-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'tesoreria' : 'tesoreria-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = () => this._action(el.dataset.act || el.dataset.action, el.dataset));
    area.querySelectorAll('.ts-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'asc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.ts-tab').forEach((el, i) => el.onclick = () => { this.tabIdx = i; this._refresh(); });
    area.querySelector('#ts-rol')?.addEventListener('change', e => { TesoreriaData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + TesoreriaData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('tesoreria-main');
    if (!main) return;
    Object.values(this._chartInst).forEach(c => c.destroy?.());
    this._chartInst = {};
    main.innerHTML = this._panel();
    this._bind(document.getElementById('content-area'));
    this._mountCharts();
    if (window.lucide) lucide.createIcons();
  },

  _action(act, ds) {
    if (act === 'export') return Notifications?.toast?.(`Exportando ${ds.fmt}…`);
    if (act === 'reset') { if (confirm('¿Restaurar datos?')) { TesoreriaData.reset(); this.render(this.route); } return; }
    if (act === 'nueva-transferencia') return this._modalTransferencia();
    if (act === 'nuevo-ingreso') return this._modalSimple('ingresos_tesoreria', { fecha: new Date().toISOString().slice(0, 10), origen: 'Manual', cliente: '', monto: 0, iva: 0, total: 0, forma_pago: 'Efectivo', cuenta_destino: 'BAN-001', estatus: 'confirmado', integracion: 'Manual' });
    if (act === 'nuevo-egreso') return this._modalSimple('egresos_tesoreria', { fecha: new Date().toISOString().slice(0, 10), categoria: 'Gasto Operativo', beneficiario: '', monto: 0, forma_pago: 'Transferencia', cuenta_origen: 'BAN-001', estatus: 'pendiente', integracion: 'Manual' });
    if (act === 'import-csv') return Notifications?.toast?.('Importando estado de cuenta CSV…');
    if (act === 'aprobar-aut') { TesoreriaData.aprobarAutorizacion(ds.id); Notifications?.toast?.('Autorización procesada'); this._refresh(); }
    if (act === 'marcar-alerta') { TesoreriaData.crudUpdate('alertas', ds.id, { leida: true }); this._refresh(); }
    if (act === 'edit') this._modalEdit(ds.t, TesoreriaData.data[ds.t]?.find(x => x.id === ds.id));
    if (act === 'del') { if (confirm('¿Eliminar?')) { TesoreriaData.crudDelete(ds.t, ds.id); this._refresh(); } }
  },

  _modalSimple(table, defaults) {
    const defs = Object.keys(defaults).map(k => ({ key: k, label: k.replace(/_/g, ' '), type: typeof defaults[k] === 'number' ? 'number' : 'text' }));
    const ov = document.createElement('div'); ov.className = 'ts-modal-overlay';
    ov.innerHTML = `<div class="ts-modal"><div class="ts-modal-head"><h2>Nuevo registro</h2><button class="ts-btn ts-btn-sm" id="tsx">✕</button></div>
      <div class="ts-modal-body"><form id="tsf">${defs.map(d => `<div class="ts-form-group"><label>${d.label}</label><input name="${d.key}" type="${d.type}" value="${defaults[d.key] ?? ''}"></div>`).join('')}</form></div>
      <div class="ts-modal-foot"><button class="ts-btn" id="tsc">Cancelar</button><button class="ts-btn ts-btn-primary" id="tss">Guardar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#tsx').onclick = ov.querySelector('#tsc').onclick = close;
    ov.querySelector('#tss').onclick = () => {
      const fd = new FormData(ov.querySelector('#tsf')), obj = {};
      defs.forEach(d => { obj[d.key] = d.type === 'number' ? parseFloat(fd.get(d.key)) || 0 : fd.get(d.key); });
      if (table === 'ingresos_tesoreria') obj.total = obj.monto + obj.iva;
      const r = TesoreriaData.crudAdd(table, obj);
      Notifications?.toast?.(r.error || 'Guardado'); close(); this._refresh();
    };
  },

  _modalTransferencia() {
    const ov = document.createElement('div'); ov.className = 'ts-modal-overlay';
    ov.innerHTML = `<div class="ts-modal"><div class="ts-modal-head"><h2>Transferencia Interna</h2><button class="ts-btn ts-btn-sm" id="tsx">✕</button></div>
      <div class="ts-modal-body">
        <div class="ts-form-group"><label>Origen</label><select id="t-origen"><option value="caja:CAJ-001">Caja General</option><option value="banco:BAN-001">Banorte</option><option value="banco:BAN-002">BBVA</option></select></div>
        <div class="ts-form-group"><label>Destino</label><select id="t-destino"><option value="banco:BAN-001">Banorte</option><option value="banco:BAN-002">BBVA</option><option value="caja:CAJ-001">Caja General</option></select></div>
        <div class="ts-form-group"><label>Monto</label><input type="number" id="t-monto" value="10000"></div>
        <div class="ts-form-group"><label>Concepto</label><input id="t-concepto" value="Transferencia interna"></div>
      </div>
      <div class="ts-modal-foot"><button class="ts-btn" id="tsc">Cancelar</button><button class="ts-btn ts-btn-primary" id="tss">Ejecutar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#tsx').onclick = ov.querySelector('#tsc').onclick = close;
    ov.querySelector('#tss').onclick = () => {
      const [ot, oi] = ov.querySelector('#t-origen').value.split(':');
      const [dt, di] = ov.querySelector('#t-destino').value.split(':');
      const r = TesoreriaData.addTransferencia({ fecha: new Date().toISOString().slice(0, 10), tipo: 'Transferencia', origen_tipo: ot, origen_id: oi, destino_tipo: dt, destino_id: di, monto: parseFloat(ov.querySelector('#t-monto').value), concepto: ov.querySelector('#t-concepto').value });
      Notifications?.toast?.(r.error || (r.item?.estatus === 'pendiente_aprobacion' ? 'Pendiente de aprobación' : 'Transferencia ejecutada'));
      close(); this._refresh();
    };
  },

  _modalEdit(table, record) {
    if (!record) return;
    this._modalSimple(table, record);
  },

  _mountCharts() {
    if (!window.Chart) return;
    const d = TesoreriaData.data;
    const months = d.meta.months.map(m => m.slice(5) + '/' + m.slice(2, 4));
    const cfgs = {
      'ts-chart-flujo': { type: 'line', labels: months, data: d.flujo_efectivo.map(f => f.neto), label: 'Flujo Neto', color: '#047857' },
      'ts-chart-ing-egr': { type: 'bar', labels: months.slice(-6), datasets: [
        { label: 'Ingresos', data: d.flujo_efectivo.slice(-6).map(f => f.ingresos), color: '#047857' },
        { label: 'Egresos', data: d.flujo_efectivo.slice(-6).map(f => f.egresos), color: '#dc2626' }
      ]},
      'ts-chart-liquidez': { type: 'doughnut', labels: ['Cajas', 'Bancos', 'Inversiones'], data: [
        d.cajas.reduce((s, c) => s + c.saldo, 0),
        d.cuentas_bancarias.reduce((s, b) => s + b.saldo, 0),
        d.inversiones_temporales.filter(i => i.estatus === 'activa').reduce((s, i) => s + i.monto, 0)
      ]},
      'ts-chart-posicion': { type: 'bar', labels: ['Disponible', 'Comprometida', 'Cobros Esp.', 'Pagos Pend.'], data: (() => {
        const p = d.posicion_diaria; return [p.liquidez_disponible, p.liquidez_comprometida, p.cobros_esperados_hoy, d.programacion_pagos.filter(x => x.estatus !== 'pagado').reduce((s, x) => s + x.monto, 0)];
      })(), color: '#047857' }
    };
    document.querySelectorAll('.ts-chart-canvas canvas').forEach(cv => {
      const c = cfgs[cv.id]; if (!c) return;
      const ctx = cv.getContext('2d');
      if (c.type === 'doughnut') {
        this._chartInst[cv.id] = new Chart(ctx, { type: 'doughnut', data: { labels: c.labels, datasets: [{ data: c.data, backgroundColor: ['#047857', '#3b82f6', '#f59e0b'] }] }, options: { responsive: true, maintainAspectRatio: false } });
      } else if (c.datasets) {
        this._chartInst[cv.id] = new Chart(ctx, { type: 'bar', data: { labels: c.labels, datasets: c.datasets.map(ds => ({ label: ds.label, data: ds.data, backgroundColor: ds.color + '99' })) }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      } else {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type, data: { labels: c.labels, datasets: [{ label: c.label, data: c.data, borderColor: c.color, backgroundColor: c.type === 'bar' ? c.color + '99' : 'transparent', tension: 0.3, fill: false }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      }
    });
  },

  _pDashboard() {
    const k = TesoreriaData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard de Tesorería', 'Cash Management · Tiempo real · El Sabor Norteño',
      `<button class="ts-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="ts-btn ts-btn-primary" data-action="nueva-transferencia">+ Transferencia</button>`)}
      ${this._kpis([
        { label: 'Saldo Total Disponible', value: TesoreriaData._fmt(k.saldo_total), cls: 'ok' },
        { label: 'Saldo Bancario', value: TesoreriaData._fmt(k.saldo_bancario), sub: '3 cuentas', cls: '' },
        { label: 'Saldo en Cajas', value: TesoreriaData._fmt(k.saldo_cajas), sub: '3 cajas', cls: '' },
        { label: 'Cobros Pendientes', value: TesoreriaData._fmt(k.cobros_pendientes), cls: 'warn' },
        { label: 'Pagos Pendientes', value: TesoreriaData._fmt(k.pagos_pendientes), cls: 'alert' },
        { label: 'Flujo Neto Mes', value: TesoreriaData._fmt(k.flujo_neto_mes), sub: 'May 2026', cls: 'ok' },
        { label: 'Liquidez', value: k.liquidez.toFixed(2) + 'x', cls: 'ok' },
        { label: 'Capital de Trabajo', value: TesoreriaData._fmt(k.capital_trabajo), cls: '' },
        { label: 'Inversiones Activas', value: TesoreriaData._fmt(k.inversiones_activas), cls: '' },
        { label: 'Créditos Activos', value: TesoreriaData._fmt(k.creditos_activos), cls: 'warn' },
        { label: 'Alertas', value: k.alertas_sin_leer, sub: 'sin leer', cls: k.alertas_sin_leer ? 'alert' : 'ok' }
      ])}
      <div class="ts-chart-grid">
        ${this._chart('ts-chart-flujo', 'Flujo Neto Mensual (12 meses)')}
        ${this._chart('ts-chart-liquidez', 'Composición de Liquidez')}
        ${this._chart('ts-chart-ing-egr', 'Ingresos vs Egresos (6 meses)')}
      </div>`;
  },

  _pCajas() {
    const d = TesoreriaData.data;
    return `${this._roleBar()}${this._header('Cajas', 'Operativas · Administrativas · Apertura · Cierre · Arqueo')}
      <div class="ts-cards-grid">${d.cajas.map(c => `<div class="ts-entity-card"><h4>${c.nombre}</h4>
        <div class="ts-entity-line"><span>${c.tipo} · ${c.codigo}</span><span>${this._badge(c.estatus_caja)}</span></div>
        <div class="ts-entity-saldo">${TesoreriaData._fmt(c.saldo)}</div>
        <div class="ts-entity-line"><span>Fondo apertura</span><span>${TesoreriaData._fmt(c.fondo_apertura)}</span></div>
        <div class="ts-entity-line"><span>Responsable</span><span>${c.responsable}</span></div>
        <div class="ts-entity-line"><span>Último arqueo</span><span>${c.ultimo_arqueo}</span></div></div>`).join('')}</div>
      ${this._table('Detalle de Cajas', [
        { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' }, { l: 'Tipo', f: 'tipo' }, { l: 'Saldo', f: 'saldo', num: true, money: true },
        { l: 'Límite', f: 'limite_max', num: true, money: true }, { l: 'Estatus', f: 'estatus_caja', badge: true }
      ], d.cajas, 'cajas')}`;
  },

  _pBancos() {
    const d = TesoreriaData.data;
    return `${this._roleBar()}${this._header('Cuentas Bancarias', 'Integración simulada · Importación estados de cuenta',
      `<button class="ts-btn" data-action="import-csv">Importar CSV</button>`)}
      <div class="ts-cards-grid">${d.cuentas_bancarias.map(b => `<div class="ts-entity-card"><h4>${b.banco}</h4>
        <div class="ts-entity-line"><span>${b.numero}</span><span>${b.moneda}</span></div>
        <div class="ts-entity-saldo">${TesoreriaData._fmt(b.saldo)}</div>
        <div class="ts-entity-line"><span>Disponible</span><span>${TesoreriaData._fmt(b.saldo_disponible)}</span></div>
        <div class="ts-entity-line"><span>Comprometido</span><span>${TesoreriaData._fmt(b.saldo_comprometido)}</span></div>
        <div class="ts-entity-line"><span>Última sync</span><span>${b.ultima_sync}</span></div></div>`).join('')}</div>
      ${this._table('Cuentas Bancarias', [
        { l: 'Banco', f: 'banco' }, { l: 'No. Cuenta', f: 'numero' }, { l: 'CLABE', f: 'clabe' }, { l: 'Saldo', f: 'saldo', num: true, money: true },
        { l: 'Disponible', f: 'saldo_disponible', num: true, money: true }, { l: 'Integración', f: 'integracion' }
      ], d.cuentas_bancarias, 'cuentas_bancarias')}`;
  },

  _pMovCaja() {
    const movs = TesoreriaData.data.movimientos_caja.map(m => ({ ...m, caja: TesoreriaData.data.cajas.find(c => c.id === m.caja_id)?.nombre }));
    return `${this._roleBar()}${this._header('Movimientos de Caja', 'Ingreso · Egreso · Ajuste · Depósito · Retiro · Transferencia',
      `<button class="ts-btn" data-action="export" data-fmt="Excel">Excel</button>`)}
      ${this._filters()}${this._table('Movimientos de Caja', [
        { l: 'Fecha', f: 'fecha' }, { l: 'Caja', f: 'caja' }, { l: 'Tipo', f: 'tipo' }, { l: 'Concepto', f: 'concepto' },
        { l: 'Monto', f: 'monto', num: true, money: true }, { l: 'Forma Pago', f: 'forma_pago' }, { l: 'Referencia', f: 'referencia' }
      ], movs, null)}`;
  },

  _pMovBanco() {
    const movs = TesoreriaData.data.movimientos_bancarios.map(m => ({ ...m, banco: TesoreriaData.data.cuentas_bancarias.find(b => b.id === m.cuenta_id)?.banco, conciliado_txt: m.conciliado ? 'Sí' : 'No' }));
    return `${this._roleBar()}${this._header('Movimientos Bancarios', 'Consulta · Importación · Sync automática simulada',
      `<button class="ts-btn" data-action="import-csv">Importar CSV/Excel</button>`)}
      ${this._filters()}${this._table('Movimientos Bancarios', [
        { l: 'Fecha', f: 'fecha' }, { l: 'Banco', f: 'banco' }, { l: 'Tipo', f: 'tipo' }, { l: 'Concepto', f: 'concepto' },
        { l: 'Monto', f: 'monto', num: true, money: true }, { l: 'Origen ERP', f: 'origen' }, { l: 'Conciliado', f: 'conciliado_txt' }
      ], movs, null)}`;
  },

  _pIngresos() {
    return `${this._roleBar()}${this._header('Ingresos de Tesorería', 'Integración CxC · CFDI · Múltiples formas de pago',
      `<button class="ts-btn ts-btn-primary" data-action="nuevo-ingreso">+ Nuevo Ingreso</button>`)}
      ${this._filters()}${this._table('Ingresos', [
        { l: 'Fecha', f: 'fecha' }, { l: 'Origen', f: 'origen' }, { l: 'Cliente', f: 'cliente' }, { l: 'Monto', f: 'monto', num: true, money: true },
        { l: 'Total', f: 'total', num: true, money: true }, { l: 'Forma Pago', f: 'forma_pago' }, { l: 'Integración', f: 'integracion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TesoreriaData.data.ingresos_tesoreria, 'ingresos_tesoreria')}`;
  },

  _pEgresos() {
    return `${this._roleBar()}${this._header('Egresos de Tesorería', 'Control de métodos de pago · Integración CxP',
      `<button class="ts-btn ts-btn-primary" data-action="nuevo-egreso">+ Nuevo Egreso</button>`)}
      ${this._filters()}${this._table('Egresos', [
        { l: 'Fecha', f: 'fecha' }, { l: 'Categoría', f: 'categoria' }, { l: 'Beneficiario', f: 'beneficiario' },
        { l: 'Monto', f: 'monto', num: true, money: true }, { l: 'Forma Pago', f: 'forma_pago' }, { l: 'Cuenta', f: 'cuenta_origen' },
        { l: 'Integración', f: 'integracion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TesoreriaData.data.egresos_tesoreria, 'egresos_tesoreria')}`;
  },

  _pTransferencias() {
    return `${this._roleBar()}${this._header('Transferencias Internas', 'Caja↔Banco · Caja↔Caja · Con aprobación por monto',
      `<button class="ts-btn ts-btn-primary" data-action="nueva-transferencia">+ Nueva Transferencia</button>`)}
      ${this._table('Transferencias', [
        { l: 'Fecha', f: 'fecha' }, { l: 'Tipo', f: 'tipo' }, { l: 'Origen', f: 'origen_id' }, { l: 'Destino', f: 'destino_id' },
        { l: 'Monto', f: 'monto', num: true, money: true }, { l: 'Concepto', f: 'concepto' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TesoreriaData.data.transferencias_internas, 'transferencias_internas')}`;
  },

  _pProgPagos() {
    return `${this._roleBar()}${this._header('Programación de Pagos', 'Pendiente → Programado → Autorizado → Pagado → Cancelado')}
      ${this._table('Pagos Programados', [
        { l: 'Proveedor', f: 'proveedor' }, { l: 'Factura', f: 'factura' }, { l: 'Fecha', f: 'fecha_programada' },
        { l: 'Monto', f: 'monto', num: true, money: true }, { l: 'Prioridad', f: 'prioridad' }, { l: 'Forma', f: 'forma_pago' },
        { l: 'Estatus', f: 'estatus', badge: true }, { l: 'Autorización', f: 'autorizacion' }
      ], TesoreriaData.data.programacion_pagos, 'programacion_pagos')}`;
  },

  _pProgCobros() {
    return `${this._roleBar()}${this._header('Programación de Cobros', 'Seguimiento cobros esperados · Integración CxC')}
      ${this._table('Cobros Programados', [
        { l: 'Cliente', f: 'cliente' }, { l: 'Factura', f: 'factura' }, { l: 'Fecha Esperada', f: 'fecha_esperada' },
        { l: 'Monto', f: 'monto', num: true, money: true }, { l: 'Probabilidad', f: 'probabilidad', num: true },
        { l: 'Gestor', f: 'gestor' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TesoreriaData.data.programacion_cobros, 'programacion_cobros')}`;
  },

  _pFlujo() {
    const d = TesoreriaData.data;
    return `${this._roleBar()}${this._header('Flujo de Efectivo', 'Diario · Semanal · Mensual · Anual · Directo e Indirecto')}
      <div class="ts-tabs"><button class="ts-tab ${this.tabIdx === 0 ? 'active' : ''}">Mensual</button><button class="ts-tab ${this.tabIdx === 1 ? 'active' : ''}">Acumulado</button></div>
      <div class="ts-chart-grid">${this._chart('ts-chart-flujo', 'Flujo de Efectivo')}</div>
      ${this._table('Flujo Mensual', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Ingresos', f: 'ingresos', num: true, money: true },
        { l: 'Egresos', f: 'egresos', num: true, money: true }, { l: 'Neto', f: 'neto', num: true, money: true },
        { l: 'Acumulado', f: 'acumulado', num: true, money: true }
      ], d.flujo_efectivo, null)}`;
  },

  _pPosicion() {
    const p = TesoreriaData.data.posicion_diaria;
    return `${this._roleBar()}${this._header('Posición Financiera Diaria', `Corte ${p.fecha} · Vista ejecutiva`)}
      <div class="ts-posicion-hero"><div style="font-size:13px;opacity:0.9">Liquidez Disponible Total</div>
        <div class="big">${TesoreriaData._fmt(p.liquidez_disponible)}</div>
        <div class="ts-posicion-grid">
          <div class="ts-posicion-item"><span>Cajas</span><div>${TesoreriaData._fmt(p.saldo_cajas)}</div></div>
          <div class="ts-posicion-item"><span>Bancos</span><div>${TesoreriaData._fmt(p.saldo_bancos)}</div></div>
          <div class="ts-posicion-item"><span>Cobros Hoy</span><div>${TesoreriaData._fmt(p.cobros_esperados_hoy)}</div></div>
          <div class="ts-posicion-item"><span>Comprometida</span><div>${TesoreriaData._fmt(p.liquidez_comprometida)}</div></div>
          <div class="ts-posicion-item"><span>Inversiones</span><div>${TesoreriaData._fmt(p.inversiones_activas)}</div></div>
          <div class="ts-posicion-item"><span>Créditos</span><div>${TesoreriaData._fmt(p.creditos_vigentes)}</div></div>
        </div></div>
      ${this._chart('ts-chart-posicion', 'Posición del Día')}`;
  },

  _pConciliaciones() {
    const rows = TesoreriaData.data.conciliaciones.map(c => ({ ...c, banco: TesoreriaData.data.cuentas_bancarias.find(b => b.id === c.cuenta_id)?.banco }));
    return `${this._roleBar()}${this._header('Conciliaciones Bancarias', 'Automática · Manual · Ajustes contables')}
      ${this._table('Conciliaciones', [
        { l: 'Banco', f: 'banco' }, { l: 'Periodo', f: 'periodo' }, { l: 'Libros', f: 'saldo_libros', num: true, money: true },
        { l: 'Banco', f: 'saldo_banco', num: true, money: true }, { l: 'Diferencia', f: 'diferencia', num: true, money: true },
        { l: 'Partidas', f: 'partidas_pendientes', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'conciliaciones')}`;
  },

  _pFondosFijos() {
    return `${this._roleBar()}${this._header('Fondos Fijos (Caja Chica)', 'Asignación · Reposición · Liquidación · Comprobación')}
      ${this._table('Fondos Fijos', [
        { l: 'Nombre', f: 'nombre' }, { l: 'Responsable', f: 'responsable' }, { l: 'Asignado', f: 'monto_asignado', num: true, money: true },
        { l: 'Saldo', f: 'saldo_actual', num: true, money: true }, { l: 'Última Reposición', f: 'ultima_reposicion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TesoreriaData.data.fondos_fijos, 'fondos_fijos')}`;
  },

  _pAnticipos() {
    return `${this._roleBar()}${this._header('Anticipos', 'Empleados y proveedores · Otorgamiento · Liquidación')}
      ${this._table('Anticipos', [
        { l: 'Tipo', f: 'tipo' }, { l: 'Beneficiario', f: 'beneficiario' }, { l: 'Otorgado', f: 'monto_otorgado', num: true, money: true },
        { l: 'Aplicado', f: 'monto_aplicado', num: true, money: true }, { l: 'Pendiente', f: 'monto_pendiente', num: true, money: true },
        { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TesoreriaData.data.anticipos, 'anticipos')}`;
  },

  _pCheques() {
    const rows = TesoreriaData.data.cheques.map(c => ({ ...c, banco: TesoreriaData.data.cuentas_bancarias.find(b => b.id === c.cuenta_id)?.banco }));
    return `${this._roleBar()}${this._header('Cheques', 'Emitido → Entregado → Cobrado → Cancelado')}
      ${this._table('Control de Cheques', [
        { l: 'No.', f: 'numero' }, { l: 'Banco', f: 'banco' }, { l: 'Beneficiario', f: 'beneficiario' },
        { l: 'Monto', f: 'monto', num: true, money: true }, { l: 'Emisión', f: 'fecha_emision' }, { l: 'Entrega', f: 'fecha_entrega' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'cheques')}`;
  },

  _pInversiones() {
    return `${this._roleBar()}${this._header('Inversiones Temporales', 'CETES · Pagarés · Fondos · Rendimiento esperado vs real')}
      ${this._table('Inversiones', [
        { l: 'Instrumento', f: 'instrumento' }, { l: 'Institución', f: 'institucion' }, { l: 'Monto', f: 'monto', num: true, money: true },
        { l: 'Tasa %', f: 'tasa', num: true }, { l: 'Vencimiento', f: 'vencimiento' },
        { l: 'Esp.', f: 'rendimiento_esperado', num: true, money: true }, { l: 'Real', f: 'rendimiento_real', num: true, money: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], TesoreriaData.data.inversiones_temporales, 'inversiones_temporales')}`;
  },

  _pCreditos() {
    const d = TesoreriaData.data;
    return `${this._roleBar()}${this._header('Administración de Créditos', 'Saldos · Tasas · Amortización · Simulador')}
      ${this._table('Créditos', [
        { l: 'Institución', f: 'institucion' }, { l: 'Tipo', f: 'tipo' }, { l: 'Original', f: 'monto_original', num: true, money: true },
        { l: 'Saldo', f: 'saldo_actual', num: true, money: true }, { l: 'Tasa %', f: 'tasa_anual', num: true },
        { l: 'Pago Mensual', f: 'pago_mensual', num: true, money: true }, { l: 'Próximo Pago', f: 'proximo_pago' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], d.creditos, 'creditos')}
      ${this._table('Tabla de Amortización — Banorte', [
        { l: 'Periodo', f: 'periodo', num: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Pago', f: 'pago', num: true, money: true },
        { l: 'Capital', f: 'capital', num: true, money: true }, { l: 'Interés', f: 'interes', num: true, money: true },
        { l: 'Saldo', f: 'saldo_restante', num: true, money: true }
      ], d.amortizacion, null)}`;
  },

  _pAlertas() {
    const d = TesoreriaData.data;
    return `${this._roleBar()}${this._header('Alertas Financieras', `${d.alertas.filter(a => !a.leida).length} sin leer · Configurable por rol`)}
      <div class="ts-card"><div class="ts-card-body" style="padding:0">
        ${d.alertas.map(a => `<div class="ts-alert-item ${a.leida ? '' : 'unread'}">
          <div class="ts-alert-sev ${a.severidad}"></div>
          <div style="flex:1"><div style="font-weight:600;font-size:13px">${a.tipo} — ${this._badge(a.severidad)}</div>
            <div style="font-size:13px;margin:4px 0">${a.mensaje}</div>
            <div style="font-size:11px;color:var(--ts-muted)">${a.fecha} · Rol: ${a.rol_destino}</div></div>
          ${!a.leida ? `<button class="ts-btn ts-btn-sm" data-act="marcar-alerta" data-id="${a.id}">Marcar leída</button>` : ''}
        </div>`).join('')}
      </div></div>`;
  },

  _pAutorizaciones() {
    let h = `${this._roleBar()}${this._header('Autorizaciones', 'Flujos multinivel — Pagos · Transferencias · Anticipos')}`;
    h += `<div class="ts-card"><div class="ts-table-wrap"><table class="ts-table"><thead><tr>
      <th>Tipo</th><th>Referencia</th><th>Solicitante</th><th>Monto</th><th>Nivel</th><th>Estatus</th><th>Acciones</th></tr></thead><tbody>
      ${TesoreriaData.data.autorizaciones.map(a => `<tr><td>${a.tipo}</td><td>${a.referencia}</td><td>${a.solicitante}</td>
        <td class="num">${TesoreriaData._fmt(a.monto)}</td><td>${a.nivel_actual}/${a.niveles_requeridos}</td>
        <td>${this._badge(a.estatus)}</td><td>${a.estatus === 'pendiente' ? `<button class="ts-btn ts-btn-sm" data-act="aprobar-aut" data-id="${a.id}">Aprobar</button>` : '—'}</td></tr>`).join('')}
      </tbody></table></div></div>`;
    return h;
  },

  _pReportes() {
    const reps = ['Posición Financiera Diaria', 'Flujo de Efectivo', 'Movimientos Bancarios', 'Movimientos de Caja', 'Programación de Pagos', 'Programación de Cobros', 'Conciliaciones', 'Inversiones', 'Créditos y Amortización', 'Anticipos', 'Fondos Fijos', 'Cheques Emitidos', 'Transferencias Internas', 'Alertas Activas', 'Bitácora Auditoría'];
    return `${this._roleBar()}${this._header('Reportes de Tesorería', 'PDF · Excel · CSV · XML')}
      <div class="ts-cards-grid">${reps.map(r => `<div class="ts-entity-card"><h4>📄 ${r}</h4>
        <button class="ts-btn ts-btn-sm" data-action="export" data-fmt="PDF" style="margin-top:8px">PDF</button>
        <button class="ts-btn ts-btn-sm" data-action="export" data-fmt="Excel">Excel</button></div>`).join('')}</div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Trazabilidad total · IP · Sesión · Evidencias',
      `<button class="ts-btn" data-action="export" data-fmt="CSV">Exportar</button>
       <button class="ts-btn" data-action="reset">Restaurar Datos</button>`)}
      ${this._filters()}${this._table('Bitácora de Auditoría', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'IP', f: 'ip' }, { l: 'Sesión', f: 'sesion' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], TesoreriaData.data.auditoria, null)}`;
  },

  _pConfig() {
    const c = TesoreriaData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración de Tesorería', 'Parámetros · Límites · Integraciones')}
      <div class="ts-card"><div class="ts-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'created_by', 'updated_by', 'deleted_at', 'integraciones'].includes(k)).map(([k, v]) =>
          `<div class="ts-fin-line"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--ts-primary)">Integraciones ERP</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="ts-fin-line"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>`;
  }
};

window.TesoreriaModule = TesoreriaModule;