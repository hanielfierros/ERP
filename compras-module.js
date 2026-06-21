/* Compras V13 — 24 Menús · Procurement Corporativo */
const ComprasModule = {
  route: 'compras', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'compras' ? 'dashboard' : r.replace('compras-', ''); },
  isComprasRoute(r) { return r === 'compras' || (r && r.startsWith('compras-')); },

  render(route) {
    ComprasData.init();
    this.route = route || 'compras';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="compras-module">
      <aside class="compras-sidebar">${this._nav()}</aside>
      <div class="compras-main" id="compras-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    ComprasData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="compras-sidebar-header"><h2>📦 Compras</h2><p>${ComprasData.data?.meta?.empresa || 'El Sabor Norteño'} · V13</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="compras-nav-group"><div class="compras-nav-title">${gr}</div>
        ${items.map(s => `<a href="#compras${s.id === 'dashboard' ? '' : '-' + s.id}" class="compras-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = ComprasData.CURRENT_USER;
    return `<div class="cp-role-bar"><span>Rol:</span><select id="cp-rol">${Object.entries(ComprasData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--cp-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="cp-header"><div><h1>${t}</h1><p>${d}</p></div><div class="cp-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="cp-kpi-grid">${c.map(k => `<div class="cp-kpi ${k.cls || ''}"><div class="cp-kpi-label">${k.label}</div><div class="cp-kpi-value">${k.value}</div>${k.sub ? `<div class="cp-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },
  _badge(s) { const m = { activo: 'green', vigente: 'green', aprobada: 'green', aprobado: 'green', autorizada: 'green', cerrada: 'gray', cerrado: 'gray', pagada: 'green', pagado: 'green', pendiente: 'yellow', parcial: 'orange', en_revision: 'yellow', en_proceso: 'blue', en_transito: 'blue', bloqueado: 'red', rechazada: 'red', adjudicada: 'green', seleccionada: 'green', confirmada: 'green', procesada: 'green', validado: 'green', en_evaluacion: 'yellow', cancelada: 'red' }; return `<span class="cp-badge cp-badge-${m[s] || 'gray'}">${s || '—'}</span>`; },
  _prog(pct) { const cls = pct >= 100 ? 'alert' : pct >= 90 ? 'warn' : 'ok'; return `<div class="cp-progress"><div class="cp-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = ComprasData.data.meta.months;
    return `<div class="cp-filters">
      <div class="cp-filter"><label>Buscar</label><input class="cp-fi" data-f="search" value="${f.search}"></div>
      <div class="cp-filter"><label>Periodo</label><select class="cp-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="cp-filter"><label>Estatus</label><select class="cp-fi" data-f="estatus">${['Todos','pendiente','aprobada','autorizada','parcial','cerrada','pagada','bloqueado','vigente'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = ComprasData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = ComprasData.paginate(filtered, this.page, this.pageSize);
    return `<div class="cp-card"><div class="cp-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--cp-muted)">${total} registros</span></div>
      <div class="cp-table-wrap"><table class="cp-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.alerta ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = ComprasData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = ComprasData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--cp-primary);font-weight:600">${c.money ? ComprasData._fmt(r[c.f]) : r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>${coll === 'ordenes_compra' ? `<button class="cp-btn cp-btn-sm" data-act="recibir" data-id="${r.id}">Recibir</button>` : ''}${coll === 'proveedores' && !r.bloqueado ? `<button class="cp-btn cp-btn-sm" data-act="bloquear-prov" data-id="${r.id}">Bloquear</button>` : ''}${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="cp-btn cp-btn-sm cp-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}</td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="cp-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="cp-btn cp-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="cp-btn cp-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="cp-chart-box"><h3>${title}</h3><div class="cp-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="cp-tabs">${labels.map((l, i) => `<div class="cp-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = ComprasData.data.alertas || [];
    return a.length ? a.slice(0, 5).map(x => `<div class="cp-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), planeacion: () => this._pPlaneacion(), solicitudes: () => this._pSolicitudes(),
      requisiciones: () => this._pRequisiciones(), proveedores: () => this._pProveedores(), cotizaciones: () => this._pCotizaciones(),
      ordenes: () => this._pOrdenes(), contratos: () => this._pContratos(), 'recepcion-mercancias': () => this._pRecMerc(),
      'recepcion-servicios': () => this._pRecServ(), 'control-entregas': () => this._pEntregas(), devoluciones: () => this._pDevoluciones(),
      facturas: () => this._pFacturas(), cxp: () => this._pCxp(), presupuesto: () => this._pPresupuesto(),
      'por-proyecto': () => this._pProyecto(), internacionales: () => this._pInternacionales(), licitaciones: () => this._pLicitaciones(),
      kpis: () => this._pKpis(), bi: () => this._pBi(), autorizaciones: () => this._pAutorizaciones(),
      reportes: () => this._pReportes(), auditoria: () => this._pAuditoria(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.compras-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'compras' : 'compras-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.cp-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.cp-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#cp-rol')?.addEventListener('change', e => { ComprasData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + ComprasData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('compras-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración?')) { ComprasData.reset(); this.render(this.route); } return; }
    if (act === 'nueva-solicitud') return this._modalSolicitud();
    if (act === 'nueva-orden') return this._modalOrden();
    if (act === 'aprobar-aut') { const r = ComprasData.aprobarAutorizacion(ds.id, 1); Notifications?.toast?.(r.error || 'Aprobación registrada — KPIs actualizados'); this._refresh(); }
    if (act === 'bloquear-prov') { const r = ComprasData.bloquearProveedor(ds.id); Notifications?.toast?.(r.error || 'Proveedor bloqueado'); this._refresh(); }
    if (act === 'recibir') return this._modalRecepcion(ds.id);
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalSolicitud() {
    const ov = document.createElement('div'); ov.className = 'cp-modal-overlay';
    const deps = ['Cocina', 'Bar', 'Administración', 'Mantenimiento', 'Eventos'];
    ov.innerHTML = `<div class="cp-modal"><div class="cp-modal-head"><h2>Nueva Solicitud de Compra</h2><button class="cp-btn cp-btn-sm" id="cx">✕</button></div>
      <div class="cp-modal-body">
        <div class="cp-form-group"><label>Departamento</label><select id="ms-dep">${deps.map(d => `<option>${d}</option>`).join('')}</select></div>
        <div class="cp-form-group"><label>Categoría</label><input id="ms-cat" placeholder="Ej. Cárnicos"></div>
        <div class="cp-form-group"><label>Descripción</label><textarea id="ms-desc" rows="2"></textarea></div>
        <div class="cp-form-group"><label>Monto estimado</label><input type="number" id="ms-monto"></div>
      </div><div class="cp-modal-foot"><button class="cp-btn" id="cc">Cancelar</button><button class="cp-btn cp-btn-primary" id="cs">Enviar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = ComprasData.crearSolicitud({ departamento: ov.querySelector('#ms-dep').value, categoria: ov.querySelector('#ms-cat').value, descripcion: ov.querySelector('#ms-desc').value, monto_estimado: parseFloat(ov.querySelector('#ms-monto').value) || 0 });
      Notifications?.toast?.(r.error || 'Solicitud creada — flujo de aprobación iniciado'); close(); this._refresh();
    };
  },

  _modalOrden() {
    const provs = ComprasData.data.proveedores.filter(p => !p.bloqueado);
    const ov = document.createElement('div'); ov.className = 'cp-modal-overlay';
    ov.innerHTML = `<div class="cp-modal"><div class="cp-modal-head"><h2>Nueva Orden de Compra</h2><button class="cp-btn cp-btn-sm" id="cx">✕</button></div>
      <div class="cp-modal-body">
        <div class="cp-form-group"><label>Proveedor</label><select id="mo-prov">${provs.map(p => `<option value="${p.id}">${p.nombre}</option>`).join('')}</select></div>
        <div class="cp-form-group"><label>Categoría</label><input id="mo-cat"></div>
        <div class="cp-form-group"><label>Monto</label><input type="number" id="mo-monto"></div>
        <div class="cp-form-group"><label>Departamento</label><input id="mo-dep" value="Cocina"></div>
      </div><div class="cp-modal-foot"><button class="cp-btn" id="cc">Cancelar</button><button class="cp-btn cp-btn-primary" id="cs">Crear OC</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = ComprasData.crearOrden({ proveedor_id: ov.querySelector('#mo-prov').value, categoria: ov.querySelector('#mo-cat').value, monto: parseFloat(ov.querySelector('#mo-monto').value) || 0, departamento: ov.querySelector('#mo-dep').value, presupuesto_id: 'PCOM-001' });
      Notifications?.toast?.(r.error || 'OC creada — pendiente autorización'); close(); this._refresh();
    };
  },

  _modalRecepcion(ordenId) {
    const oc = ComprasData.data.ordenes_compra.find(o => o.id === ordenId);
    if (!oc) return;
    const ov = document.createElement('div'); ov.className = 'cp-modal-overlay';
    ov.innerHTML = `<div class="cp-modal"><div class="cp-modal-head"><h2>Registrar Recepción</h2><button class="cp-btn cp-btn-sm" id="cx">✕</button></div>
      <div class="cp-modal-body"><p>OC: <strong>${oc.folio}</strong> — Pendiente: ${ComprasData._fmt(oc.pendiente)}</p>
        <div class="cp-form-group"><label>Monto recibido</label><input type="number" id="mr-monto" value="${oc.pendiente}"></div>
        <p style="font-size:12px;color:var(--cp-muted)">Actualiza inventarios, facturas y KPIs automáticamente.</p>
      </div><div class="cp-modal-foot"><button class="cp-btn" id="cc">Cancelar</button><button class="cp-btn cp-btn-primary" id="cs">Confirmar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = ComprasData.registrarRecepcion(ordenId, parseFloat(ov.querySelector('#mr-monto').value) || 0);
      Notifications?.toast?.(r.error || 'Recepción registrada — inventario actualizado'); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const d = ComprasData.data;
    const mensual = ComprasData.getGastoMensual();
    const months = mensual.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const cat = ComprasData.getGastoPorCategoria();
    const prov = ComprasData.getGastoPorProveedor();
    const k = ComprasData.getKpis();
    const cfgs = {
      'cp-chart-gasto': { type: 'line', labels: months, data: mensual.map(c => c.monto), label: 'Gasto Compras', color: '#ea580c' },
      'cp-chart-categoria': { type: 'doughnut', labels: cat.map(c => c.categoria), data: cat.map(c => c.monto), colors: ['#ea580c', '#f97316', '#fb923c', '#fdba74', '#fed7aa', '#ffedd5', '#c2410c', '#9a3412'] },
      'cp-chart-proveedor': { type: 'bar', labels: prov.map(p => p.proveedor.slice(0, 18)), data: prov.map(p => p.monto), label: 'Gasto por Proveedor', color: '#c2410c' },
      'cp-chart-presupuesto': { type: 'bar', labels: d.presupuesto_compras.map(p => p.categoria), datasets: [
        { label: 'Presupuesto', data: d.presupuesto_compras.map(p => p.presupuesto_anual), color: '#fed7aa' },
        { label: 'Ejercido', data: d.presupuesto_compras.map(p => p.ejercido), color: '#ea580c' }
      ]},
      'cp-chart-kpi': { type: 'bar', labels: ['Cumplimiento', 'Ejec. Presup.', 'Calif. Prov.', 'Ahorro %'], data: [k.cumplimiento_proveedores, k.ejecucion_presupuesto, k.calificacion_proveedores * 20, 4.2], color: '#ea580c' },
      'cp-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Gasto Real', data: mensual.map(c => c.monto), color: '#ea580c' },
        { label: 'Forecast', data: mensual.map(c => Math.round(c.monto * 1.05)), color: '#c2410c' }
      ]}
    };
    document.querySelectorAll('.cp-chart-canvas canvas').forEach(cv => {
      const c = cfgs[cv.id]; if (!c) return;
      const ctx = cv.getContext('2d');
      if (c.type === 'doughnut') {
        this._chartInst[cv.id] = new Chart(ctx, { type: 'doughnut', data: { labels: c.labels, datasets: [{ data: c.data, backgroundColor: c.colors }] }, options: { responsive: true, maintainAspectRatio: false } });
      } else if (c.datasets) {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type || 'bar', data: { labels: c.labels, datasets: c.datasets.map(ds => ({ label: ds.label, data: ds.data, borderColor: ds.color, backgroundColor: (c.type === 'line' ? 'transparent' : ds.color + '99'), fill: false, tension: 0.3 })) }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      } else {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type, data: { labels: c.labels, datasets: [{ label: c.label, data: c.data, borderColor: c.color, backgroundColor: c.type === 'bar' ? c.color + '99' : 'transparent', tension: 0.3 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      }
    });
  },

  /* ── 24 PANELES ── */
  _pDashboard() {
    const k = ComprasData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard de Compras', 'Procurement en tiempo real — trazabilidad completa del ciclo',
      `<button class="cp-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="cp-btn cp-btn-primary" data-action="nueva-solicitud">+ Solicitud</button>
       <button class="cp-btn cp-btn-primary" data-action="nueva-orden">+ Orden</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Ahorro Generado', value: ComprasData._fmt(k.ahorro_generado), cls: 'ok', sub: 'vs presupuesto' },
        { label: 'Gasto del Periodo', value: ComprasData._fmt(k.gasto_total), sub: '12 meses' },
        { label: 'Cumplimiento Prov.', value: ComprasData._pct(k.cumplimiento_proveedores), cls: k.cumplimiento_proveedores >= 90 ? 'ok' : 'warn' },
        { label: 'Tiempo Abastecimiento', value: k.tiempo_abastecimiento.toFixed(1) + ' días', cls: '' },
        { label: 'OC Pendientes', value: k.ordenes_pendientes, cls: k.ordenes_pendientes ? 'warn' : 'ok' },
        { label: 'Recepciones Pend.', value: k.recepciones_pendientes, cls: k.recepciones_pendientes ? 'warn' : 'ok' },
        { label: 'Facturas Pend.', value: k.facturas_pendientes, cls: k.facturas_pendientes ? 'warn' : '' },
        { label: 'Alertas Activas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' }
      ])}
      <div class="cp-chart-grid">
        ${this._chart('cp-chart-gasto', 'Tendencia de Gasto — Compras')}
        ${this._chart('cp-chart-categoria', 'Distribución por Categoría')}
        ${this._chart('cp-chart-proveedor', 'Top Proveedores')}
      </div>`;
  },

  _pPlaneacion() {
    return `${this._roleBar()}${this._header('Planeación de Compras', 'Pronósticos · Reabastecimiento · Por inventario/proyecto/presupuesto')}
      ${this._filters()}
      ${this._table('Planeación Mensual', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Pronóstico', f: 'pronostico', money: true, num: true },
        { l: 'Reabast. Auto', f: 'reabastecimiento_auto', money: true, num: true }, { l: 'Por Inventario', f: 'por_inventario', money: true, num: true },
        { l: 'Por Proyecto', f: 'por_proyecto', money: true, num: true }, { l: 'Por Presupuesto', f: 'por_presupuesto', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.planeacion_compras, 'planeacion_compras', false)}`;
  },

  _pSolicitudes() {
    const tabs = ['Todas', 'Pendientes', 'Aprobadas', 'Rechazadas'];
    const estMap = ['', 'pendiente', 'aprobada', 'rechazada'];
    const rows = estMap[this.tabIdx] ? ComprasData.data.solicitudes_compra.filter(s => s.estatus === estMap[this.tabIdx]) : ComprasData.data.solicitudes_compra;
    return `${this._roleBar()}${this._header('Solicitudes de Compra', 'Ciclo completo con flujo de aprobación', `<button class="cp-btn cp-btn-primary" data-action="nueva-solicitud">+ Nueva</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Solicitudes', [
        { l: 'Folio', f: 'folio' }, { l: 'Fecha', f: 'fecha' }, { l: 'Solicitante', f: 'solicitante' },
        { l: 'Departamento', f: 'departamento' }, { l: 'Categoría', f: 'categoria' }, { l: 'Monto', f: 'monto_estimado', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }, { l: 'Nivel', f: 'nivel_aprobacion', num: true }
      ], rows, 'solicitudes_compra', false)}`;
  },

  _pRequisiciones() {
    return `${this._roleBar()}${this._header('Requisiciones', 'Requisiciones internas por departamento y proyecto')}
      ${this._filters()}
      ${this._table('Requisiciones', [
        { l: 'ID', f: 'id' }, { l: 'Solicitud', f: 'solicitud_id' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Departamento', f: 'departamento' }, { l: 'Proyecto', f: 'proyecto' }, { l: 'Items', f: 'items', num: true },
        { l: 'Monto', f: 'monto', money: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.requisiciones, 'requisiciones', false)}`;
  },

  _pProveedores() {
    return `${this._roleBar()}${this._header('Proveedores', 'Catálogo · Evaluación · Contratos · Bloqueados')}
      ${this._filters()}
      ${this._table('Catálogo de Proveedores', [
        { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' }, { l: 'RFC', f: 'rfc' },
        { l: 'Categoría', f: 'categoria' }, { l: 'Calificación', f: 'calificacion', num: true },
        { l: 'Clasif.', f: 'clasificacion' }, { l: 'Compras Anual', f: 'compras_anual', money: true, num: true },
        { l: 'Entrega %', f: 'entrega_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.proveedores, 'proveedores')}`;
  },

  _pCotizaciones() {
    return `${this._roleBar()}${this._header('Cotizaciones', 'RFQ · Comparativos · Selección de proveedor')}
      ${this._filters()}
      ${this._table('Cotizaciones y RFQ', [
        { l: 'ID', f: 'id' }, { l: 'RFQ', f: 'rfq' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Proveedor', f: 'proveedor' }, { l: 'Categoría', f: 'categoria' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Plazo días', f: 'plazo_dias', num: true }, { l: 'Seleccionada', f: 'seleccionada' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.cotizaciones, 'cotizaciones', false)}`;
  },

  _pOrdenes() {
    const tabs = ['Todas', 'Pendientes', 'Autorizadas', 'Parciales', 'Cerradas'];
    const estMap = ['', 'pendiente', 'autorizada', 'parcial', 'cerrada'];
    const rows = estMap[this.tabIdx] ? ComprasData.data.ordenes_compra.filter(o => o.estatus === estMap[this.tabIdx]) : ComprasData.data.ordenes_compra;
    return `${this._roleBar()}${this._header('Órdenes de Compra', 'Ciclo completo OC — trazabilidad a recepción y pago', `<button class="cp-btn cp-btn-primary" data-action="nueva-orden">+ Nueva OC</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Órdenes de Compra', [
        { l: 'Folio', f: 'folio', drill: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Proveedor', f: 'proveedor' },
        { l: 'Categoría', f: 'categoria' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Recibido', f: 'recibido', money: true, num: true }, { l: '% Rec.', f: 'pct_recibido', prog: true },
        { l: 'Entrega', f: 'fecha_entrega' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'ordenes_compra')}`;
  },

  _pContratos() {
    return `${this._roleBar()}${this._header('Contratos de Compra', 'Marco · Proyecto · Servicio · Suministro')}
      ${this._filters()}
      ${this._table('Contratos Vigentes', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo' }, { l: 'Proveedor', f: 'proveedor' },
        { l: 'Vigencia', f: 'vigencia_inicio' }, { l: 'Fin', f: 'vigencia_fin' },
        { l: 'Monto Máx', f: 'monto_max', money: true, num: true }, { l: 'Consumido', f: 'consumido', money: true, num: true },
        { l: 'Disponible', f: 'disponible', money: true, num: true }, { l: 'Renov. Auto', f: 'renovacion_auto' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.contratos_compra, 'contratos_compra', false)}`;
  },

  _pRecMerc() {
    return `${this._roleBar()}${this._header('Recepción de Mercancías', 'Total · Parcial · Diferencias — actualización automática de inventarios')}
      ${this._filters()}
      ${this._table('Recepciones', [
        { l: 'ID', f: 'id' }, { l: 'Orden', f: 'orden_id' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Almacén', f: 'almacen' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Diferencias', f: 'diferencias' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.recepciones_mercancias, 'recepciones_mercancias', false)}`;
  },

  _pRecServ() {
    return `${this._roleBar()}${this._header('Recepción de Servicios', 'Evidencias · Validación de cumplimiento · Cierre')}
      ${this._filters()}
      ${this._table('Servicios Recibidos', [
        { l: 'ID', f: 'id' }, { l: 'Contrato', f: 'contrato_id' }, { l: 'Proveedor', f: 'proveedor' },
        { l: 'Periodo', f: 'periodo' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Evidencia', f: 'evidencia' }, { l: 'Cumplimiento', f: 'cumplimiento_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.recepciones_servicios, 'recepciones_servicios', false)}`;
  },

  _pEntregas() {
    return `${this._roleBar()}${this._header('Control de Entregas', 'Pendientes · Parciales · Retrasos · Seguimiento logístico')}
      ${this._filters()}
      ${this._table('Entregas', [
        { l: 'ID', f: 'id' }, { l: 'Orden', f: 'orden_id' }, { l: 'Proveedor', f: 'proveedor' },
        { l: 'Prog.', f: 'fecha_programada' }, { l: 'Real', f: 'fecha_real' },
        { l: 'Retraso días', f: 'retraso_dias', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.control_entregas, 'control_entregas', false)}`;
  },

  _pDevoluciones() {
    return `${this._roleBar()}${this._header('Devoluciones y Reclamaciones', 'Productos defectuosos · Notas de crédito · Garantías')}
      ${this._filters()}
      ${this._table('Incidencias', [
        { l: 'ID', f: 'id' }, { l: 'Orden', f: 'orden_id' }, { l: 'Proveedor', f: 'proveedor' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Motivo', f: 'motivo' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Nota Crédito', f: 'nota_credito' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.devoluciones, 'devoluciones', false)}`;
  },

  _pFacturas() {
    const tabs = ['Todas', 'Pendientes', 'Aprobadas', 'Pagadas'];
    const estMap = ['', 'pendiente', 'aprobada', 'pagada'];
    const rows = estMap[this.tabIdx] ? ComprasData.data.facturas_proveedor.filter(f => f.estatus === estMap[this.tabIdx]) : ComprasData.data.facturas_proveedor;
    return `${this._roleBar()}${this._header('Facturas de Proveedor', 'CFDI · Validación fiscal · Integración CxP')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Facturas', [
        { l: 'ID', f: 'id' }, { l: 'Orden', f: 'orden_id' }, { l: 'Proveedor', f: 'proveedor' },
        { l: 'Fecha', f: 'fecha' }, { l: 'UUID CFDI', f: 'uuid_cfdi' }, { l: 'Total', f: 'total', money: true, num: true },
        { l: 'Validación', f: 'validacion_cfdi' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'facturas_proveedor', false)}`;
  },

  _pCxp() {
    return `${this._roleBar()}${this._header('Integración Cuentas por Pagar', 'Programación · Anticipos · Pagos — sync Tesorería y Contabilidad')}
      ${this._filters()}
      ${this._table('CxP — Compras', [
        { l: 'ID', f: 'id' }, { l: 'Factura', f: 'factura_id' }, { l: 'Proveedor', f: 'proveedor' },
        { l: 'F. Programada', f: 'fecha_programada' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Pagado', f: 'pagado', money: true, num: true }, { l: 'Saldo', f: 'saldo', money: true, num: true },
        { l: 'Tesorería', f: 'integracion_tesoreria' }, { l: 'Contabilidad', f: 'integracion_contabilidad' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.integracion_cxp, 'integracion_cxp', false)}`;
  },

  _pPresupuesto() {
    return `${this._roleBar()}${this._header('Presupuesto de Compras', 'Asignado vs ejercido vs disponible — integración Presupuestos V12')}
      ${this._alerts()}
      <div class="cp-chart-grid">${this._chart('cp-chart-presupuesto', 'Presupuesto vs Ejercido')}</div>
      ${this._table('Control Presupuestal Compras', [
        { l: 'Categoría', f: 'categoria' }, { l: 'Proveedor', f: 'proveedor' },
        { l: 'Presupuesto', f: 'presupuesto_anual', money: true, num: true }, { l: 'Ejercido', f: 'ejercido', money: true, num: true },
        { l: 'Disponible', f: 'disponible', money: true, num: true }, { l: 'Consumo', f: 'consumo_pct', prog: true }
      ], ComprasData.data.presupuesto_compras, 'presupuesto_compras', false)}`;
  },

  _pProyecto() {
    return `${this._roleBar()}${this._header('Compras por Proyecto', 'Materiales · Servicios · Costos · Rentabilidad')}
      ${this._filters()}
      ${this._table('Proyectos Activos', [
        { l: 'Proyecto', f: 'proyecto' }, { l: 'Fase', f: 'fase' }, { l: 'Presupuesto', f: 'presupuesto', money: true, num: true },
        { l: 'Ejercido', f: 'ejercido', money: true, num: true }, { l: 'Órdenes', f: 'ordenes', num: true },
        { l: 'Ejecución', f: 'pct_ejecucion', prog: true }, { l: 'Rentabilidad', f: 'rentabilidad_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.compras_proyecto, 'compras_proyecto', false)}`;
  },

  _pInternacionales() {
    return `${this._roleBar()}${this._header('Compras Internacionales', 'Importaciones · Incoterms · Aduanas · Embarques')}
      ${this._filters()}
      ${this._table('Importaciones', [
        { l: 'ID', f: 'id' }, { l: 'Proveedor', f: 'proveedor' }, { l: 'País', f: 'pais' },
        { l: 'Producto', f: 'producto' }, { l: 'USD', f: 'monto_usd', money: true, num: true }, { l: 'TC', f: 'tipo_cambio', num: true },
        { l: 'Incoterm', f: 'incoterm' }, { l: 'Arancel %', f: 'arancel_pct', num: true }, { l: 'Aduana', f: 'aduana' },
        { l: 'Embarque', f: 'embarque' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.compras_internacionales, 'compras_internacionales', false)}`;
  },

  _pLicitaciones() {
    return `${this._roleBar()}${this._header('Licitaciones', 'Públicas · Privadas · Invitación restringida')}
      ${this._filters()}
      ${this._table('Procesos de Licitación', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo' }, { l: 'Título', f: 'titulo' },
        { l: 'Apertura', f: 'fecha_apertura' }, { l: 'Participantes', f: 'participantes', num: true },
        { l: 'Ganador', f: 'ganador' }, { l: 'Monto', f: 'monto', money: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.licitaciones, 'licitaciones', false)}`;
  },

  _pKpis() {
    const k = ComprasData.getKpis();
    return `${this._roleBar()}${this._header('Indicadores KPI', 'Ahorro · Abastecimiento · Cumplimiento · Calidad · Desempeño comprador')}
      ${this._kpis([
        { label: 'Ahorro en Compras', value: ComprasData._fmt(k.ahorro_generado), cls: 'ok' },
        { label: 'Tiempo Abastecimiento', value: k.tiempo_abastecimiento.toFixed(1) + ' días' },
        { label: 'Cumplimiento Entrega', value: ComprasData._pct(k.cumplimiento_proveedores), cls: 'ok' },
        { label: 'Calidad Proveedores', value: k.calificacion_proveedores.toFixed(1) + '/5' },
        { label: 'Ejecución Presupuesto', value: ComprasData._pct(k.ejecucion_presupuesto), cls: k.ejecucion_presupuesto > 95 ? 'warn' : 'ok' },
        { label: 'Proveedores Activos', value: k.proveedores_activos },
        { label: 'Solicitudes Pend.', value: k.solicitudes_pendientes, cls: 'warn' }
      ])}
      <div class="cp-chart-grid">${this._chart('cp-chart-kpi', 'Dashboard KPI Compras')}${this._chart('cp-chart-categoria', 'Gasto por Categoría')}</div>`;
  },

  _pBi() {
    return `${this._roleBar()}${this._header('Business Intelligence', 'Análisis ejecutivo · Tendencias · Forecast de compras')}
      <div class="cp-chart-grid">
        ${this._chart('cp-chart-bi', 'Tendencia y Forecast')}
        ${this._chart('cp-chart-proveedor', 'Análisis por Proveedor')}
        ${this._chart('cp-chart-gasto', 'Gasto Mensual')}
      </div>
      ${this._table('Resumen por Categoría', [
        { l: 'Categoría', f: 'categoria' }, { l: 'Monto Total', f: 'monto', money: true, num: true }
      ], ComprasData.getGastoPorCategoria(), null, false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Flujos multinivel — Solicitudes · Cotizaciones · OC · Contratos · Excepciones')}
      ${this._filters()}
      ${this._table('Pendientes de Autorización', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo' }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Nivel', f: 'nivel', num: true }, { l: 'Aprobador', f: 'aprobador_rol' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ComprasData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'Operativos y ejecutivos — exportación PDF, Excel, CSV, XML')}
      <div class="cp-card"><div class="cp-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Compras por Periodo', 'Por Proveedor', 'Por Departamento', 'Por Proyecto', 'Órdenes de Compra', 'Facturas', 'Presupuesto vs Real', 'Ejecutivo Consolidado'].map(r =>
          `<button class="cp-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="cp-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Trazabilidad total — quién, qué, cuándo, por qué')}
      ${this._filters()}
      ${this._table('Bitácora de Operaciones', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], ComprasData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], ComprasData.data.auditoria, 'auditoria', false)}`;
  },

  _pConfig() {
    const c = ComprasData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Políticas · Límites · Categorías · Integraciones ERP')}
      <div class="cp-card"><div class="cp-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'limites_autorizacion', 'categorias_compra', 'tipos_compra', 'incoterms'].includes(k)).map(([k, v]) =>
          `<div class="cp-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--cp-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--cp-primary)">Límites de Autorización</h4>
        ${Object.entries(c.limites_autorizacion || {}).map(([k, v]) => `<div class="cp-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${ComprasData._fmt(v)}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--cp-primary)">Integraciones ERP</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="cp-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--cp-primary)">Categorías y Tipos</h4>
        <p style="font-size:13px">${(c.categorias_compra || []).join(' · ')}</p>
        <p style="font-size:13px">${(c.tipos_compra || []).join(' · ')}</p>
        <p style="font-size:13px">Incoterms: ${(c.incoterms || []).join(', ')}</p>
      </div></div>
      <button class="cp-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.ComprasModule = ComprasModule;