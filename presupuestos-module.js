/* Presupuestos V12 — 23 Menús · Planeación y Control Dinámico */
const PresupuestosModule = {
  route: 'presupuestos', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos' },
  page: 1, pageSize: 12, sortField: 'periodo', sortDir: 'asc', tabIdx: 0,
  drillDown: null, nomSimInc: 5, nomSimCont: 2, escenarioActivo: 'moderado',
  _chartInst: {},

  _subId(r) { return r === 'presupuestos' ? 'dashboard' : r.replace('presupuestos-', ''); },
  isPresupuestosRoute(r) { return r === 'presupuestos' || (r && r.startsWith('presupuestos-')); },

  render(route) {
    PresupuestosData.init();
    this.route = route || 'presupuestos';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="presupuestos-module">
      <aside class="presupuestos-sidebar">${this._nav()}</aside>
      <div class="presupuestos-main" id="presupuestos-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    PresupuestosData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="presupuestos-sidebar-header"><h2>📊 Presupuestos</h2><p>${PresupuestosData.data?.meta?.empresa || 'El Sabor Norteño'} · V12</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="presupuestos-nav-group"><div class="presupuestos-nav-title">${gr}</div>
        ${items.map(s => `<a href="#presupuestos${s.id === 'dashboard' ? '' : '-' + s.id}" class="presupuestos-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = PresupuestosData.CURRENT_USER;
    return `<div class="pr-role-bar"><span>Rol:</span><select id="pr-rol">${Object.entries(PresupuestosData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--pr-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="pr-header"><div><h1>${t}</h1><p>${d}</p></div><div class="pr-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="pr-kpi-grid">${c.map(k => `<div class="pr-kpi ${k.cls || ''}"><div class="pr-kpi-label">${k.label}</div><div class="pr-kpi-value">${k.value}</div>${k.sub ? `<div class="pr-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },
  _badge(s) { const m = { abierto: 'green', activo: 'green', aprobada: 'green', aprobado: 'green', cerrado: 'gray', bloqueado: 'red', pendiente: 'yellow', en_revision: 'yellow', en_proceso: 'blue', completado: 'green', conservador: 'blue', moderado: 'purple', optimista: 'green', pesimista: 'red' }; return `<span class="pr-badge pr-badge-${m[s] || 'gray'}">${s || '—'}</span>`; },
  _var(v) { const cls = v >= 0 ? 'pr-var-pos' : 'pr-var-neg'; return `<span class="${cls}">${v >= 0 ? '+' : ''}${v.toFixed(1)}%</span>`; },
  _prog(pct) { const cls = pct >= 100 ? 'alert' : pct >= 90 ? 'warn' : 'ok'; return `<div class="pr-progress"><div class="pr-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = PresupuestosData.data.meta.months;
    return `<div class="pr-filters">
      <div class="pr-filter"><label>Buscar</label><input class="pr-fi" data-f="search" value="${f.search}"></div>
      <div class="pr-filter"><label>Periodo</label><select class="pr-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="pr-filter"><label>Estatus</label><select class="pr-fi" data-f="estatus">${['Todos','abierto','cerrado','pendiente','aprobada','en_revision'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll) {
    const filtered = PresupuestosData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = PresupuestosData.paginate(filtered, this.page, this.pageSize);
    return `<div class="pr-card"><div class="pr-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--pr-muted)">${total} registros</span></div>
      <div class="pr-table-wrap"><table class="pr-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${coll ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.alerta ? 'alert-row' : ''}" ${c => ''}>${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = PresupuestosData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.var) v = this._var(v);
        if (c.pct) v = PresupuestosData._pct(v);
        if (c.prog) v = this._prog(r[c.f]);
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--pr-primary);font-weight:600">${c.money ? PresupuestosData._fmt(r[c.f]) : r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${coll ? `<td><button class="pr-btn pr-btn-sm" data-act="edit-pres" data-t="${coll}" data-id="${r.id}">Editar</button></td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="pr-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="pr-btn pr-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="pr-btn pr-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="pr-chart-box"><h3>${title}</h3><div class="pr-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), ejercicios: () => this._pEjercicios(), periodos: () => this._pPeriodos(),
      catalogo: () => this._pCatalogo(), 'centros-costo': () => this._pCentros(), departamentos: () => this._pDeptos(),
      ingresos: () => this._pIngresos(), gastos: () => this._pGastos(), nomina: () => this._pNomina(),
      compras: () => this._pCompras(), proyectos: () => this._pProyectos(), inversiones: () => this._pInversiones(),
      sucursales: () => this._pSucursales(), empresas: () => this._pEmpresas(), escenarios: () => this._pEscenarios(),
      forecast: () => this._pForecast(), control: () => this._pControl(), solicitudes: () => this._pSolicitudes(),
      aprobaciones: () => this._pAprobaciones(), kpis: () => this._pKpis(), reportes: () => this._pReportes(),
      auditoria: () => this._pAuditoria(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.presupuestos-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'presupuestos' : 'presupuestos-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.pr-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'asc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.pr-tab').forEach((el, i) => el.onclick = () => { this.tabIdx = i; this._refresh(); });
    area.querySelector('#pr-rol')?.addEventListener('change', e => { PresupuestosData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + PresupuestosData.ROLES[e.target.value].label); this._refresh(); });
    area.querySelector('#pr-escenario')?.addEventListener('change', e => { this.escenarioActivo = e.target.value; this._refresh(); });
    area.querySelector('#nom-inc')?.addEventListener('input', e => { this.nomSimInc = +e.target.value; this._refresh(); });
    area.querySelector('#nom-cont')?.addEventListener('input', e => { this.nomSimCont = +e.target.value; this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('presupuestos-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos?')) { PresupuestosData.reset(); this.render(this.route); } return; }
    if (act === 'nueva-solicitud') return this._modalSolicitud();
    if (act === 'cerrar-ej') { PresupuestosData.cerrarEjercicio(ds.id); Notifications?.toast?.('Ejercicio cerrado'); this._refresh(); }
    if (act === 'aprobar-sol') { PresupuestosData.aprobarSolicitud(ds.id, +ds.nivel || 1); Notifications?.toast?.('Aprobación registrada — KPIs actualizados'); this._refresh(); }
    if (act === 'edit-pres') return this._modalEditPres(ds.t, ds.id);
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalSolicitud() {
    const ov = document.createElement('div'); ov.className = 'pr-modal-overlay';
    ov.innerHTML = `<div class="pr-modal"><div class="pr-modal-head"><h2>Solicitud de Modificación</h2><button class="pr-btn pr-btn-sm" id="px">✕</button></div>
      <div class="pr-modal-body">
        <div class="pr-form-group"><label>Tipo</label><select id="ms-tipo"><option>Ampliación</option><option>Reducción</option><option>Transferencia</option></select></div>
        <div class="pr-form-group"><label>Área</label><input id="ms-area" placeholder="Ej. Cocina"></div>
        <div class="pr-form-group"><label>Monto</label><input type="number" id="ms-monto"></div>
        <div class="pr-form-group"><label>Motivo</label><textarea id="ms-motivo" rows="3"></textarea></div>
      </div><div class="pr-modal-foot"><button class="pr-btn" id="pc">Cancelar</button><button class="pr-btn pr-btn-primary" id="ps">Enviar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#px').onclick = ov.querySelector('#pc').onclick = close;
    ov.querySelector('#ps').onclick = () => {
      const r = PresupuestosData.solicitarModificacion({ tipo: ov.querySelector('#ms-tipo').value, area: ov.querySelector('#ms-area').value, monto_solicitado: parseFloat(ov.querySelector('#ms-monto').value) || 0, motivo: ov.querySelector('#ms-motivo').value, solicitante: PresupuestosData.CURRENT_USER.nombre });
      Notifications?.toast?.(r.error || 'Solicitud enviada'); close(); this._refresh();
    };
  },

  _modalEditPres(table, id) {
    const item = PresupuestosData.data[table]?.find(x => x.id === id);
    if (!item) return;
    const fields = table === 'presupuesto_ingresos' ? ['presupuesto', 'real'] : table === 'presupuesto_gastos' ? ['presupuesto', 'real'] : table === 'centros_costo' ? ['presupuesto_anual'] : ['presupuesto_anual', 'ejercido'];
    const ov = document.createElement('div'); ov.className = 'pr-modal-overlay';
    ov.innerHTML = `<div class="pr-modal"><div class="pr-modal-head"><h2>Editar Presupuesto</h2><button class="pr-btn pr-btn-sm" id="px">✕</button></div>
      <div class="pr-modal-body">${fields.map(f => `<div class="pr-form-group"><label>${f}</label><input type="number" id="ef-${f}" value="${item[f] || 0}"></div>`).join('')}
        <p style="font-size:12px;color:var(--pr-muted)">Los KPIs y gráficas se actualizarán automáticamente.</p></div>
      <div class="pr-modal-foot"><button class="pr-btn" id="pc">Cancelar</button><button class="pr-btn pr-btn-primary" id="ps">Guardar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#px').onclick = ov.querySelector('#pc').onclick = close;
    ov.querySelector('#ps').onclick = () => {
      fields.forEach(f => PresupuestosData.updatePresupuesto(table, id, f, ov.querySelector(`#ef-${f}`).value));
      Notifications?.toast?.('Actualizado — dashboards recalculados'); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const d = PresupuestosData.data;
    const comp = PresupuestosData.getComparativoMensual();
    const months = comp.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const cfgs = {
      'pr-chart-ejecucion': { type: 'bar', labels: months, datasets: [
        { label: 'Gasto Presup.', data: comp.map(c => c.gas_pres), color: '#c4b5fd' },
        { label: 'Gasto Real', data: comp.map(c => c.gas_real), color: '#7c3aed' }
      ]},
      'pr-chart-ingresos': { type: 'line', labels: months, datasets: [
        { label: 'Presupuesto', data: comp.map(c => c.ing_pres), color: '#a78bfa' },
        { label: 'Real', data: comp.map(c => c.ing_real), color: '#7c3aed' }
      ]},
      'pr-chart-variacion': { type: 'doughnut', labels: d.centros_costo.map(c => c.nombre), data: d.centros_costo.map(c => c.pct_ejecucion), colors: ['#7c3aed', '#a78bfa', '#c4b5fd', '#ddd6fe', '#ede9fe', '#f5f3ff'] },
      'pr-chart-escenarios': { type: 'bar', labels: months.slice(-6), data: d.escenarios[this.escenarioActivo]?.slice(-6).map(e => e.utilidad), label: 'Utilidad ' + this.escenarioActivo, color: '#7c3aed' },
      'pr-chart-forecast': { type: 'line', labels: months, data: d.forecast.map(f => f.utilidad_forecast), label: 'Utilidad Forecast', color: '#5b21b6' },
      'pr-chart-kpi-radar': { type: 'bar', labels: ['Ejecución', 'Cumplimiento Ing.', 'Desviación', 'ROI', 'Alertas'], data: (() => { const k = PresupuestosData.getKpis(); return [k.ejecucion_global, k.cumplimiento_ingresos, Math.abs(k.desviacion_global), k.roi, k.alertas_activas * 10]; })(), color: '#7c3aed' }
    };
    document.querySelectorAll('.pr-chart-canvas canvas').forEach(cv => {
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

  /* ── 23 PANELES ── */
  _pDashboard() {
    const k = PresupuestosData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard Presupuestal', 'KPIs y ejecución en tiempo real — actualización dinámica',
      `<button class="pr-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="pr-btn pr-btn-primary" data-action="nueva-solicitud">+ Solicitud</button>`)}
      ${this._kpis([
        { label: 'Ejecución Global', value: PresupuestosData._pct(k.ejecucion_global), cls: k.ejecucion_global > 95 ? 'warn' : 'ok', sub: 'Gastos vs Presupuesto' },
        { label: 'Cumplimiento Ingresos', value: PresupuestosData._pct(k.cumplimiento_ingresos), cls: 'ok' },
        { label: 'Desviación Global', value: this._var(k.desviacion_global).replace(/<[^>]+>/g, ''), cls: Math.abs(k.desviacion_global) > 5 ? 'alert' : '' },
        { label: 'Utilidad Real', value: PresupuestosData._fmt(k.utilidad_real), sub: 'Pres: ' + PresupuestosData._fmt(k.utilidad_pres), cls: 'ok' },
        { label: 'ROI', value: PresupuestosData._pct(k.roi), cls: '' },
        { label: 'Alertas Activas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' },
        { label: 'Solicitudes Pend.', value: k.solicitudes_pendientes, cls: 'warn' }
      ])}
      <div class="pr-chart-grid">
        ${this._chart('pr-chart-ejecucion', 'Presupuesto vs Real — Gastos')}
        ${this._chart('pr-chart-ingresos', 'Tendencia Ingresos')}
        ${this._chart('pr-chart-variacion', 'Ejecución por Centro de Costo')}
      </div>`;
  },

  _pEjercicios() {
    return `${this._roleBar()}${this._header('Ejercicios Presupuestales', 'Planeación · Abierto · Cerrado · Bloqueado')}
      ${this._table('Ejercicios', [
        { l: 'ID', f: 'id' }, { l: 'Año', f: 'anio', num: true }, { l: 'Nombre', f: 'nombre' },
        { l: 'Inicio', f: 'fecha_inicio' }, { l: 'Fin', f: 'fecha_fin' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], PresupuestosData.data.ejercicios_presupuestales, null)}
      <div class="pr-card"><div class="pr-card-body">${PresupuestosData.data.ejercicios_presupuestales.filter(e => e.estatus === 'abierto').map(e =>
        `<button class="pr-btn pr-btn-sm" data-act="cerrar-ej" data-id="${e.id}">Cerrar ${e.nombre}</button>`).join(' ')}</div></div>`;
  },

  _pPeriodos() {
    return `${this._roleBar()}${this._header('Periodos Presupuestales', 'Apertura · Cierre · Bloqueo · 12 meses')}
      ${this._table('Periodos', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Nombre', f: 'nombre' }, { l: 'Ejercicio', f: 'ejercicio_id' },
        { l: 'Estatus', f: 'estatus', badge: true }, { l: 'Bloqueado', f: 'bloqueado' }
      ], PresupuestosData.data.periodos_presupuestales.map(p => ({ ...p, bloqueado: p.bloqueado ? 'Sí' : 'No' })), null)}`;
  },

  _pCatalogo() {
    return `${this._roleBar()}${this._header('Catálogo de Presupuestos', 'Operativo · Administrativo · Comercial · Proyecto · Inversión · Capital')}
      <div class="pr-cards-grid">${PresupuestosData.data.catalogo_presupuestos.map(c => `<div class="pr-entity-card"><h4>${c.nombre}</h4>
        <div style="font-size:12px;color:var(--pr-muted)">${c.tipo} · ${c.codigo}</div><p style="font-size:13px;margin-top:8px">${c.descripcion}</p></div>`).join('')}</div>`;
  },

  _pCentros() {
    const d = PresupuestosData.data;
    return `${this._roleBar()}${this._header('Centros de Costos', 'Disponible vs Ejercido · Drill-down')}
      <div class="pr-cards-grid">${d.centros_costo.map(c => `<div class="pr-entity-card" data-act="drill" data-id="${c.id}" data-t="centros_costo">
        <h4>${c.nombre}</h4><div style="font-size:22px;font-weight:700;color:var(--pr-primary)">${PresupuestosData._fmt(c.disponible)}</div>
        <div style="font-size:11px;color:var(--pr-muted)">disponible de ${PresupuestosData._fmt(c.presupuesto_anual)}</div>
        ${this._prog(c.pct_ejecucion)}</div>`).join('')}</div>
      ${this._table('Detalle Centros de Costo', [
        { l: 'Centro', f: 'nombre' }, { l: 'Presupuesto', f: 'presupuesto_anual', num: true, money: true },
        { l: 'Ejercido', f: 'ejercido_anual', num: true, money: true }, { l: 'Disponible', f: 'disponible', num: true, money: true },
        { l: 'Ejecución', f: 'pct_ejecucion', prog: true }
      ], d.centros_costo, 'centros_costo')}`;
  },

  _pDeptos() {
    return `${this._roleBar()}${this._header('Departamentos', 'Presupuesto anual y mensual por departamento')}
      ${this._table('Departamentos', [
        { l: 'Código', f: 'codigo' }, { l: 'Departamento', f: 'nombre' }, { l: 'Director', f: 'director' },
        { l: 'Presupuesto', f: 'presupuesto_anual', num: true, money: true }, { l: 'Ejercido', f: 'ejercido', num: true, money: true },
        { l: 'Ejecución', f: 'pct_ejecucion', prog: true }
      ], PresupuestosData.data.departamentos, 'departamentos')}`;
  },

  _pIngresos() {
    let h = `${this._roleBar()}${this._header('Presupuesto de Ingresos', 'Ventas · Servicios · Cumplimiento vs Real')}`;
    if (this.drillDown) {
      const item = PresupuestosData.data.presupuesto_ingresos.find(x => x.id === this.drillDown.id);
      if (item) h += `<div class="pr-drill-panel"><strong>Drill-down: ${item.periodo}</strong>
        <div class="pr-compare"><div class="pr-compare-col"><div class="lbl">Presupuesto</div><div class="val">${PresupuestosData._fmt(item.presupuesto)}</div></div>
        <div class="pr-compare-col"><div class="lbl">Real</div><div class="val">${PresupuestosData._fmt(item.real)}</div></div></div>
        <div style="margin-top:8px">Variación: ${this._var(item.variacion)} · Cumplimiento: ${PresupuestosData._pct(item.cumplimiento)}</div>
        <button class="pr-btn pr-btn-sm" data-act="clear-drill" style="margin-top:8px">Cerrar</button></div>`;
    }
    h += `${this._filters()}${this._chart('pr-chart-ingresos', 'Ingresos Presupuesto vs Real')}
      ${this._table('Presupuesto de Ingresos', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Categoría', f: 'categoria' },
        { l: 'Presupuesto', f: 'presupuesto', num: true, drill: true }, { l: 'Real', f: 'real', num: true, money: true },
        { l: 'Variación', f: 'variacion', var: true }, { l: 'Cumplimiento', f: 'cumplimiento', pct: true }
      ], PresupuestosData.data.presupuesto_ingresos, 'presupuesto_ingresos')}`;
    return h;
  },

  _pGastos() {
    return `${this._roleBar()}${this._header('Presupuesto de Gastos', 'Alertas automáticas al 90%+ de ejecución')}
      ${this._filters()}${this._chart('pr-chart-ejecucion', 'Ejecución Gastos por Mes')}
      ${this._table('Presupuesto de Gastos', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Categoría', f: 'categoria' },
        { l: 'Presupuesto', f: 'presupuesto', num: true, money: true }, { l: 'Real', f: 'real', num: true, money: true },
        { l: 'Variación', f: 'variacion', var: true }, { l: 'Alerta', f: 'alerta', badge: true }
      ], PresupuestosData.data.presupuesto_gastos.map(g => ({ ...g, alerta: g.alerta ? 'Sí' : 'No' })), 'presupuesto_gastos')}`;
  },

  _pNomina() {
    const sim = PresupuestosData.simularNomina(this.nomSimInc, this.nomSimCont);
    return `${this._roleBar()}${this._header('Presupuesto de Nómina', 'Sueldos · Prestaciones · Simulador de incrementos')}
      <div class="pr-card"><div class="pr-card-head">Simulador Salarial</div><div class="pr-card-body">
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
          <div class="pr-form-group"><label>Incremento salarial %</label><input type="range" id="nom-inc" min="0" max="15" value="${this.nomSimInc}"> ${this.nomSimInc}%</div>
          <div class="pr-form-group"><label>Contrataciones nuevas</label><input type="range" id="nom-cont" min="0" max="10" value="${this.nomSimCont}"> ${this.nomSimCont}</div>
        </div>
        <div class="pr-compare"><div class="pr-compare-col"><div class="lbl">Base Anual</div><div class="val">${PresupuestosData._fmt(sim.base_anual)}</div></div>
        <div class="pr-compare-col"><div class="lbl">Proyección</div><div class="val" style="color:var(--pr-primary)">${PresupuestosData._fmt(sim.proyeccion)}</div></div></div>
      </div></div>
      ${this._table('Nómina Mensual', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Sueldos', f: 'sueldos', num: true, money: true },
        { l: 'Prestaciones', f: 'prestaciones', num: true, money: true }, { l: 'Imp. Patronales', f: 'impuestos_patronales', num: true, money: true },
        { l: 'Total Pres.', f: 'total_presupuesto', num: true, money: true }, { l: 'Total Real', f: 'total_real', num: true, money: true },
        { l: 'Empleados', f: 'empleados', num: true }
      ], PresupuestosData.data.presupuesto_nomina, null)}`;
  },

  _pCompras() {
    return `${this._roleBar()}${this._header('Presupuesto de Compras', 'Por proveedor · Consumo real · Alertas sobreejercicio')}
      ${this._table('Compras por Proveedor', [
        { l: 'Proveedor', f: 'proveedor' }, { l: 'Categoría', f: 'categoria' },
        { l: 'Presupuesto Anual', f: 'presupuesto_anual', num: true, money: true }, { l: 'Ejercido', f: 'ejercido', num: true, money: true },
        { l: 'Consumo', f: 'consumo_pct', prog: true }
      ], PresupuestosData.data.presupuesto_compras, 'presupuesto_compras')}`;
  },

  _pProyectos() {
    return `${this._roleBar()}${this._header('Presupuesto de Proyectos', 'Control por proyecto y fase')}
      ${this._table('Proyectos', [
        { l: 'Proyecto', f: 'proyecto' }, { l: 'Fase', f: 'fase' }, { l: 'Presupuesto', f: 'presupuesto', num: true, money: true },
        { l: 'Ejercido', f: 'ejercido', num: true, money: true }, { l: 'Entregables', f: 'entregables' },
        { l: 'ROI Esp.', f: 'roi_esperado', num: true }
      ], PresupuestosData.data.presupuesto_proyectos, 'presupuesto_proyectos')}`;
  },

  _pInversiones() {
    return `${this._roleBar()}${this._header('Presupuesto de Inversiones', 'ROI esperado vs real · CAPEX')}
      ${this._table('Inversiones', [
        { l: 'Concepto', f: 'concepto' }, { l: 'CAPEX', f: 'capex', num: true, money: true },
        { l: 'Ejercido', f: 'ejercido', num: true, money: true }, { l: 'ROI Esp.', f: 'roi_esperado', num: true },
        { l: 'ROI Real', f: 'roi_real', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], PresupuestosData.data.presupuesto_inversiones.map(i => ({ ...i, roi_real: i.roi_real ?? '—' })), null)}`;
  },

  _pSucursales() {
    const suc = [...PresupuestosData.data.presupuesto_sucursales].sort((a, b) => a.ranking - b.ranking);
    return `${this._roleBar()}${this._header('Presupuesto por Sucursal', 'Comparativo y ranking de desempeño')}
      <div class="pr-cards-grid">${suc.map((s, i) => `<div class="pr-entity-card"><h4>#${i + 1} ${s.sucursal}</h4>
        <div class="pr-compare"><div class="pr-compare-col"><div class="lbl">Ingresos Pres.</div><div class="val" style="font-size:14px">${PresupuestosData._fmt(s.presupuesto_ingresos)}</div></div>
        <div class="pr-compare-col"><div class="lbl">Ejecución Gastos</div><div class="val" style="font-size:14px">${s.pct_ejecucion?.toFixed(1) || PresupuestosData._pct(s.presupuesto_gastos ? s.ejercido_gastos / s.presupuesto_gastos * 100 : 0)}</div></div></div>
        ${this._prog(s.pct_ejecucion || (s.presupuesto_gastos ? s.ejercido_gastos / s.presupuesto_gastos * 100 : 0))}</div>`).join('')}</div>`;
  },

  _pEmpresas() {
    return `${this._roleBar()}${this._header('Presupuesto por Empresa', 'Consolidación corporativa multiempresa')}
      ${this._table('Empresas del Grupo', [
        { l: 'Empresa', f: 'empresa' }, { l: 'RFC', f: 'rfc' }, { l: 'Part. %', f: 'participacion', num: true },
        { l: 'Ing. Presup.', f: 'ingresos_pres', num: true, money: true }, { l: 'Gastos Pres.', f: 'gastos_pres', num: true, money: true },
        { l: 'Utilidad Pres.', f: 'utilidad_pres', num: true, money: true }
      ], PresupuestosData.data.presupuesto_empresas, null)}`;
  },

  _pEscenarios() {
    const esc = PresupuestosData.data.escenarios;
    return `${this._roleBar()}${this._header('Escenarios Presupuestales', 'Conservador · Moderado · Optimista · Pesimista')}
      <div class="pr-filters"><div class="pr-filter"><label>Escenario activo</label>
        <select id="pr-escenario">${Object.keys(esc).map(k => `<option value="${k}" ${this.escenarioActivo === k ? 'selected' : ''}>${k.charAt(0).toUpperCase() + k.slice(1)}</option>`).join('')}</select></div></div>
      <div class="pr-tabs">${Object.keys(esc).map((k, i) => `<button class="pr-tab ${this.tabIdx === i ? 'active' : ''}">${k}</button>`).join('')}</div>
      ${this._chart('pr-chart-escenarios', 'Utilidad — Escenario ' + this.escenarioActivo)}
      ${this._table('Escenario: ' + (Object.keys(esc)[this.tabIdx] || this.escenarioActivo), [
        { l: 'Periodo', f: 'periodo' }, { l: 'Ingresos', f: 'ingresos', num: true, money: true },
        { l: 'Gastos', f: 'gastos', num: true, money: true }, { l: 'Utilidad', f: 'utilidad', num: true, money: true }
      ], esc[Object.keys(esc)[this.tabIdx]] || esc[this.escenarioActivo], null)}`;
  },

  _pForecast() {
    return `${this._roleBar()}${this._header('Forecast Financiero', 'Proyección mensual con nivel de confianza')}
      ${this._chart('pr-chart-forecast', 'Forecast de Utilidad')}
      ${this._table('Forecast', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Ing. Forecast', f: 'ingresos_forecast', num: true, money: true },
        { l: 'Gastos Forecast', f: 'gastos_forecast', num: true, money: true }, { l: 'Utilidad', f: 'utilidad_forecast', num: true, money: true },
        { l: 'Flujo', f: 'flujo_forecast', num: true, money: true }, { l: 'Confianza', f: 'confianza', num: true }
      ], PresupuestosData.data.forecast, null)}`;
  },

  _pControl() {
    const alerts = PresupuestosData.data.control_alertas;
    return `${this._roleBar()}${this._header('Control Presupuestal', 'Monitoreo en tiempo real · Alertas · Bloqueos', `<button class="pr-btn pr-btn-primary" data-action="nueva-solicitud">+ Solicitar Ampliación</button>`)}
      ${this._kpis([{ label: 'Alertas Activas', value: alerts.length, cls: alerts.length ? 'alert' : 'ok' }, { label: 'Tolerancia', value: PresupuestosData.data.configuracion.tolerancia_variacion_pct + '%', sub: 'variación permitida' }, { label: 'Alerta al', value: PresupuestosData.data.configuracion.alerta_ejecucion_pct + '%', sub: 'de ejecución' }])}
      <div class="pr-card"><div class="pr-card-head">Alertas de Desviación</div><div class="pr-card-body" style="padding:0">
        ${alerts.length ? alerts.map(a => `<div style="padding:12px 16px;border-bottom:1px solid var(--pr-border);display:flex;gap:10px">
          <span class="pr-badge pr-badge-${a.severidad === 'alta' ? 'red' : 'yellow'}">${a.severidad}</span>
          <div><strong>${a.tipo}</strong> — ${a.area} (${a.periodo})<br><span style="font-size:13px">${a.mensaje}</span></div></div>`).join('') : '<p style="padding:16px">Sin alertas activas</p>'}
      </div></div>`;
  },

  _pSolicitudes() {
    return `${this._roleBar()}${this._header('Solicitudes de Modificación', 'Ampliación · Reducción · Transferencia',
      `<button class="pr-btn pr-btn-primary" data-action="nueva-solicitud">+ Nueva Solicitud</button>`)}
      ${this._table('Solicitudes', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo' }, { l: 'Área', f: 'area' },
        { l: 'Monto', f: 'monto_solicitado', num: true, money: true }, { l: 'Aprobado', f: 'monto_aprobado', num: true, money: true },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Nivel', f: 'nivel', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], PresupuestosData.data.solicitudes_modificacion, null)}`;
  },

  _pAprobaciones() {
    let h = `${this._roleBar()}${this._header('Aprobaciones', 'Nivel 1 → 2 → 3 → Dirección → Consejo')}`;
    h += `<div class="pr-card"><div class="pr-table-wrap"><table class="pr-table"><thead><tr>
      <th>Solicitud</th><th>Nivel</th><th>Rol Aprobador</th><th>Estatus</th><th>Comentario</th><th>Acción</th></tr></thead><tbody>
      ${PresupuestosData.data.aprobaciones.map(a => `<tr><td>${a.solicitud_id}</td><td>${a.nivel}</td><td>${a.aprobador_rol}</td>
        <td>${this._badge(a.estatus)}</td><td>${a.comentario || '—'}</td>
        <td>${a.estatus === 'pendiente' ? `<button class="pr-btn pr-btn-sm" data-act="aprobar-sol" data-id="${a.solicitud_id}" data-nivel="${a.nivel}">Aprobar</button>` : '—'}</td></tr>`).join('')}
      </tbody></table></div></div>`;
    return h;
  },

  _pKpis() {
    const k = PresupuestosData.getKpis();
    return `${this._roleBar()}${this._header('Indicadores KPI', 'Ejecutivo · Gerencial · Operativo')}
      ${this._kpis([
        { label: '% Ejecución Global', value: PresupuestosData._pct(k.ejecucion_global), cls: '' },
        { label: '% Desviación', value: PresupuestosData._pct(k.desviacion_global), cls: 'warn' },
        { label: '% Cumplimiento Metas', value: PresupuestosData._pct(k.cumplimiento_ingresos), cls: 'ok' },
        { label: 'ROI Presupuestal', value: PresupuestosData._pct(k.roi), cls: 'ok' },
        { label: 'Rentabilidad Real', value: PresupuestosData._fmt(k.utilidad_real), cls: '' },
        { label: 'Rentabilidad Pres.', value: PresupuestosData._fmt(k.utilidad_pres), cls: '' }
      ])}
      <div class="pr-chart-grid">${this._chart('pr-chart-kpi-radar', 'Panel KPI Consolidado')}${this._chart('pr-chart-variacion', 'Ejecución por Área')}</div>`;
  },

  _pReportes() {
    const reps = ['Presupuesto vs Real Global', 'Variaciones por Centro de Costo', 'Ejecución por Departamento', 'Ingresos Presupuestados', 'Gastos por Categoría', 'Forecast Financiero', 'Escenarios Comparativos', 'Consolidación Multiempresa', 'Ranking Sucursales', 'Solicitudes y Aprobaciones', 'Proyectos e Inversiones', 'Nómina Proyectada', 'Compras por Proveedor', 'Bitácora de Cambios'];
    return `${this._roleBar()}${this._header('Reportes Presupuestales', 'PDF · Excel · CSV · XML')}
      <div class="pr-cards-grid">${reps.map(r => `<div class="pr-entity-card"><h4>📄 ${r}</h4>
        <button class="pr-btn pr-btn-sm" data-action="export" data-fmt="PDF" style="margin-top:8px">PDF</button>
        <button class="pr-btn pr-btn-sm" data-action="export" data-fmt="Excel">Excel</button></div>`).join('')}</div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Trazabilidad total de cambios presupuestales',
      `<button class="pr-btn" data-action="export" data-fmt="CSV">Exportar</button>
       <button class="pr-btn" data-action="reset">Restaurar Datos</button>`)}
      ${this._filters()}${this._table('Bitácora', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], PresupuestosData.data.bitacora, null)}
      ${this._table('Auditoría Sistema', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Acción', f: 'accion' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], PresupuestosData.data.auditoria, null)}`;
  },

  _pConfig() {
    const c = PresupuestosData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración Presupuestal', 'Parámetros · Tolerancias · Integraciones')}
      <div class="pr-card"><div class="pr-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'limites_aprobacion'].includes(k)).map(([k, v]) =>
          `<div class="pr-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--pr-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--pr-primary)">Límites de Aprobación</h4>
        ${Object.entries(c.limites_aprobacion || {}).map(([k, v]) => `<div class="pr-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${PresupuestosData._fmt(v)}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--pr-primary)">Integraciones ERP</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="pr-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>`;
  }
};

window.PresupuestosModule = PresupuestosModule;