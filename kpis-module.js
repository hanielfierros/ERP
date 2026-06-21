/**
 * KPIS MODULE V22 — ERP Eben Ezer Aviation
 * Centro de Inteligencia · 12 menús · Semaforos · IntelligenceSync
 */
const KpisModule = {
  route: 'kpis', subRoute: 'dashboard',
  filters: { search: '', categoria: 'Todos', semaforo: 'Todos', periodo: 'Todos', estatus: 'Todos' },
  page: 1, pageSize: 12, sortField: 'codigo', sortDir: 'asc', tabIdx: 0,
  drillDown: null, _chartInst: {}, _alertTimer: null, _liveAlerts: [],

  _subId(r) { return r === 'kpis' ? 'dashboard' : r.replace('kpis-', ''); },
  isKpisRoute(r) { return r === 'kpis' || (r && r.startsWith('kpis-')); },

  render(route) {
    this._stopAlertSim();
    KpisData.init();
    this.route = route || 'kpis';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="kpis-module">
      <aside class="kpis-sidebar">${this._nav()}</aside>
      <div class="kpis-main" id="kpis-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    this._startAlertSim();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    KpisData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="kpis-sidebar-header"><h2>🎯 Centro KPIs</h2><p>${KpisData.data?.meta?.empresa || 'Eben Ezer Aviation'} · V22</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="kpis-nav-group"><div class="kpis-nav-title">${gr}</div>
        ${items.map(s => `<a href="#kpis${s.id === 'dashboard' ? '' : '-' + s.id}" class="kpis-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = KpisData.CURRENT_USER;
    return `<div class="ki-role-bar"><span>Rol:</span><select id="ki-rol">${Object.entries(KpisData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--ki-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="ki-header"><div><h1>${t}</h1><p>${d}</p></div><div class="ki-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="ki-kpi-grid">${c.map(k => `<div class="ki-kpi ${k.cls || ''}"><div class="ki-kpi-label">${k.label}</div><div class="ki-kpi-value">${k.value}</div>${k.sub ? `<div class="ki-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      activo: 'green', vigente: 'green', validada: 'green', completado: 'green', calculado: 'blue', normal: 'green',
      monitoreo: 'yellow', revision: 'yellow', en_proceso: 'blue', pendiente: 'yellow', alerta: 'red',
      abierto: 'red', alta: 'red', media: 'orange', baja: 'gray', positiva: 'green', negativa: 'red'
    };
    return `<span class="ki-badge ki-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },

  _semaforo(s, pulse = false) {
    const cls = s === 'verde' ? 'green' : s === 'amarillo' ? 'yellow' : 'red';
    return `<span class="ki-semaforo ki-semaforo-${cls} ${pulse ? 'ki-pulse' : ''}" title="${s}"></span>`;
  },

  _trend(pct) {
    const up = pct >= 0;
    return `<span class="ki-trend ${up ? 'up' : 'down'}">${up ? '▲' : '▼'} ${Math.abs(pct).toFixed(1)}%</span>`;
  },

  _prog(pct) { const cls = pct >= 100 ? 'ok' : pct >= 85 ? 'warn' : 'alert'; return `<div class="ki-progress"><div class="ki-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = KpisData.data.meta.months;
    const cats = ['Todos', ...KpisData.CATEGORIAS];
    return `<div class="ki-filters">
      <div class="ki-filter"><label>Buscar</label><input class="ki-fi" data-f="search" value="${f.search}"></div>
      <div class="ki-filter"><label>Categoría</label><select class="ki-fi" data-f="categoria">${cats.map(c => `<option ${f.categoria === c ? 'selected' : ''}>${c}</option>`).join('')}</select></div>
      <div class="ki-filter"><label>Semáforo</label><select class="ki-fi" data-f="semaforo"><option>Todos</option><option value="verde" ${f.semaforo === 'verde' ? 'selected' : ''}>Verde</option><option value="amarillo" ${f.semaforo === 'amarillo' ? 'selected' : ''}>Amarillo</option><option value="rojo" ${f.semaforo === 'rojo' ? 'selected' : ''}>Rojo</option></select></div>
      <div class="ki-filter"><label>Periodo</label><select class="ki-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = KpisData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = KpisData.paginate(filtered, this.page, this.pageSize);
    return `<div class="ki-card"><div class="ki-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--ki-muted)">${total} registros</span></div>
      <div class="ki-table-wrap"><table class="ki-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.semaforo === 'rojo' ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = KpisData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.semaforo) v = this._semaforo(r[c.f] || r.semaforo);
        if (c.valor) v = KpisData.formatValor(r);
        if (c.meta) v = r.unidad === 'MXN' ? KpisData._fmt(r.meta) : KpisData._num(r.meta) + (r.unidad === '%' ? '%' : '');
        if (c.trend) v = this._trend(r.tendencia_pct || 0);
        if (c.pct) v = KpisData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--ki-primary);font-weight:600">${r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'kpis_catalog' ? `<button class="ki-btn ki-btn-sm" data-act="edit-kpi" data-id="${r.id}">Editar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="ki-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="ki-btn ki-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="ki-btn ki-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="ki-chart-box"><h3>${title}</h3><div class="ki-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="ki-tabs">${labels.map((l, i) => `<div class="ki-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },

  _alertPanel(live = false) {
    const alerts = live && this._liveAlerts.length ? this._liveAlerts : KpisData.getAlertasLive();
    const count = alerts.length;
    return `<div class="ki-alert-panel" id="ki-alert-panel">
      <div class="ki-alert-panel-head">
        <span class="ki-alert-live"><span class="ki-live-dot"></span> Alertas en tiempo real</span>
        <span class="ki-alert-count" id="ki-alert-count">${count}</span>
      </div>
      <div class="ki-alert-list" id="ki-alert-list">
        ${alerts.length ? alerts.map(x => `<div class="ki-alert-item ${x.severidad === 'alta' ? 'alta' : 'media'} ${x.semaforo ? 'sem-' + x.semaforo : ''}">
          ${x.semaforo ? this._semaforo(x.semaforo, x.severidad === 'alta') : ''}
          <div><strong>${x.tipo}</strong><span>${x.mensaje}</span>${x.modulo ? `<em>${x.modulo}</em>` : ''}</div>
        </div>`).join('') : '<div class="ki-alert-empty">Sin alertas activas — todos los KPIs en rango</div>'}
      </div></div>`;
  },

  _semaforoGrid() {
    const res = KpisData.getSemaforoResumen();
    const total = res.reduce((s, r) => s + r.cantidad, 0) || 1;
    return `<div class="ki-semaforo-grid">${res.map(r => `<div class="ki-semaforo-card sem-${r.estado}">
      <div class="ki-semaforo-big">${this._semaforo(r.estado)}</div>
      <div class="ki-semaforo-qty">${r.cantidad}</div>
      <div class="ki-semaforo-lbl">${r.label}</div>
      <div class="ki-semaforo-pct">${Math.round(r.cantidad / total * 100)}%</div>
    </div>`).join('')}</div>`;
  },

  _kpiCols() {
    return [
      { l: 'Código', f: 'codigo', drill: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Categoría', f: 'categoria', badge: true },
      { l: 'Valor', f: 'valor_actual', valor: true, num: true }, { l: 'Meta', f: 'meta', meta: true, num: true },
      { l: 'Tendencia', f: 'tendencia_pct', trend: true }, { l: 'Semáforo', f: 'semaforo', semaforo: true },
      { l: 'Módulo', f: 'modulo' }, { l: 'Responsable', f: 'responsable' }, { l: 'Estatus', f: 'estatus', badge: true }
    ];
  },

  _startAlertSim() {
    this._liveAlerts = KpisData.getAlertasLive();
    this._alertTimer = setInterval(() => {
      if (Math.random() < 0.35) {
        const k = KpisData.data.kpis_catalog[Math.floor(Math.random() * KpisData.data.kpis_catalog.length)];
        const drift = (Math.random() * 0.06 - 0.03) * k.meta;
        k.valor_actual = Math.round((k.valor_actual + drift) * 100) / 100;
        k.tendencia_pct = Math.round((Math.random() * 8 - 2) * 10) / 10;
        k.semaforo = KpisData._semaforo(k.valor_actual, k.meta, null, k.invertido);
        KpisData._recalcAll();
      }
      this._liveAlerts = KpisData.getAlertasLive();
      const list = document.getElementById('ki-alert-list');
      const cnt = document.getElementById('ki-alert-count');
      if (list) {
        list.innerHTML = this._liveAlerts.length ? this._liveAlerts.map(x => `<div class="ki-alert-item ${x.severidad === 'alta' ? 'alta' : 'media'} ${x.semaforo ? 'sem-' + x.semaforo : ''}">
          ${x.semaforo ? this._semaforo(x.semaforo, x.severidad === 'alta') : ''}
          <div><strong>${x.tipo}</strong><span>${x.mensaje}</span>${x.modulo ? `<em>${x.modulo}</em>` : ''}</div>
        </div>`).join('') : '<div class="ki-alert-empty">Sin alertas activas</div>';
      }
      if (cnt) cnt.textContent = this._liveAlerts.length;
    }, 4000);
  },

  _stopAlertSim() {
    if (this._alertTimer) { clearInterval(this._alertTimer); this._alertTimer = null; }
    this._liveAlerts = [];
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), definicion: () => this._pDefinicion(),
      financieros: () => this._pCategoria('financieros', 'KPIs Financieros', 'Liquidez · rentabilidad · endeudamiento — sync Finanzas'),
      comerciales: () => this._pCategoria('comerciales', 'KPIs Comerciales', 'Ventas · pipeline · NPS · OTIF — sync Ventas'),
      operativos: () => this._pCategoria('operativos', 'KPIs Operativos', 'OEE · producción · scrap · paros — sync Producción'),
      calidad: () => this._pCategoria('calidad', 'KPIs Calidad', 'FPY · NC · CAPA · auditorías — sync Calidad'),
      rrhh: () => this._pCategoria('rrhh', 'KPIs RRHH', 'Rotación · ausentismo · clima · capacitación'),
      riesgos: () => this._pCategoria('riesgos', 'KPIs Riesgos', 'ERM · KRI · incidentes — sync Riesgos'),
      estrategicos: () => this._pCategoria('estrategicos', 'KPIs Estratégicos', 'OKR · innovación · sostenibilidad · digitalización'),
      monitoreo: () => this._pMonitoreo(), analisis: () => this._pAnalisis(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.kpis-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'kpis' : 'kpis-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.ki-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.ki-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#ki-rol')?.addEventListener('change', e => { KpisData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + KpisData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('kpis-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración KPIs?')) { KpisData.reset(); this.render(this.route); } return; }
    if (act === 'sync-erp') {
      if (window.IntelligenceSync) IntelligenceSync.recalcFromErp();
      const r = KpisData.sincronizarErp();
      Notifications?.toast?.(r.error || `Sync ERP · score ${r.kpis?.score_global} · ${r.kpis?.modulos_sincronizados} módulos`);
      this._refresh(); return;
    }
    if (act === 'edit-kpi') return this._modalEditKpi(ds.id);
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalEditKpi(id) {
    const k = KpisData.data.kpis_catalog.find(x => x.id === id);
    if (!k) return;
    const ov = document.createElement('div'); ov.className = 'ki-modal-overlay';
    ov.innerHTML = `<div class="ki-modal"><div class="ki-modal-head"><h2>Editar KPI — ${k.codigo}</h2><button class="ki-btn ki-btn-sm" id="cx">✕</button></div>
      <div class="ki-modal-body">
        <p style="font-size:13px;margin:0 0 12px;color:var(--ki-muted)">${k.nombre} · ${k.modulo}</p>
        <div class="ki-form-group"><label>Valor actual</label><input type="number" id="ke-val" value="${k.valor_actual}" step="0.01"></div>
        <div class="ki-form-group"><label>Meta</label><input type="number" id="ke-meta" value="${k.meta}" step="0.01"></div>
        <div class="ki-form-group"><label>Responsable</label><input id="ke-resp" value="${k.responsable}"></div>
      </div><div class="ki-modal-foot"><button class="ki-btn" id="cc">Cancelar</button><button class="ki-btn ki-btn-primary" id="cs">Guardar → IntelligenceSync</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = KpisData.actualizarKpi(id, {
        valor_actual: parseFloat(ov.querySelector('#ke-val').value) || k.valor_actual,
        meta: parseFloat(ov.querySelector('#ke-meta').value) || k.meta,
        responsable: ov.querySelector('#ke-resp').value
      });
      Notifications?.toast?.(r.error || `KPI actualizado — semáforo ${r.semaforo}`);
      close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = KpisData.getTendenciaGlobal();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const sem = KpisData.getSemaforoResumen();
    const cat = KpisData.getTendenciaPorCategoria();
    const k = KpisData.getKpis();
    const topKpi = KpisData.data.kpis_catalog.slice(0, 8);
    const cfgs = {
      'ki-chart-score': { type: 'line', labels: months, datasets: [
        { label: 'Score Global', data: tend.map(c => c.score), color: '#0891b2' },
        { label: 'KPIs Verdes', data: tend.map(c => c.verdes), color: '#059669' }
      ]},
      'ki-chart-semaforo': { type: 'doughnut', labels: sem.map(s => s.label), data: sem.map(s => s.cantidad), colors: ['#059669', '#d97706', '#dc2626'] },
      'ki-chart-categoria': { type: 'bar', labels: cat.map(c => c.categoria), data: cat.map(c => c.promedio), label: 'Cumplimiento %', color: '#0891b2' },
      'ki-chart-kpi': { type: 'bar', labels: ['Total', 'Verde', 'Amarillo', 'Rojo', 'Score'], data: [k.total_kpis, k.en_verde, k.en_amarillo, k.en_rojo, k.score_global], color: '#0e7490' },
      'ki-chart-trend-top': { type: 'line', labels: months, datasets: topKpi.slice(0, 4).map((kpi, i) => ({
        label: kpi.codigo, data: KpisData.getTendenciaKpi(kpi.codigo).map(t => t.valor),
        color: ['#0891b2', '#06b6d4', '#0e7490', '#22d3ee'][i]
      }))},
      'ki-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Score Global', data: tend.map(c => c.score), color: '#0891b2' },
        { label: 'Alertas', data: tend.map(c => c.rojos + Math.round(Math.random() * 3)), color: '#dc2626' },
        { label: 'Sync Módulos', data: tend.map(() => k.modulos_sincronizados || 3), color: '#06b6d4' }
      ]}
    };
    document.querySelectorAll('.ki-chart-canvas canvas').forEach(cv => {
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

  /* ── 12 PANELES ── */
  _pDashboard() {
    const k = KpisData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard KPIs', 'Centro de Inteligencia · semáforos · tendencias · IntelligenceSync ERP',
      `<button class="ki-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="ki-btn ki-btn-primary" data-action="sync-erp">⟳ Sync ERP</button>`)}
      <div class="ki-dash-top">
        ${this._alertPanel()}
        ${this._semaforoGrid()}
      </div>
      ${this._kpis([
        { label: 'Total KPIs', value: k.total_kpis },
        { label: 'Score Global', value: k.score_global, cls: k.score_global >= 75 ? 'ok' : 'warn' },
        { label: 'En Verde', value: k.en_verde, cls: 'ok' },
        { label: 'En Amarillo', value: k.en_amarillo, cls: 'warn' },
        { label: 'En Rojo', value: k.en_rojo, cls: k.en_rojo ? 'alert' : 'ok' },
        { label: 'Cumplimiento Meta', value: KpisData._pct(k.cumplimiento_meta_pct), cls: 'ok' },
        { label: 'Módulos Sync', value: k.modulos_sincronizados + '/5' },
        { label: 'Alertas Activas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' },
        { label: 'Periodo', value: k.periodo_actual?.slice(5) + '/' + k.periodo_actual?.slice(0, 4) }
      ])}
      <div class="ki-chart-grid">
        ${this._chart('ki-chart-score', 'Tendencia Score Global — 12 meses')}
        ${this._chart('ki-chart-semaforo', 'Distribución Semáforos')}
        ${this._chart('ki-chart-categoria', 'Cumplimiento por Categoría')}
      </div>`;
  },

  _pDefinicion() {
    return `${this._roleBar()}${this._header('Definición de KPIs', 'Catálogo maestro · umbrales · fuentes ERP · responsables')}
      ${this._filters()}${this._table('Catálogo KPIs (' + KpisData.data.kpis_catalog.length + ')', this._kpiCols(), KpisData.data.kpis_catalog, 'kpis_catalog')}
      <div class="ki-card"><div class="ki-card-head">Umbrales Configurados</div>
        <div class="ki-table-wrap"><table class="ki-table"><thead><tr>
          <th>KPI</th><th>Verde</th><th>Amarillo</th><th>Rojo</th><th>Unidad</th>
        </tr></thead><tbody>
        ${KpisData.data.umbrales.slice(0, 15).map(u => `<tr>
          <td>${u.kpi_codigo}</td>
          <td class="num">${u.verde_min ?? u.verde_max ?? '—'}</td>
          <td class="num">${u.amarillo_min} – ${u.amarillo_max}</td>
          <td class="num">${u.rojo_min ?? u.rojo_max ?? '—'}</td>
          <td>${u.unidad}</td>
        </tr>`).join('')}
        </tbody></table></div></div>`;
  },

  _pCategoria(cat, title, desc) {
    const rows = KpisData.getKpisByCategoria(cat);
    const rojos = rows.filter(r => r.semaforo === 'rojo').length;
    const prom = rows.length ? rows.reduce((s, r) => s + r.valor_actual / (r.meta || 1), 0) / rows.length * 100 : 0;
    return `${this._roleBar()}${this._header(title, desc,
      `<button class="ki-btn ki-btn-primary" data-action="sync-erp">⟳ Sync</button>`)}
      ${this._alertPanel()}
      ${this._kpis([
        { label: 'KPIs', value: rows.length },
        { label: 'En Rojo', value: rojos, cls: rojos ? 'alert' : 'ok' },
        { label: 'Cumplimiento Prom.', value: KpisData._pct(prom), cls: prom >= 90 ? 'ok' : 'warn' },
        { label: 'Verdes', value: rows.filter(r => r.semaforo === 'verde').length, cls: 'ok' }
      ])}
      ${this._filters(`<div class="ki-filter"><label>Categoría fija</label><input disabled value="${cat}"></div>`)}
      ${this._table(title, this._kpiCols(), rows, 'kpis_catalog')}`;
  },

  _pMonitoreo() {
    const tabs = ['Todos', 'Alerta', 'Monitoreo', 'Normal'];
    const estMap = ['', 'alerta', 'monitoreo', 'normal'];
    const rows = estMap[this.tabIdx] ? KpisData.data.monitoreo.filter(m => m.estatus === estMap[this.tabIdx]) : KpisData.data.monitoreo;
    return `${this._roleBar()}${this._header('Monitoreo de KPIs', 'Revisiones periódicas · alertas tempranas · panel en tiempo real')}
      ${this._tabs(tabs)}${this._alertPanel(true)}
      ${this._filters()}${this._table('Monitoreo Activo', [
        { l: 'ID', f: 'id' }, { l: 'KPI', f: 'kpi_codigo' }, { l: 'Nombre', f: 'kpi_nombre' },
        { l: 'Valor', f: 'valor_actual', num: true }, { l: 'Semáforo', f: 'semaforo', semaforo: true },
        { l: 'Frecuencia', f: 'frecuencia', badge: true }, { l: 'Última Rev.', f: 'ultima_revision' },
        { l: 'Próxima Rev.', f: 'proxima_revision' }, { l: 'Responsable', f: 'responsable' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'monitoreo', false)}`;
  },

  _pAnalisis() {
    const corr = KpisData.getCorrelaciones();
    return `${this._roleBar()}${this._header('Análisis e Inteligencia', 'Correlaciones · regresión · predicción · anomalías')}
      <div class="ki-chart-grid">
        ${this._chart('ki-chart-trend-top', 'Tendencia Top KPIs — 12 meses')}
        ${this._chart('ki-chart-bi', 'BI — Score · Alertas · Sync')}
      </div>
      <div class="ki-card"><div class="ki-card-head">Correlaciones entre KPIs</div>
        <div class="ki-table-wrap"><table class="ki-table"><thead><tr>
          <th>ID</th><th>KPI A</th><th>KPI B</th><th>Coef.</th><th>Tipo</th><th>Signif.</th><th>Interpretación</th><th>Estatus</th>
        </tr></thead><tbody>
        ${corr.map(c => `<tr><td>${c.id}</td><td>${c.kpi_a}</td><td>${c.kpi_b}</td><td class="num">${c.coeficiente.toFixed(2)}</td>
          <td>${this._badge(c.tipo)}</td><td class="num">${KpisData._pct(c.significancia * 100)}</td>
          <td>${c.interpretacion}</td><td>${this._badge(c.estatus)}</td></tr>`).join('')}
        </tbody></table></div></div>
      ${this._table('Análisis Realizados', [
        { l: 'ID', f: 'id' }, { l: 'Título', f: 'titulo' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'KPIs', f: 'kpis_involucrados' }, { l: 'Hallazgo', f: 'hallazgo' },
        { l: 'Analista', f: 'analista' }, { l: 'Fecha', f: 'fecha' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], KpisData.data.analisis, 'analisis', false)}`;
  },

  _pConfig() {
    const c = KpisData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'IntelligenceSync · umbrales · integraciones ERP')}
      <div class="ki-card"><div class="ki-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'modulos_erp'].includes(k)).map(([k, v]) =>
          `<div class="ki-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--ki-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--ki-primary)">Módulos ERP</h4>
        <p style="font-size:13px">${(c.modulos_erp || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--ki-primary)">Integraciones IntelligenceSync</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="ki-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k.replace(/_/g, ' ')}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="ki-btn" data-action="sync-erp" style="margin-right:8px">⟳ Sincronizar ERP ahora</button>
      <button class="ki-btn" data-action="reset">Restaurar datos demo</button>`;
  }
};

window.KpisModule = KpisModule;