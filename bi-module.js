/**
 * BI MODULE V22 — ERP Eben Ezer Aviation
 * Business Intelligence · 22 menús · DWH · ETL · Self-Service · IntelligenceSync
 */
const BiModule = {
  route: 'bi', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', modulo: 'Todos', area: 'Todos' },
  page: 1, pageSize: 12, sortField: 'periodo', sortDir: 'desc', tabIdx: 0, drillDown: null, _chartInst: {},
  ssLayout: [], ssDragType: null,

  _subId(r) { return r === 'bi' ? 'dashboard' : r.replace('bi-', ''); },
  isBiRoute(r) { return r === 'bi' || (r && r.startsWith('bi-')); },

  render(route) {
    BiData.init();
    this.route = route || 'bi';
    this.subRoute = this._subId(route);
    this.ssLayout = BiData.data.self_service_canvas?.layout || [];
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="bi-module">
      <aside class="bi-sidebar">${this._nav()}</aside>
      <div class="bi-main" id="bi-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    this._bindSelfService();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    BiData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="bi-sidebar-header"><h2>📊 Business Intelligence</h2><p>${BiData.data?.meta?.empresa || 'El Sabor Norteño'} · V22</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="bi-nav-group"><div class="bi-nav-title">${gr}</div>
        ${items.map(s => `<a href="#bi${s.id === 'dashboard' ? '' : '-' + s.id}" class="bi-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = BiData.CURRENT_USER;
    return `<div class="bi-role-bar"><span>Rol:</span><select id="bi-rol">${Object.entries(BiData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--bi-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="bi-header"><div><h1>${t}</h1><p>${d}</p></div><div class="bi-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="bi-kpi-grid">${c.map(k => `<div class="bi-kpi ${k.cls || ''}"><div class="bi-kpi-label">${k.label}</div><div class="bi-kpi-value">${k.value}</div>${k.sub ? `<div class="bi-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      activo: 'green', operativo: 'green', vigente: 'green', aprobado: 'green', certificado: 'green', publicado: 'green',
      completado: 'green', consolidado: 'green', calculado: 'green', implementado: 'green', produccion: 'green', normal: 'green',
      en_ejecucion: 'blue', en_proceso: 'blue', en_analisis: 'blue', actualizando: 'blue', staging: 'blue', entrenamiento: 'blue',
      pendiente: 'yellow', borrador: 'gray', revision: 'yellow', abierto: 'yellow', pausado: 'orange',
      error: 'red', alerta: 'red', critico: 'red', confidencial: 'violet', alta: 'red', medio: 'orange'
    };
    return `<span class="bi-badge bi-badge-${m[s] || 'gray'}">${(s || '—').replace(/_/g, ' ')}</span>`;
  },

  _prog(pct) { const cls = pct >= 100 ? 'ok' : pct >= 70 ? 'warn' : 'alert'; return `<div class="bi-progress"><div class="bi-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(0)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = BiData.data.meta.months;
    const modulos = ['Todos', ...BiData.MODULOS_ERP];
    const areas = ['Todos', ...BiData.AREAS_NEGOCIO];
    return `<div class="bi-filters">
      <div class="bi-filter"><label>Buscar</label><input class="bi-fi" data-f="search" value="${f.search}"></div>
      <div class="bi-filter"><label>Periodo</label><select class="bi-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="bi-filter"><label>Módulo</label><select class="bi-fi" data-f="modulo">${modulos.map(l => `<option ${f.modulo === l ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="bi-filter"><label>Área</label><select class="bi-fi" data-f="area">${areas.map(l => `<option ${f.area === l ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      <div class="bi-filter"><label>Estatus</label><select class="bi-fi" data-f="estatus">${['Todos','activo','completado','en_ejecucion','error','certificado','borrador','vigente','alerta','normal','pendiente','produccion'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = BiData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = BiData.paginate(filtered, this.page, this.pageSize);
    return `<div class="bi-card"><div class="bi-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--bi-muted)">${total} registros</span></div>
      <div class="bi-table-wrap"><table class="bi-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.estatus === 'error' || r.estatus === 'alerta' ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = BiData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = BiData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.numFmt) v = BiData._num(v, c.numFmt === true ? 2 : c.numFmt);
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--bi-primary);font-weight:600">${r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'etl_jobs' && r.estatus !== 'en_ejecucion' ? `<button class="bi-btn bi-btn-sm bi-btn-primary" data-act="run-etl" data-id="${r.id}">Ejecutar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="bi-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="bi-btn bi-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="bi-btn bi-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="bi-chart-box"><h3>${title}</h3><div class="bi-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="bi-tabs">${labels.map((l, i) => `<div class="bi-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = BiData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="bi-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _etlPanel() {
    const jobs = BiData.getEtlStatus();
    return `<div class="bi-etl-panel">${jobs.map(j => `<div class="bi-etl-card ${j.estatus}">
      <div class="bi-etl-name">${j.nombre}</div>
      <div style="margin:8px 0">${this._prog(j.progreso_pct)}</div>
      <div class="bi-etl-meta">${this._badge(j.estatus)} · ${j.registros} reg. · ${j.ultima_ejecucion?.slice(0, 16) || '—'}</div>
      ${j.estatus !== 'en_ejecucion' ? `<button class="bi-btn bi-btn-sm" data-act="run-etl" data-id="${j.id}" style="margin-top:8px">↻ Ejecutar</button>` : '<span style="font-size:11px;color:var(--bi-primary)">● En ejecución…</span>'}
    </div>`).join('')}</div>`;
  },

  _starSchema() {
    const d = BiData.data;
    return `<div class="bi-star-schema">
      <div class="bi-star-dims">
        ${[{ t: 'dim_tiempo', n: d.dim_tiempo.length }, { t: 'dim_area', n: d.dim_area.length }, { t: 'dim_producto', n: d.dim_producto.length }, { t: 'dim_cliente', n: d.dim_cliente.length }, { t: 'dim_modulo', n: d.dim_modulo.length }].map(x =>
          `<div class="bi-star-dim"><span>Dimensión</span><strong>${x.t}</strong>${x.n} registros</div>`).join('')}
      </div>
      <div class="bi-star-fact"><strong>FACT TABLES</strong>ventas · producción · finanzas · inventario</div>
    </div>`;
  },

  _selfServiceWorkspace() {
    const c = BiData.data.self_service_canvas;
    const dims = c.dimensiones.map(d => `<div class="bi-ss-chip" draggable="true" data-ss-type="dim" data-ss-val="${d}">📐 ${d}</div>`).join('');
    const mets = c.metricas.map(m => `<div class="bi-ss-chip" draggable="true" data-ss-type="met" data-ss-val="${m}">📈 ${m}</div>`).join('');
    const dropped = this.ssLayout.length ? this.ssLayout.map((item, i) =>
      `<span class="bi-ss-dropped" data-ss-idx="${i}">${item.type === 'dim' ? '📐' : '📈'} ${item.val}<span class="bi-ss-remove" data-act="ss-remove" data-idx="${i}">×</span></span>`).join('')
      : '<div class="bi-ss-canvas-placeholder">Arrastra dimensiones y métricas aquí para construir tu reporte</div>';
    return `<div class="bi-ss-workspace">
      <div class="bi-ss-palette"><h4>Dimensiones</h4>${dims}<h4 style="margin-top:14px">Métricas</h4>${mets}</div>
      <div class="bi-ss-canvas" id="bi-ss-canvas">${dropped}</div>
      <div class="bi-ss-preview"><h4 style="font-size:12px;margin:0 0 10px">Vista Previa</h4>
        <div class="bi-ss-preview-chart" id="bi-ss-preview">${this.ssLayout.length ? `Gráfico ${this.ssLayout.filter(x => x.type === 'met').length > 0 ? 'bar' : 'table'} — ${this.ssLayout.length} campos` : 'Sin campos'}</div>
        <button class="bi-btn bi-btn-primary bi-btn-sm" data-act="ss-save" style="margin-top:10px;width:100%">Guardar Reporte</button>
      </div>
    </div>`;
  },

  _exec360() {
    const ex = BiData.getExecutive360();
    const k = ex.kpis;
    return `<div class="bi-exec-360">
      <div class="bi-exec-radar">
        ${this._kpis([
          { label: 'Revenue Growth', value: BiData._pct(k.revenue_growth), cls: k.revenue_growth >= 10 ? 'ok' : 'warn' },
          { label: 'EBITDA Margin', value: BiData._pct(k.ebitda_margin), cls: 'ok' },
          { label: 'OEE Planta', value: BiData._pct(k.oee_planta), cls: k.oee_planta >= 80 ? 'ok' : 'warn' },
          { label: 'OTIF', value: BiData._pct(k.otif), cls: 'ok' },
          { label: 'NPS', value: k.nps + ' pts', cls: k.nps >= 70 ? 'ok' : 'warn' },
          { label: 'Ventas Mes', value: BiData._fmt(k.ventas_mes) }
        ])}
        <div class="bi-chart-grid" style="margin:0">${this._chart('bi-chart-exec-ventas', 'Tendencia Ingresos 12M')}${this._chart('bi-chart-exec-fin', 'EBITDA vs Utilidad')}</div>
      </div>
      <div>
        <div class="bi-card"><div class="bi-card-head">Módulos ERP Conectados</div><div class="bi-card-body">
          <div class="bi-exec-modules">${ex.modulos.map(m => `<div class="bi-exec-mod"><strong>${m.widgets}</strong><span>${m.modulo}</span></div>`).join('')}</div>
        </div></div>
        ${this._alerts()}
      </div>
    </div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), warehouse: () => this._pWarehouse(), modelado: () => this._pModelado(),
      reporteria: () => this._pReporteria(), dashboards: () => this._pDashboards(), 'kpis-corp': () => this._pKpisCorp(),
      descriptivo: () => this._pDescriptivo(), diagnostico: () => this._pDiagnostico(), predictivo: () => this._pPredictivo(),
      prescriptivo: () => this._pPrescriptivo(), 'tiempo-real': () => this._pTiempoReal(), mining: () => this._pMining(),
      visualizacion: () => this._pVisualizacion(), indicadores: () => this._pIndicadores(), gobierno: () => this._pGobierno(),
      integracion: () => this._pIntegracion(), ia: () => this._pIa(), 'self-service': () => this._pSelfService(),
      ejecutivos: () => this._pEjecutivos(), auditoria: () => this._pAuditoria(), catalogo: () => this._pCatalogo(),
      config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.bi-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'bi' : 'bi-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.bi-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.bi-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#bi-rol')?.addEventListener('change', e => { BiData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + BiData.ROLES[e.target.value].label); this._refresh(); });
  },

  _bindSelfService() {
    const canvas = document.getElementById('bi-ss-canvas');
    if (!canvas) return;
    document.querySelectorAll('.bi-ss-chip').forEach(chip => {
      chip.ondragstart = e => { e.dataTransfer.setData('text/plain', JSON.stringify({ type: chip.dataset.ssType, val: chip.dataset.ssVal })); chip.classList.add('dragging'); };
      chip.ondragend = () => chip.classList.remove('dragging');
    });
    canvas.ondragover = e => { e.preventDefault(); canvas.classList.add('drag-over'); };
    canvas.ondragleave = () => canvas.classList.remove('drag-over');
    canvas.ondrop = e => {
      e.preventDefault(); canvas.classList.remove('drag-over');
      try {
        const item = JSON.parse(e.dataTransfer.getData('text/plain'));
        if (!this.ssLayout.some(x => x.type === item.type && x.val === item.val)) {
          this.ssLayout.push(item);
          BiData.data.self_service_canvas.layout = this.ssLayout;
          this._refresh();
        }
      } catch {}
    };
  },

  _refresh() {
    const main = document.getElementById('bi-main');
    if (!main) return;
    Object.values(this._chartInst).forEach(c => c.destroy?.());
    this._chartInst = {};
    main.innerHTML = this._panel();
    this._bind(document.getElementById('content-area'));
    this._charts();
    this._bindSelfService();
    if (window.lucide) lucide.createIcons();
  },

  _action(act, ds) {
    if (act === 'export') return Notifications?.toast?.(`Exportando ${ds.fmt}…`);
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración BI?')) { BiData.reset(); this.render(this.route); } return; }
    if (act === 'sync-intelligence') { const r = BiData.sync(); Notifications?.toast?.(r.offline ? 'Recalculado local (IntelligenceSync offline)' : 'IntelligenceSync sincronizado'); this._refresh(); return; }
    if (act === 'run-etl') { const r = BiData.ejecutarEtl(ds.id); Notifications?.toast?.(r.error || `ETL ${ds.id} iniciado`); this._refresh(); setTimeout(() => this._refresh(), 900); }
    if (act === 'ss-save') return this._modalSelfService();
    if (act === 'ss-remove') { this.ssLayout.splice(+ds.idx, 1); BiData.data.self_service_canvas.layout = this.ssLayout; this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalSelfService() {
    const ov = document.createElement('div'); ov.className = 'bi-modal-overlay';
    ov.innerHTML = `<div class="bi-modal"><div class="bi-modal-head"><h2>Guardar Reporte Self-Service</h2><button class="bi-btn bi-btn-sm" id="cx">✕</button></div>
      <div class="bi-modal-body">
        <div class="bi-form-group"><label>Nombre del reporte</label><input id="ss-nombre" value="Mi Reporte ${Date.now().toString(36).slice(-4).toUpperCase()}"></div>
        <div class="bi-form-group"><label>Visualización</label><select id="ss-viz"><option value="bar">Barras</option><option value="line">Líneas</option><option value="pie">Pastel</option><option value="table">Tabla</option></select></div>
        <p style="font-size:12px;color:var(--bi-muted)">Campos: ${this.ssLayout.map(x => x.val).join(', ') || 'ninguno'}</p>
      </div><div class="bi-modal-foot"><button class="bi-btn" id="cc">Cancelar</button><button class="bi-btn bi-btn-primary" id="cs">Guardar → IntelligenceSync</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = BiData.crearReporteSelfService({ nombre: ov.querySelector('#ss-nombre').value, campos: this.ssLayout.map(x => x.val), visualizacion: ov.querySelector('#ss-viz').value });
      Notifications?.toast?.(r.error || `Reporte ${r.id} guardado`); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = BiData.getTendenciaVentas();
    const fin = BiData.getTendenciaFinanzas();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const k = BiData.getKpis();
    const cfgs = {
      'bi-chart-ventas': { type: 'line', labels: months, datasets: [
        { label: 'Ingresos', data: tend.map(c => c.ingreso), color: '#4338ca' },
        { label: 'Unidades', data: tend.map(c => c.unidades), color: '#6366f1' }
      ]},
      'bi-chart-margen': { type: 'bar', labels: months, data: tend.map(c => c.margen), label: 'Margen %', color: '#4338ca' },
      'bi-chart-etl': { type: 'doughnut', labels: ['Completado', 'En ejecución', 'Error'], data: [
        BiData.data.etl_jobs.filter(e => e.estatus === 'completado').length,
        BiData.data.etl_jobs.filter(e => e.estatus === 'en_ejecucion').length,
        BiData.data.etl_jobs.filter(e => e.estatus === 'error').length
      ], colors: ['#059669', '#2563eb', '#dc2626'] },
      'bi-chart-kpi': { type: 'bar', labels: ['Rev.Growth', 'EBITDA', 'OEE', 'OTIF', 'NPS'], data: [k.revenue_growth, k.ebitda_margin, k.oee_planta, k.otif, k.nps], color: '#4338ca' },
      'bi-chart-exec-ventas': { type: 'line', labels: months, data: tend.map(c => c.ingreso), label: 'Ingresos', color: '#4338ca' },
      'bi-chart-exec-fin': { type: 'bar', labels: months.slice(-6), datasets: [
        { label: 'EBITDA', data: fin.slice(-6).map(c => c.ebitda), color: '#4338ca' },
        { label: 'Utilidad', data: fin.slice(-6).map(c => c.utilidad), color: '#6366f1' }
      ]},
      'bi-chart-oee': { type: 'line', labels: months, data: BiData.data.fact_produccion.map(f => f.oee_pct), label: 'OEE %', color: '#4338ca' },
      'bi-chart-predict': { type: 'line', labels: BiData.data.analisis_predictivo.map(p => p.periodo.slice(5)), data: BiData.data.analisis_predictivo.map(p => p.prediccion), label: 'Predicción', color: '#4338ca' }
    };
    document.querySelectorAll('.bi-chart-canvas canvas').forEach(cv => {
      const c = cfgs[cv.id]; if (!c) return;
      const ctx = cv.getContext('2d');
      if (c.type === 'doughnut') {
        this._chartInst[cv.id] = new Chart(ctx, { type: 'doughnut', data: { labels: c.labels, datasets: [{ data: c.data, backgroundColor: c.colors }] }, options: { responsive: true, maintainAspectRatio: false } });
      } else if (c.datasets) {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type || 'line', data: { labels: c.labels, datasets: c.datasets.map(ds => ({ label: ds.label, data: ds.data, borderColor: ds.color, backgroundColor: c.type === 'bar' ? ds.color + '99' : 'transparent', fill: false, tension: 0.3 })) }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      } else {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type, data: { labels: c.labels, datasets: [{ label: c.label, data: c.data, borderColor: c.color, backgroundColor: c.type === 'bar' ? c.color + '99' : 'transparent', tension: 0.3 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      }
    });
  },

  /* ── 22 PANELES ── */
  _pDashboard() {
    const k = BiData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard BI Corporativo', 'DWH · ETL · KPIs · IntelligenceSync — El Sabor Norteño',
      `<button class="bi-btn" data-action="sync-intelligence">↻ IntelligenceSync</button>
       <button class="bi-btn" data-action="export" data-fmt="PDF">PDF</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Revenue Growth', value: BiData._pct(k.revenue_growth), cls: k.revenue_growth >= 10 ? 'ok' : 'warn' },
        { label: 'EBITDA Margin', value: BiData._pct(k.ebitda_margin), cls: 'ok' },
        { label: 'OEE Planta', value: BiData._pct(k.oee_planta), cls: k.oee_planta >= 80 ? 'ok' : 'warn' },
        { label: 'ETL OK', value: BiData._pct(k.etl_ok_pct), cls: k.etl_ok_pct >= 80 ? 'ok' : 'warn' },
        { label: 'Registros DWH', value: BiData._num(k.registros_dwh, 0) },
        { label: 'Dashboards Activos', value: k.dashboards_activos },
        { label: 'Datasets Certificados', value: k.datasets_certificados, cls: 'ok' },
        { label: 'Alertas', value: k.alertas_activas, cls: k.alertas_activas ? 'warn' : 'ok' }
      ])}
      ${this._etlPanel()}
      <div class="bi-chart-grid">
        ${this._chart('bi-chart-ventas', 'Tendencia Ventas 12 Meses')}
        ${this._chart('bi-chart-etl', 'Estado ETL Jobs')}
        ${this._chart('bi-chart-kpi', 'KPIs Corporativos')}
      </div>`;
  },

  _pWarehouse() {
    const d = BiData.data;
    return `${this._roleBar()}${this._header('Data Warehouse', 'eea_dwh_v22 · Staging · Star Schema · 12 meses históricos')}
      ${this._kpis([
        { label: 'Fact Ventas', value: d.fact_ventas.length },
        { label: 'Fact Producción', value: d.fact_produccion.length },
        { label: 'Fact Finanzas', value: d.fact_finanzas.length },
        { label: 'Fact Inventario', value: d.fact_inventario.length },
        { label: 'Dimensiones', value: d.dim_tiempo.length + d.dim_area.length + d.dim_producto.length + d.dim_cliente.length + d.dim_modulo.length },
        { label: 'Retención', value: d.configuracion.retencion_anios + ' años' }
      ])}
      ${this._starSchema()}
      ${this._table('Fact Table — Ventas', [
        { l: 'ID', f: 'id' }, { l: 'Periodo', f: 'periodo', drill: true }, { l: 'Producto ID', f: 'dim_producto_id' },
        { l: 'Unidades', f: 'unidades', num: true }, { l: 'Ingreso', f: 'ingreso', money: true, num: true },
        { l: 'Margen %', f: 'margen_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], d.fact_ventas, 'fact_ventas', false)}`;
  },

  _pModelado() {
    const d = BiData.data;
    return `${this._roleBar()}${this._header('Modelado Dimensional', 'Star Schema · Dimensiones · Hechos · Relaciones')}
      ${this._starSchema()}
      ${this._table('Dimensiones — Tiempo', [
        { l: 'ID', f: 'id' }, { l: 'Periodo', f: 'periodo', drill: true }, { l: 'Año', f: 'anio', num: true },
        { l: 'Mes', f: 'mes_nombre' }, { l: 'Trimestre', f: 'trimestre' }, { l: 'Días Hábiles', f: 'dias_habiles', num: true }
      ], d.dim_tiempo, 'dim_tiempo', false)}
      ${this._table('Dimensiones — Módulos ERP', [
        { l: 'ID', f: 'id' }, { l: 'Módulo', f: 'modulo', drill: true }, { l: 'Área', f: 'area', badge: true },
        { l: 'Tablas Origen', f: 'tablas_origen', num: true }, { l: 'Registros', f: 'registros_aprox', num: true, numFmt: 0 }
      ], d.dim_modulo, 'dim_modulo', false)}`;
  },

  _pReporteria() {
    return `${this._roleBar()}${this._header('Reportería', 'Reportes programados · PDF/Excel · Por módulo ERP')}
      ${this._filters()}${this._table('Catálogo de Reportes', [
        { l: 'ID', f: 'id' }, { l: 'Reporte', f: 'nombre', drill: true }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Módulo', f: 'modulo' }, { l: 'Formato', f: 'formato' }, { l: 'Frecuencia', f: 'frecuencia' },
        { l: 'Última Gen.', f: 'ultima_gen' }, { l: 'Suscriptores', f: 'suscriptores', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.reportes, 'reportes', false)}
      <div class="bi-card"><div class="bi-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px">
        ${BiData.data.reportes.slice(0, 5).map(r => `<button class="bi-btn" data-action="export" data-fmt="PDF">${r.nombre} PDF</button>`).join('')}
      </div></div>`;
  },

  _pDashboards() {
    return `${this._roleBar()}${this._header('Dashboards por Módulo', '15 módulos ERP · Widgets · IntelligenceSync')}
      ${this._filters()}${this._table('Dashboards Activos', [
        { l: 'ID', f: 'id' }, { l: 'Módulo', f: 'modulo', drill: true, badge: true }, { l: 'Nombre', f: 'nombre' },
        { l: 'Widgets', f: 'widgets', num: true }, { l: 'Vistas', f: 'vistas', num: true },
        { l: 'Usuarios', f: 'usuarios_activos', num: true }, { l: 'Fuente', f: 'fuente' },
        { l: 'Actualización', f: 'ultima_actualizacion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.dashboards_modulo, 'dashboards_modulo', false)}`;
  },

  _pKpisCorp() {
    const k = BiData.getKpis();
    return `${this._roleBar()}${this._header('KPIs Corporativos', 'Scorecard · Metas vs Actual · Tendencias')}
      ${this._kpis([
        { label: 'Revenue Growth', value: BiData._pct(k.revenue_growth) },
        { label: 'EBITDA Margin', value: BiData._pct(k.ebitda_margin) },
        { label: 'OEE Planta', value: BiData._pct(k.oee_planta) },
        { label: 'OTIF', value: BiData._pct(k.otif) },
        { label: 'NPS', value: k.nps + ' pts' },
        { label: 'Ventas Mes', value: BiData._fmt(k.ventas_mes) }
      ])}
      ${this._table('Scorecard Corporativo', [
        { l: 'Indicador', f: 'indicador', drill: true }, { l: 'Área', f: 'area', badge: true },
        { l: 'Meta', f: 'meta', num: true }, { l: 'Actual', f: 'actual', numFmt: 2, num: true },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true }, { l: 'Tendencia', f: 'tendencia', badge: true }
      ], BiData.data.kpis_corporativos, 'kpis_corporativos', false)}
      <div class="bi-chart-grid">${this._chart('bi-chart-kpi', 'KPI Dashboard')}${this._chart('bi-chart-margen', 'Margen Mensual')}</div>`;
  },

  _pDescriptivo() {
    return `${this._roleBar()}${this._header('Análisis Descriptivo', 'Qué pasó · Ventas · Mix · Clientes activos')}
      ${this._filters()}${this._table('Resumen Descriptivo 12 Meses', [
        { l: 'Periodo', f: 'periodo', drill: true }, { l: 'Ventas Total', f: 'ventas_total', money: true, num: true },
        { l: 'Ticket Promedio', f: 'ticket_promedio', money: true, num: true },
        { l: 'Mix Alimentos %', f: 'mix_alimentos_pct', pct: true, num: true },
        { l: 'Clientes Activos', f: 'clientes_activos', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.analisis_descriptivo, 'analisis_descriptivo', false)}
      <div class="bi-chart-grid">${this._chart('bi-chart-ventas', 'Serie Ventas')}${this._chart('bi-chart-margen', 'Margen por Periodo')}</div>`;
  },

  _pDiagnostico() {
    return `${this._roleBar()}${this._header('Análisis Diagnóstico', 'Por qué pasó · Causa raíz · Impacto · Acciones')}
      ${this._table('Hallazgos Diagnósticos', [
        { l: 'ID', f: 'id' }, { l: 'Hallazgo', f: 'hallazgo', drill: true }, { l: 'Causa', f: 'causa' },
        { l: 'Impacto', f: 'impacto', badge: true }, { l: 'Área', f: 'area' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.analisis_diagnostico, 'analisis_diagnostico', false)}`;
  },

  _pPredictivo() {
    return `${this._roleBar()}${this._header('Análisis Predictivo', 'Qué pasará · Modelos ML · Intervalos de confianza')}
      ${this._table('Predicciones — Últimos 6 Meses', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Modelo', f: 'modelo', badge: true },
        { l: 'Predicción', f: 'prediccion', money: true, num: true }, { l: 'Confianza %', f: 'intervalo_confianza', pct: true, num: true },
        { l: 'Desviación %', f: 'desviacion_pct', numFmt: 2, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.analisis_predictivo, 'analisis_predictivo', false)}
      <div class="bi-chart-grid">${this._chart('bi-chart-predict', 'Serie Predictiva')}${this._chart('bi-chart-oee', 'OEE Forecast Base')}</div>`;
  },

  _pPrescriptivo() {
    return `${this._roleBar()}${this._header('Análisis Prescriptivo', 'Qué hacer · Recomendaciones · Beneficio estimado')}
      ${this._table('Recomendaciones Prescriptivas', [
        { l: 'ID', f: 'id' }, { l: 'Escenario', f: 'escenario', drill: true }, { l: 'Recomendación', f: 'recomendacion' },
        { l: 'Beneficio Est.', f: 'beneficio_estimado', money: true, num: true }, { l: 'Confianza', f: 'confianza_pct', pct: true, num: true },
        { l: 'Prioridad', f: 'prioridad', badge: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.analisis_prescriptivo, 'analisis_prescriptivo', false)}`;
  },

  _pTiempoReal() {
    const streams = BiData.data.streams_tiempo_real;
    return `${this._roleBar()}${this._header('Tiempo Real', 'Streams en vivo · Latencia · Umbrales · IntelligenceSync',
      `<button class="bi-btn" data-action="sync-intelligence">↻ Refresh</button>`)}
      ${this._alerts()}
      <div class="bi-rt-grid">${streams.map(s => `<div class="bi-rt-panel ${s.estatus === 'alerta' ? 'alerta' : ''}">
        <div style="font-size:10px;color:var(--bi-muted)">${s.fuente}</div>
        <div class="bi-rt-valor">${s.valor}</div>
        <div style="font-size:12px">${s.metrica} · umbral ${s.umbral}</div>
        <div style="font-size:11px;color:var(--bi-muted);margin-top:4px">${s.latencia_ms}ms ${this._badge(s.estatus)}</div>
      </div>`).join('')}</div>`;
  },

  _pMining() {
    return `${this._roleBar()}${this._header('Data Mining', 'K-Means · Apriori · Random Forest · Segmentación')}
      ${this._table('Proyectos Data Mining', [
        { l: 'ID', f: 'id' }, { l: 'Algoritmo', f: 'algoritmo', badge: true }, { l: 'Objetivo', f: 'objetivo', drill: true },
        { l: 'Registros', f: 'registros', num: true }, { l: 'Clusters', f: 'clusters', num: true },
        { l: 'Silhouette', f: 'silhouette', numFmt: 2, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.data_mining, 'data_mining', false)}`;
  },

  _pVisualizacion() {
    return `${this._roleBar()}${this._header('Visualización', 'Chart.js · ECharts · ApexCharts · D3')}
      ${this._table('Biblioteca de Visualizaciones', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre', drill: true }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Librería', f: 'libreria' }, { l: 'Módulo', f: 'modulo' }, { l: 'Vistas', f: 'vistas', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.visualizaciones, 'visualizaciones', false)}
      <div class="bi-chart-grid">${this._chart('bi-chart-ventas', 'Demo Line Chart')}${this._chart('bi-chart-etl', 'Demo Doughnut')}</div>`;
  },

  _pIndicadores() {
    return `${this._roleBar()}${this._header('Indicadores', 'Definiciones · Fórmulas · Fuentes · Responsables')}
      ${this._table('Catálogo de Indicadores', [
        { l: 'Código', f: 'codigo' }, { l: 'Indicador', f: 'nombre', drill: true }, { l: 'Fórmula', f: 'formula' },
        { l: 'Frecuencia', f: 'frecuencia' }, { l: 'Fuente', f: 'fuente' }, { l: 'Responsable', f: 'responsable' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.indicadores, 'indicadores', false)}`;
  },

  _pGobierno() {
    return `${this._roleBar()}${this._header('Gobierno de Datos', 'Políticas · Calidad · Clasificación · Cumplimiento')}
      ${this._table('Políticas de Gobierno', [
        { l: 'ID', f: 'id' }, { l: 'Política', f: 'politica', drill: true }, { l: 'Versión', f: 'version' },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true }, { l: 'Última Revisión', f: 'ultima_revision' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.gobierno_datos, 'gobierno_datos', false)}
      ${this._table('Calidad de Datasets', [
        { l: 'Dataset', f: 'dataset', drill: true }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Dominio', f: 'dominio' },
        { l: 'Propietario', f: 'propietario' }, { l: 'Sensibilidad', f: 'sensibilidad', badge: true },
        { l: 'Calidad %', f: 'calidad_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.catalogo_datos, 'catalogo_datos', false)}`;
  },

  _pIntegracion() {
    const c = BiData.data.configuracion;
    const syncOk = !!window.IntelligenceSync;
    return `${this._roleBar()}${this._header('Integración IntelligenceSync', 'ETL · Módulos ERP · recalcAll() · onEtlJob()')}
      <div class="bi-sync-card"><strong>IntelligenceSync ${syncOk ? '● Conectado' : '○ Offline (modo local)'}</strong>
        <p>Puente BI: onEtlJob() · onSelfServiceReport() · recalcBi() · recalcAll()</p>
        <button class="bi-btn bi-btn-primary" data-action="sync-intelligence" style="margin-top:10px">Sincronizar Ahora</button>
      </div>
      ${this._etlPanel()}
      <div class="bi-card"><div class="bi-card-head">Integraciones Activas</div><div class="bi-card-body">
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px dashed var(--bi-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>`;
  },

  _pIa() {
    return `${this._roleBar()}${this._header('IA / ML Models', 'Forecast · Anomalías · Clasificación · NLP')}
      ${this._table('Modelos de Machine Learning', [
        { l: 'ID', f: 'id' }, { l: 'Modelo', f: 'nombre', drill: true }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Algoritmo', f: 'algoritmo' }, { l: 'Precisión', f: 'precision_pct', pct: true, num: true },
        { l: 'Último Train', f: 'ultimo_train' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.modelos_ia, 'modelos_ia', false)}
      <div class="bi-chart-grid">${this._chart('bi-chart-predict', 'Predicciones ML')}${this._chart('bi-chart-oee', 'Anomalías OEE')}</div>`;
  },

  _pSelfService() {
    return `${this._roleBar()}${this._header('Self-Service BI', 'Drag & Drop · Constructor visual · Reportes personalizados',
      `<button class="bi-btn bi-btn-primary" data-act="ss-save">+ Nuevo Reporte</button>`)}
      ${this._selfServiceWorkspace()}
      ${this._table('Reportes Self-Service Guardados', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre', drill: true }, { l: 'Creador', f: 'creador' },
        { l: 'Visualización', f: 'visualizacion', badge: true }, { l: 'Compartido', f: 'compartido', bool: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.self_service, 'self_service', false)}`;
  },

  _pEjecutivos() {
    return `${this._roleBar()}${this._header('Dashboard Ejecutivo 360°', 'Vista consolidada CEO · Todos los módulos · KPIs críticos',
      `<button class="bi-btn" data-action="export" data-fmt="PDF">Ejecutivo PDF</button>
       <button class="bi-btn" data-action="sync-intelligence">↻ Sync</button>`)}
      ${this._exec360()}`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría BI', 'Bitácora · Accesos · Cambios · Trazabilidad')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], BiData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Sistema', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], BiData.data.auditoria, 'auditoria', false)}`;
  },

  _pCatalogo() {
    return `${this._roleBar()}${this._header('Catálogo de Datos', 'Metadatos · Linaje · Propietarios · Sensibilidad')}
      ${this._filters()}${this._table('Datasets Certificados', [
        { l: 'ID', f: 'id' }, { l: 'Dataset', f: 'dataset', drill: true }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Dominio', f: 'dominio' }, { l: 'Propietario', f: 'propietario' }, { l: 'Sensibilidad', f: 'sensibilidad', badge: true },
        { l: 'Registros', f: 'registros', num: true }, { l: 'Calidad %', f: 'calidad_pct', pct: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], BiData.data.catalogo_datos, 'catalogo_datos', false)}`;
  },

  _pConfig() {
    const c = BiData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración BI', 'DWH · ETL · Integraciones IntelligenceSync')}
      <div class="bi-card"><div class="bi-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'modulos_dashboard'].includes(k)).map(([k, v]) =>
          `<div style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--bi-border)"><span>${k.replace(/_/g, ' ')}</span><span>${Array.isArray(v) ? v.join(', ') : v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--bi-primary)">Módulos Dashboard</h4>
        <p style="font-size:13px">${(c.modulos_dashboard || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--bi-primary)">IntelligenceSync</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="bi-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.BiModule = BiModule;