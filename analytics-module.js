/**
 * ANALYTICS MODULE V22 — ERP Eben Ezer Aviation
 * Plataforma Analytics & IA · 28 menús · Monte Carlo · XAI · IntelligenceSync
 */
const AnalyticsModule = {
  route: 'analytics', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', dominio: 'Todos', tipo: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  selectedModelId: null, whatIf: { demanda: 100, precio_idx: 100, costo_idx: 100, inversion_mkt: 100 },
  _chartInst: {},

  _subId(r) { return r === 'analytics' ? 'dashboard' : r.replace('analytics-', ''); },
  isAnalyticsRoute(r) { return r === 'analytics' || (r && r.startsWith('analytics-')); },

  render(route) {
    AnalyticsData.init();
    this.route = route || 'analytics';
    this.subRoute = this._subId(route);
    if (!this.selectedModelId && AnalyticsData.data?.modelos?.length) {
      this.selectedModelId = AnalyticsData.data.modelos[0].id;
    }
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="analytics-module">
      <aside class="analytics-sidebar">${this._nav()}</aside>
      <div class="analytics-main" id="analytics-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    AnalyticsData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="analytics-sidebar-header"><h2>📊 Analytics & IA</h2><p>${AnalyticsData.data?.meta?.empresa || 'Eben Ezer Aviation'} · V22</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="analytics-nav-group"><div class="analytics-nav-title">${gr}</div>
        ${items.map(s => `<a href="#analytics${s.id === 'dashboard' ? '' : '-' + s.id}" class="analytics-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = AnalyticsData.CURRENT_USER;
    return `<div class="an-role-bar"><span>Rol:</span><select id="an-rol">${Object.entries(AnalyticsData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--an-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="an-header"><div><h1>${t}</h1><p>${d}</p></div><div class="an-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="an-kpi-grid">${c.map(k => `<div class="an-kpi ${k.cls || ''}"><div class="an-kpi-label">${k.label}</div><div class="an-kpi-value">${k.value}</div>${k.sub ? `<div class="an-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      activo: 'green', produccion: 'green', completado: 'green', aprobado: 'green', vigente: 'green',
      en_curso: 'blue', staging: 'blue', simulado: 'blue', entrenamiento: 'yellow', pendiente: 'yellow',
      archivado: 'gray', cancelado: 'gray', alta: 'red', critico: 'red', fallido: 'red'
    };
    return `<span class="an-badge an-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },

  _prog(pct) { const cls = pct >= 90 ? 'ok' : pct >= 70 ? 'warn' : 'alert'; return `<div class="an-progress"><div class="an-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = AnalyticsData.data.meta.months;
    const doms = ['Todos', ...AnalyticsData.DOMINIOS];
    return `<div class="an-filters">
      <div class="an-filter"><label>Buscar</label><input class="an-fi" data-f="search" value="${f.search}"></div>
      <div class="an-filter"><label>Periodo</label><select class="an-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="an-filter"><label>Dominio</label><select class="an-fi" data-f="dominio">${doms.map(d => `<option ${f.dominio === d ? 'selected' : ''}>${d}</option>`).join('')}</select></div>
      <div class="an-filter"><label>Estatus</label><select class="an-fi" data-f="estatus">${['Todos','activo','produccion','staging','en_curso','completado','simulado','entrenamiento','archivado'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = AnalyticsData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = AnalyticsData.paginate(filtered, this.page, this.pageSize);
    return `<div class="an-card"><div class="an-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--an-muted)">${total} registros</span></div>
      <div class="an-table-wrap"><table class="an-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr>${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = AnalyticsData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = AnalyticsData._pct(v);
        if (c.acc) v = (v * 100).toFixed(1) + '%';
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.drill) v = `<a href="#" data-act="select-model" data-id="${r.id}" style="color:var(--an-primary);font-weight:600">${r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'modelos' && r.estatus !== 'produccion' ? `<button class="an-btn an-btn-sm an-btn-primary" data-act="deploy-model" data-id="${r.id}">Desplegar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="an-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="an-btn an-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="an-btn an-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="an-chart-box"><h3>${title}</h3><div class="an-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="an-tabs">${labels.map((l, i) => `<div class="an-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = AnalyticsData.data.alertas || [];
    return a.length ? a.slice(0, 5).map(x => `<div class="an-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _heatmap(title = 'Correlation Heatmap — Métricas de Negocio') {
    const hm = AnalyticsData.getHeatmapData();
    let cells = '';
    hm.cells.forEach((row, ri) => {
      cells += `<div class="an-heatmap-y-head">${hm.metrics[ri]}</div>`;
      row.forEach(cell => {
        const cls = AnalyticsData._corrClass(cell.value);
        cells += `<div class="an-heatmap-cell ${cls}" title="${cell.row} × ${cell.col} = ${cell.value.toFixed(2)}">
          <span class="an-heatmap-score">${cell.value.toFixed(2)}</span>
        </div>`;
      });
    });
    return `<div class="an-heatmap-wrap"><h3>${title}</h3>
      <div class="an-heatmap">
        <div class="an-heatmap-y-title">Métrica</div>
        <div class="an-heatmap-inner">
          <div class="an-heatmap-grid">
            <div class="an-heatmap-corner"></div>
            ${hm.metrics.map(m => `<div class="an-heatmap-x-head">${m}</div>`).join('')}
            ${cells}
          </div>
          <div class="an-heatmap-x-title">Correlación →</div>
          <div class="an-heatmap-legend">
            <span><i class="an-corr-min"></i> Débil (&lt;0.3)</span>
            <span><i class="an-corr-bajo"></i> Moderada</span>
            <span><i class="an-corr-medio"></i> Fuerte</span>
            <span><i class="an-corr-alto"></i> Muy fuerte (≥0.8)</span>
          </div>
        </div>
      </div></div>`;
  },

  _modelCards() {
    const models = AnalyticsData.getModelCards().slice(0, 8);
    return `<div class="an-model-grid">${models.map(m => `<div class="an-model-card ${m.estatus === 'produccion' ? 'prod' : ''}">
      <div class="an-model-card-head"><span class="an-model-type">${m.tipo}</span>${this._badge(m.estatus)}</div>
      <h4>${m.nombre}</h4>
      <div class="an-model-meta">${m.algoritmo} · ${m.dominio} · ${m.version}</div>
      <div class="an-model-accuracy"><span>Accuracy</span><strong>${(m.accuracy * 100).toFixed(1)}%</strong></div>
      <div class="an-model-features"><i data-lucide="list"></i> ${m.feature_count} features · F1 ${(m.f1_score * 100).toFixed(1)}%</div>
      <div class="an-model-foot">
        <span>Drift ${(m.drift_score * 100).toFixed(1)}%</span>
        <button class="an-btn an-btn-sm" data-act="select-model" data-id="${m.id}">XAI</button>
      </div></div>`).join('')}</div>`;
  },

  _xaiPanel() {
    const xai = AnalyticsData.getXaiByModel(this.selectedModelId);
    if (!xai) return '';
    const maxImp = Math.max(...xai.features.map(f => f.importancia));
    return `<div class="an-xai-panel">
      <div class="an-xai-head"><h3>Explainability (XAI) — ${xai.modelo}</h3><span class="an-xai-method">${xai.metodo}</span></div>
      <p class="an-xai-desc">${xai.explicacion}</p>
      <div class="an-xai-features">${xai.features.map(f => `<div class="an-xai-feat">
        <span class="an-xai-feat-name">${f.nombre}</span>
        <div class="an-xai-bar-wrap"><div class="an-xai-bar ${f.direccion}" style="width:${(f.importancia / maxImp * 100).toFixed(0)}%"></div></div>
        <span class="an-xai-feat-val">${(f.importancia * 100).toFixed(1)}%</span>
      </div>`).join('')}</div>
      <div class="an-xai-conf">Confianza explicación: ${(xai.confianza * 100).toFixed(0)}%</div>
    </div>`;
  },

  _scenarioSimulator() {
    const w = this.whatIf;
    const last = AnalyticsData.data.whatif[0];
    return `<div class="an-scenario-sim">
      <h3>Simulador What-If</h3>
      <div class="an-sim-grid">
        <div class="an-sim-slider"><label>Demanda (%)</label><input type="range" id="an-wi-dem" min="70" max="130" value="${w.demanda}"><span id="an-wi-dem-v">${w.demanda}%</span></div>
        <div class="an-sim-slider"><label>Índice Precio (%)</label><input type="range" id="an-wi-pre" min="85" max="115" value="${w.precio_idx}"><span id="an-wi-pre-v">${w.precio_idx}%</span></div>
        <div class="an-sim-slider"><label>Índice Costo (%)</label><input type="range" id="an-wi-cos" min="85" max="120" value="${w.costo_idx}"><span id="an-wi-cos-v">${w.costo_idx}%</span></div>
        <div class="an-sim-slider"><label>Inversión MKT (%)</label><input type="range" id="an-wi-mkt" min="50" max="150" value="${w.inversion_mkt}"><span id="an-wi-mkt-v">${w.inversion_mkt}%</span></div>
      </div>
      <button class="an-btn an-btn-primary" data-act="run-whatif">Ejecutar What-If → IntelligenceSync</button>
      ${last ? `<div class="an-sim-result"><strong>Último resultado:</strong> ${AnalyticsData._fmt(last.resultado_mxn)} · Margen ${last.margen_pct}%</div>` : ''}
    </div>`;
  },

  _monteCarloPanel() {
    const esc = AnalyticsData.data.escenarios.slice(0, 4);
    return `<div class="an-mc-panel">
      <h3>Escenarios Monte Carlo</h3>
      <div class="an-mc-grid">${esc.map(e => `<div class="an-mc-card">
        <strong>${e.nombre}</strong>
        <div class="an-mc-stats">
          <span>P10 ${AnalyticsData._fmt(e.p10)}</span>
          <span class="highlight">P50 ${AnalyticsData._fmt(e.p50)}</span>
          <span>P90 ${AnalyticsData._fmt(e.p90)}</span>
        </div>
        <div class="an-mc-meta">${e.iteraciones} iter · σ ${AnalyticsData._fmt(e.desviacion)}</div>
      </div>`).join('')}</div>
      <button class="an-btn an-btn-primary" data-act="run-monte-carlo">+ Nuevo Monte Carlo</button>
    </div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), motor: () => this._pMotor(),
      descriptivo: () => this._pTipoAnalisis('descriptivo', 'Análisis Descriptivo', 'Estadística · distribuciones · tendencias históricas'),
      diagnostico: () => this._pTipoAnalisis('diagnostico', 'Análisis Diagnóstico', 'Causa raíz · correlaciones · drivers de variación'),
      predictivo: () => this._pPredictivo(), prescriptivo: () => this._pPrescriptivo(),
      ml: () => this._pMl(), 'deep-learning': () => this._pDeepLearning(), workbench: () => this._pWorkbench(),
      simulacion: () => this._pSimulacion(), optimizacion: () => this._pOptimizacion(),
      clientes: () => this._pDominio('clientes', 'Analytics Clientes'), financiero: () => this._pDominio('financiero', 'Analytics Financiero'),
      operativo: () => this._pDominio('operativo', 'Analytics Operativo'), produccion: () => this._pDominio('produccion', 'Analytics Producción'),
      riesgos: () => this._pDominio('riesgos', 'Analytics Riesgos'), marketing: () => this._pDominio('marketing', 'Analytics Marketing'),
      rrhh: () => this._pDominio('rrhh', 'Analytics RRHH'), mining: () => this._pDominio('mining', 'Data Mining'),
      visual: () => this._pVisual(), 'ia-aplicada': () => this._pIaAplicada(),
      gobernanza: () => this._pGobernanza(), reportes: () => this._pReportes(), integracion: () => this._pIntegracion(),
      mlops: () => this._pMlops(), experimentos: () => this._pExperimentos(), notebooks: () => this._pNotebooks(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.analytics-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'analytics' : 'analytics-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.an-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.an-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#an-rol')?.addEventListener('change', e => { AnalyticsData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + AnalyticsData.ROLES[e.target.value].label); this._refresh(); });
    ['an-wi-dem', 'an-wi-pre', 'an-wi-cos', 'an-wi-mkt'].forEach(id => {
      const el = area.querySelector('#' + id);
      if (!el) return;
      el.oninput = () => {
        const key = { 'an-wi-dem': 'demanda', 'an-wi-pre': 'precio_idx', 'an-wi-cos': 'costo_idx', 'an-wi-mkt': 'inversion_mkt' }[id];
        this.whatIf[key] = +el.value;
        const lbl = area.querySelector('#' + id + '-v');
        if (lbl) lbl.textContent = el.value + '%';
      };
    });
  },

  _refresh() {
    const main = document.getElementById('analytics-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos demo Analytics?')) { AnalyticsData.reset(); this.render(this.route); } return; }
    if (act === 'select-model') { this.selectedModelId = ds.id; this._refresh(); return; }
    if (act === 'deploy-model') { const r = AnalyticsData.desplegarModelo(ds.id); Notifications?.toast?.(r.error || `Modelo ${ds.id} desplegado`); this._refresh(); return; }
    if (act === 'run-whatif') {
      const r = AnalyticsData.runWhatIf({ ...this.whatIf, nombre: 'What-if interactivo' });
      Notifications?.toast?.(r.error || `What-if: ${AnalyticsData._fmt(r.resultado_mxn)}`);
      this._refresh(); return;
    }
    if (act === 'run-monte-carlo') return this._modalMonteCarlo();
    if (act === 'new-experiment') return this._modalExperimento();
  },

  _modalMonteCarlo() {
    const ov = document.createElement('div'); ov.className = 'an-modal-overlay';
    ov.innerHTML = `<div class="an-modal"><div class="an-modal-head"><h2>Simulación Monte Carlo</h2><button class="an-btn an-btn-sm" id="cx">✕</button></div>
      <div class="an-modal-body">
        <div class="an-form-group"><label>Nombre escenario</label><input id="mc-nom" placeholder="Ej. Shock demanda Q4"></div>
        <div class="an-form-group"><label>Variable</label><select id="mc-var"><option>ingresos</option><option>demanda</option><option>costo</option><option>margen</option></select></div>
        <div class="an-form-group"><label>Delta % (-1 a 1)</label><input type="number" id="mc-del" step="0.01" value="0.12"></div>
        <div class="an-form-group"><label>Probabilidad (0-1)</label><input type="number" id="mc-prob" step="0.01" min="0.01" max="1" value="0.25"></div>
      </div><div class="an-modal-foot"><button class="an-btn" id="cc">Cancelar</button><button class="an-btn an-btn-primary" id="cs">Simular → IntelligenceSync</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = AnalyticsData.runMonteCarlo({
        nombre: ov.querySelector('#mc-nom').value,
        variable: ov.querySelector('#mc-var').value,
        delta_pct: parseFloat(ov.querySelector('#mc-del').value) || 0.1,
        probabilidad: parseFloat(ov.querySelector('#mc-prob').value) || 0.25
      });
      Notifications?.toast?.(r.error || `Monte Carlo P50: ${AnalyticsData._fmt(r.p50)}`);
      close(); this._refresh();
    };
  },

  _modalExperimento() {
    const ov = document.createElement('div'); ov.className = 'an-modal-overlay';
    ov.innerHTML = `<div class="an-modal"><div class="an-modal-head"><h2>Nuevo Experimento</h2><button class="an-btn an-btn-sm" id="cx">✕</button></div>
      <div class="an-modal-body">
        <div class="an-form-group"><label>Nombre *</label><input id="ex-nom" placeholder="Experimento tuning"></div>
        <div class="an-form-group"><label>Modelo</label><select id="ex-mod">${AnalyticsData.data.modelos.map(m => `<option value="${m.id}">${m.nombre}</option>`).join('')}</select></div>
        <div class="an-form-group"><label>Hipótesis</label><textarea id="ex-hip" rows="2"></textarea></div>
      </div><div class="an-modal-foot"><button class="an-btn" id="cc">Cancelar</button><button class="an-btn an-btn-primary" id="cs">Crear → IntelligenceSync</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = AnalyticsData.crearExperimento({
        nombre: ov.querySelector('#ex-nom').value,
        modelo_id: ov.querySelector('#ex-mod').value,
        hipotesis: ov.querySelector('#ex-hip').value
      });
      Notifications?.toast?.(r.error || `Experimento ${r.id} creado`);
      close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const trend = AnalyticsData.getForecastTrend();
    const months = trend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const domMap = {};
    AnalyticsData.data.dominio_kpis.forEach(k => { domMap[k.dominio] = (domMap[k.dominio] || 0) + 1; });
    const cfgs = {
      'an-chart-forecast': { type: 'line', labels: months, datasets: [
        { label: 'Real', data: trend.map(c => c.real), color: '#e11d48' },
        { label: 'Forecast', data: trend.map(c => c.forecast), color: '#fb7185' },
        { label: 'Margen %', data: trend.map(c => c.margen), color: '#9f1239' }
      ]},
      'an-chart-dominios': { type: 'doughnut', labels: Object.keys(domMap), data: Object.values(domMap), colors: ['#e11d48', '#f43f5e', '#fb7185', '#fda4af', '#fecdd3', '#881337', '#9f1239', '#be123c'] },
      'an-chart-models': { type: 'bar', labels: AnalyticsData.data.modelos.slice(0, 6).map(m => m.nombre.slice(0, 12)), data: AnalyticsData.data.modelos.slice(0, 6).map(m => m.accuracy * 100), label: 'Accuracy %', color: '#e11d48' },
      'an-chart-mc': { type: 'bar', labels: AnalyticsData.data.escenarios.slice(0, 5).map(e => e.nombre.slice(0, 14)), datasets: [
        { label: 'P10', data: AnalyticsData.data.escenarios.slice(0, 5).map(e => e.p10), color: '#fda4af' },
        { label: 'P50', data: AnalyticsData.data.escenarios.slice(0, 5).map(e => e.p50), color: '#e11d48' },
        { label: 'P90', data: AnalyticsData.data.escenarios.slice(0, 5).map(e => e.p90), color: '#9f1239' }
      ]}
    };
    document.querySelectorAll('.an-chart-canvas canvas').forEach(cv => {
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

  _pDashboard() {
    const k = AnalyticsData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard Analytics', 'ML · Forecasts · Monte Carlo · XAI — sync IntelligenceSync',
      `<button class="an-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="an-btn an-btn-primary" data-action="new-experiment">+ Experimento</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Modelos Producción', value: k.modelos_produccion, cls: 'ok' },
        { label: 'Accuracy Prom.', value: k.accuracy_promedio + '%', cls: k.accuracy_promedio >= 85 ? 'ok' : 'warn' },
        { label: 'MAPE Forecast', value: k.mape_forecast + '%', cls: k.mape_forecast < 10 ? 'ok' : 'warn' },
        { label: 'Experimentos Activos', value: k.experimentos_activos },
        { label: 'Escenarios MC', value: k.escenarios_monte_carlo },
        { label: 'Calidad Datos', value: k.calidad_datos + '%', cls: 'ok' },
        { label: 'Pipelines', value: k.pipelines },
        { label: 'Notebooks', value: k.notebooks_activos },
        { label: 'Alertas', value: k.alertas, cls: k.alertas ? 'warn' : 'ok' }
      ])}
      ${this._modelCards()}
      ${this._heatmap('CORRELATION HEATMAP — Métricas Clave')}
      <div class="an-chart-grid">
        ${this._chart('an-chart-forecast', 'Forecast 12 Meses')}
        ${this._chart('an-chart-models', 'Accuracy Modelos')}
        ${this._chart('an-chart-dominios', 'KPIs por Dominio')}
      </div>
      ${this._xaiPanel()}`;
  },

  _pMotor() {
    const m = AnalyticsData.data.motor;
    return `${this._roleBar()}${this._header('Motor Analítico', 'Pipelines · datasets · queries · latencia · IntelligenceSync')}
      ${this._kpis([
        { label: 'Pipelines Activos', value: m.pipelines_activos }, { label: 'Datasets', value: m.datasets },
        { label: 'Modelos Prod.', value: m.modelos_produccion, cls: 'ok' }, { label: 'Queries/día', value: m.queries_dia },
        { label: 'Latencia Prom.', value: m.latencia_prom_ms + ' ms' }, { label: 'Calidad Datos', value: m.calidad_datos_pct + '%', cls: 'ok' }
      ])}
      <div class="an-card"><div class="an-card-body">
        <p style="font-size:13px;margin:0">Motor orquesta ETL, feature store, entrenamiento y despliegue. Última sync: ${AnalyticsData.data.meta.ultima_sync?.slice(0, 19)}</p>
      </div></div>`;
  },

  _pTipoAnalisis(tipo, title, desc) {
    return `${this._roleBar()}${this._header(title, desc)}
      ${this._filters()}${this._heatmap(`Heatmap ${tipo}`)}
      ${this._chart('an-chart-forecast', 'Serie Temporal 12M')}`;
  },

  _pPredictivo() {
    return `${this._roleBar()}${this._header('Análisis Predictivo', 'Modelos ML · forecasts · intervalos de confianza')}
      ${this._modelCards()}${this._filters()}
      ${this._table('Forecasts', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Real', f: 'ventas_real', money: true, num: true },
        { l: 'Forecast', f: 'ventas_forecast', money: true, num: true }, { l: 'Margen', f: 'margen_pct', num: true },
        { l: 'Confianza', f: 'confianza', num: true }, { l: 'Escenario', f: 'escenario', badge: true }
      ], AnalyticsData.data.forecasts, 'forecasts', false)}
      <div class="an-chart-grid">${this._chart('an-chart-forecast', 'Forecast vs Real')}</div>`;
  },

  _pPrescriptivo() {
    return `${this._roleBar()}${this._header('Análisis Prescriptivo', 'Recomendaciones · optimización · what-if')}
      ${this._scenarioSimulator()}${this._xaiPanel()}
      ${this._table('Escenarios What-If', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Demanda', f: 'demanda', num: true },
        { l: 'Precio', f: 'precio_idx', num: true }, { l: 'Costo', f: 'costo_idx', num: true },
        { l: 'Resultado', f: 'resultado_mxn', money: true, num: true }, { l: 'Margen', f: 'margen_pct', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AnalyticsData.data.whatif, 'whatif', false)}`;
  },

  _pMl() {
    return `${this._roleBar()}${this._header('Machine Learning', 'Model cards · accuracy · features · drift · MLOps')}
      ${this._modelCards()}${this._xaiPanel()}${this._filters()}
      ${this._table('Registro de Modelos', [
        { l: 'Código', f: 'codigo', drill: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Algoritmo', f: 'algoritmo', badge: true },
        { l: 'Dominio', f: 'dominio', badge: true }, { l: 'Accuracy', f: 'accuracy', acc: true, num: true },
        { l: 'Features', f: 'feature_count', num: true }, { l: 'Versión', f: 'version' }, { l: 'Drift', f: 'drift_score', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AnalyticsData.data.modelos, 'modelos')}`;
  },

  _pDeepLearning() {
    const dl = AnalyticsData.data.modelos.filter(m => m.tipo === 'deep_learning');
    return `${this._roleBar()}${this._header('Deep Learning', 'LSTM · Transformers · redes neuronales · GPU simulada')}
      ${this._modelCards()}${this._table('Modelos Deep Learning', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Algoritmo', f: 'algoritmo' },
        { l: 'Accuracy', f: 'accuracy', acc: true, num: true }, { l: 'Features', f: 'feature_count', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], dl.length ? dl : AnalyticsData.data.modelos.slice(0, 3), 'modelos', false)}`;
  },

  _pWorkbench() {
    return `${this._roleBar()}${this._header('Workbench Data Science', 'Entorno DS · SQL · Python · experimentación')}
      ${this._kpis([{ label: 'Notebooks', value: AnalyticsData.data.notebooks.length }, { label: 'Experimentos', value: AnalyticsData.data.experimentos.length }])}
      ${this._scenarioSimulator()}${this._xaiPanel()}`;
  },

  _pSimulacion() {
    return `${this._roleBar()}${this._header('Simulación Monte Carlo', 'Distribuciones · percentiles P10/P50/P90 · 10K iteraciones',
      `<button class="an-btn an-btn-primary" data-action="run-monte-carlo">+ Monte Carlo</button>`)}
      ${this._monteCarloPanel()}${this._filters()}
      ${this._table('Escenarios Monte Carlo', [
        { l: 'ID', f: 'id' }, { l: 'Escenario', f: 'nombre' }, { l: 'Variable', f: 'variable', badge: true },
        { l: 'Prob.', f: 'probabilidad', num: true }, { l: 'P10', f: 'p10', money: true, num: true },
        { l: 'P50', f: 'p50', money: true, num: true }, { l: 'P90', f: 'p90', money: true, num: true },
        { l: 'Iter.', f: 'iteraciones', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AnalyticsData.data.escenarios, 'escenarios', false)}
      <div class="an-chart-grid">${this._chart('an-chart-mc', 'Distribución Monte Carlo')}</div>`;
  },

  _pOptimizacion() {
    return `${this._roleBar()}${this._header('Optimización', 'Solver · restricciones · objetivos multi-criterio')}
      ${this._scenarioSimulator()}${this._table('Resultados What-If', [
        { l: 'Nombre', f: 'nombre' }, { l: 'Resultado', f: 'resultado_mxn', money: true, num: true },
        { l: 'Margen %', f: 'margen_pct', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AnalyticsData.data.whatif, 'whatif', false)}`;
  },

  _pDominio(dom, title) {
    const rows = AnalyticsData.getDominioKpis(dom);
    const mdl = AnalyticsData.data.modelos.find(m => m.dominio === dom);
    return `${this._roleBar()}${this._header(title, `KPIs · modelos · insights — dominio ${dom}`)}
      ${this._kpis([
        { label: 'KPIs', value: rows.length },
        { label: 'Modelo', value: mdl?.nombre?.slice(0, 18) || '—' },
        { label: 'Accuracy', value: mdl ? (mdl.accuracy * 100).toFixed(1) + '%' : '—', cls: 'ok' }
      ])}
      ${this._filters()}
      ${this._table(`Métricas — ${dom}`, [
        { l: 'Periodo', f: 'periodo' }, { l: 'Métrica', f: 'metrica', badge: true },
        { l: 'Valor', f: 'valor', num: true }, { l: 'Meta', f: 'meta', num: true },
        { l: 'Unidad', f: 'unidad' }, { l: 'Tendencia', f: 'tendencia', badge: true }
      ], rows, 'dominio_kpis', false)}`;
  },

  _pVisual() {
    return `${this._roleBar()}${this._header('Visual Analytics', 'Dashboards · drill-down · storytelling con datos')}
      ${this._heatmap('Heatmap Interactivo')}
      <div class="an-chart-grid">
        ${this._chart('an-chart-forecast', 'Tendencias')}
        ${this._chart('an-chart-dominios', 'Distribución Dominios')}
        ${this._chart('an-chart-mc', 'Escenarios')}
      </div>`;
  },

  _pIaAplicada() {
    const insights = AnalyticsData.data.xai;
    return `${this._roleBar()}${this._header('IA Aplicada', 'Casos de uso · NLP · visión · automatización decisiones')}
      ${insights.slice(0, 3).map(i => `<div class="an-ia-card"><strong>${i.metodo}</strong> — ${i.modelo}<br>${i.explicacion}
        <div class="an-ia-conf">Confianza: ${(i.confianza * 100).toFixed(0)}%</div></div>`).join('')}
      ${this._xaiPanel()}${this._modelCards()}`;
  },

  _pGobernanza() {
    const g = AnalyticsData.data.gobernanza;
    return `${this._roleBar()}${this._header('Gobernanza de Datos', 'Catálogo · linaje · PII · políticas · data owners')}
      ${this._kpis([
        { label: 'Políticas', value: g.politicas }, { label: 'Datasets', value: g.datasets_catalogados },
        { label: 'Campos PII', value: g.pii_campos }, { label: 'Linaje', value: g.linaje_completo_pct + '%', cls: 'ok' }
      ])}
      <div class="an-card"><div class="an-card-body">
        ${Object.entries(g.clasificacion).map(([k, v]) => `<div class="an-fin-line"><span>${k}</span><span>${v}</span></div>`).join('')}
      </div></div>`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'Ejecutivo · modelos · forecasts · experimentos · Monte Carlo')}
      <div class="an-card"><div class="an-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Dashboard Ejecutivo', 'Modelos ML', 'Forecasts 12M', 'Monte Carlo', 'Experimentos', 'XAI Explainability', 'Por Dominio', 'Gobernanza Datos'].map(r =>
          `<button class="an-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="an-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pIntegracion() {
    const i = AnalyticsData.data.integraciones;
    return `${this._roleBar()}${this._header('Integración', 'IntelligenceSync · ERP modules · APIs · data lake')}
      <div class="an-card"><div class="an-card-body">
        ${Object.entries(i).map(([k, v]) => `<div class="an-fin-line"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>`;
  },

  _pMlops() {
    return `${this._roleBar()}${this._header('MLOps', 'CI/CD modelos · monitoreo drift · versionado · rollback')}
      ${this._modelCards()}${this._alerts()}
      ${this._table('Pipeline Modelos', [
        { l: 'Modelo', f: 'nombre' }, { l: 'Versión', f: 'version' }, { l: 'Drift', f: 'drift_score', num: true },
        { l: 'Latencia', f: 'latencia_ms', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AnalyticsData.data.modelos, 'modelos')}`;
  },

  _pExperimentos() {
    return `${this._roleBar()}${this._header('Experiment Tracking', 'MLflow-style · métricas · hiperparámetros · comparación',
      `<button class="an-btn an-btn-primary" data-action="new-experiment">+ Experimento</button>`)}
      ${this._tabs(['Todos', 'En Curso', 'Completados'])}
      ${this._filters()}${this._table('Experimentos', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Modelo', f: 'modelo' },
        { l: 'Métrica Base', f: 'metrica_base', num: true }, { l: 'Resultado', f: 'metrica_resultado', num: true },
        { l: 'Iter.', f: 'iteraciones', num: true }, { l: 'Duración min', f: 'duracion_min', num: true },
        { l: 'Responsable', f: 'responsable' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], this.tabIdx === 1 ? AnalyticsData.data.experimentos.filter(e => e.estatus === 'en_curso') : this.tabIdx === 2 ? AnalyticsData.data.experimentos.filter(e => e.estatus === 'completado') : AnalyticsData.data.experimentos, 'experimentos', false)}`;
  },

  _pNotebooks() {
    return `${this._roleBar()}${this._header('Notebooks', 'Jupyter · análisis ad-hoc · prototipos · colaboración')}
      ${this._table('Notebooks', [
        { l: 'ID', f: 'id' }, { l: 'Título', f: 'titulo' }, { l: 'Kernel', f: 'kernel', badge: true },
        { l: 'Dominio', f: 'dominio', badge: true }, { l: 'Celdas', f: 'celdas', num: true },
        { l: 'Última ejecución', f: 'ultima_ejecucion' }, { l: 'Responsable', f: 'responsable' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AnalyticsData.data.notebooks, 'notebooks', false)}`;
  },

  _pConfig() {
    const c = AnalyticsData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Forecast · Monte Carlo · drift · IntelligenceSync')}
      <div class="an-card"><div class="an-card-body">
        ${Object.entries(c).map(([k, v]) => `<div class="an-fin-line"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
      </div></div>
      <button class="an-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

function isAnalyticsRoute(r) { return AnalyticsModule.isAnalyticsRoute(r); }

window.AnalyticsModule = AnalyticsModule;
window.isAnalyticsRoute = isAnalyticsRoute;