/**
 * PRODUCCION MODULE V21 — ERP Eben Ezer Aviation
 * Manufactura Alimentaria · 25 menús · Shop Floor Live · IndustrialSync
 */
const ProduccionModule = {
  route: 'produccion', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', linea: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha_inicio', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {}, _pisoTimer: null, _shopFloor: [],

  _subId(r) { return r === 'produccion' ? 'dashboard' : r.replace('produccion-', ''); },
  isProduccionRoute(r) { return r === 'produccion' || (r && r.startsWith('produccion-')); },

  render(route) {
    this._stopPisoSim();
    ProduccionData.init();
    this.route = route || 'produccion';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="produccion-module">
      <aside class="produccion-sidebar">${this._nav()}</aside>
      <div class="produccion-main" id="produccion-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (this.subRoute === 'piso') this._startPisoSim();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    ProduccionData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="produccion-sidebar-header"><h2>⚙️ Producción</h2><p>${ProduccionData.data?.meta?.empresa || 'El Sabor Norteño'} · V21</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="produccion-nav-group"><div class="produccion-nav-title">${gr}</div>
        ${items.map(s => `<a href="#produccion${s.id === 'dashboard' ? '' : '-' + s.id}" class="produccion-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = ProduccionData.CURRENT_USER;
    return `<div class="pr-role-bar"><span>Rol:</span><select id="pr-rol">${Object.entries(ProduccionData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--pr-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="pr-header"><div><h1>${t}</h1><p>${d}</p></div><div class="pr-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="pr-kpi-grid">${c.map(k => `<div class="pr-kpi ${k.cls || ''}"><div class="pr-kpi-label">${k.label}</div><div class="pr-kpi-value">${k.value}</div>${k.sub ? `<div class="pr-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },

  _badge(s) {
    const m = {
      activo: 'green', activa: 'green', conforme: 'green', aprobado: 'green', cerrada: 'green', cerrado: 'green',
      liberada: 'green', liberado: 'green', completado: 'green', calculado: 'blue', confirmado: 'green', cubierto: 'green',
      en_proceso: 'blue', programada: 'blue', programado: 'blue', revision: 'yellow', pendiente: 'yellow',
      abierto: 'red', faltante: 'red', mantenimiento: 'orange', en_seguimiento: 'yellow', registrado: 'gray',
      alta: 'red', media: 'yellow', baja: 'gray', consumido: 'green', en_proceso: 'blue'
    };
    return `<span class="pr-badge pr-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },

  _prog(pct) { const cls = pct >= 100 ? 'ok' : pct >= 85 ? 'warn' : 'alert'; return `<div class="pr-progress"><div class="pr-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = ProduccionData.data.meta.months;
    const lineas = ['Todos', ...ProduccionData.LINEAS];
    return `<div class="pr-filters">
      <div class="pr-filter"><label>Buscar</label><input class="pr-fi" data-f="search" value="${f.search}"></div>
      <div class="pr-filter"><label>Periodo</label><select class="pr-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="pr-filter"><label>Línea</label><select class="pr-fi" data-f="linea">${lineas.map(s => `<option ${f.linea === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
      <div class="pr-filter"><label>Estatus</label><select class="pr-fi" data-f="estatus">${['Todos','activo','activa','programada','en_proceso','liberada','cerrada','pendiente','aprobado','abierto','cerrado','faltante','mantenimiento','conforme','calculado','confirmado'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = ProduccionData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = ProduccionData.paginate(filtered, this.page, this.pageSize);
    return `<div class="pr-card"><div class="pr-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--pr-muted)">${total} registros</span></div>
      <div class="pr-table-wrap"><table class="pr-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.estatus === 'abierto' || r.cuello_botella || r.faltante > 0 ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = ProduccionData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = ProduccionData._pct(v);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.numFmt) v = ProduccionData._num(v, c.numFmt === true ? 2 : c.numFmt);
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--pr-primary);font-weight:600">${r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="pr-btn pr-btn-sm pr-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="pr-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="pr-btn pr-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="pr-btn pr-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="pr-chart-box"><h3>${title}</h3><div class="pr-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="pr-tabs">${labels.map((l, i) => `<div class="pr-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = ProduccionData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="pr-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _bottleneckBars() {
    const data = ProduccionData.getBottleneckData();
    return `<div class="pr-card"><div class="pr-card-head">Cuellos de Botella — Utilización por Línea</div><div class="pr-card-body">
      ${data.map(d => {
        const cls = d.cuello_botella ? 'bottleneck' : d.utilizacion >= 90 ? 'alert' : d.utilizacion >= 75 ? 'warn' : '';
        return `<div class="pr-bottleneck-bar"><span class="pr-bottleneck-label" title="${d.linea}">${d.linea}</span>
          <div class="pr-bottleneck-track"><div class="pr-bottleneck-fill ${cls}" style="width:${d.utilizacion}%"></div></div>
          <span class="pr-bottleneck-pct">${d.utilizacion.toFixed(0)}%</span>${d.cuello_botella ? ' <span class="pr-badge pr-badge-violet">BOTTLENECK</span>' : ''}</div>`;
      }).join('')}
    </div></div>`;
  },

  _shopFloorHtml(live = false) {
    const lines = live && this._shopFloor.length ? this._shopFloor : ProduccionData.getShopFloorState();
    return `<div class="pr-shopfloor" id="pr-shopfloor">${lines.map(l => {
      const cls = l.estatus === 'mantenimiento' ? 'mantenimiento' : l.paros ? 'parada' : l.cuello ? 'cuello' : '';
      const pulse = l.estatus === 'mantenimiento' ? 'warn' : l.paros ? 'alert' : '';
      const status = l.estatus === 'mantenimiento' ? 'Mantenimiento' : l.paros ? 'Paro activo' : 'En operación';
      return `<div class="pr-line-card ${cls}" data-line="${l.id}">
        <h4>${l.nombre}</h4>
        <div class="pr-line-status"><span class="pr-line-pulse ${pulse}"></span>${status}</div>
        <div class="pr-line-metric"><span>Orden</span><strong>${l.orden}</strong></div>
        <div class="pr-line-metric"><span>Producto</span><span>${l.producto}</span></div>
        <div class="pr-line-metric"><span>Producción</span><span class="pr-line-counter" data-counter="${l.id}">${ProduccionData._num(l.contador, 0)}</span></div>
        <div class="pr-line-metric"><span>Velocidad</span><span data-speed="${l.id}">${l.velocidad}%</span></div>
        <div class="pr-line-metric"><span>OEE</span><span>${ProduccionData._pct(l.oee)}</span></div>
        <div class="pr-line-metric"><span>Utilización</span><span>${l.utilizacion.toFixed(1)}%</span></div>
      </div>`;
    }).join('')}</div>`;
  },

  _startPisoSim() {
    this._shopFloor = ProduccionData.getShopFloorState();
    this._pisoTimer = setInterval(() => {
      this._shopFloor = this._shopFloor.map(l => {
        if (l.estatus === 'mantenimiento') return l;
        const delta = l.paros ? 0 : Math.round(2 + Math.random() * 8);
        const vel = Math.max(40, Math.min(100, l.velocidad + Math.round(Math.random() * 6 - 3)));
        return { ...l, contador: l.contador + delta, velocidad: vel, paros: Math.random() < 0.03 ? 1 : (l.paros && Math.random() < 0.25 ? 0 : l.paros) };
      });
      const floor = document.getElementById('pr-shopfloor');
      if (!floor) return;
      this._shopFloor.forEach(l => {
        const cnt = floor.querySelector(`[data-counter="${l.id}"]`);
        const spd = floor.querySelector(`[data-speed="${l.id}"]`);
        if (cnt) cnt.textContent = ProduccionData._num(l.contador, 0);
        if (spd) spd.textContent = l.velocidad + '%';
      });
    }, 2500);
  },

  _stopPisoSim() {
    if (this._pisoTimer) { clearInterval(this._pisoTimer); this._pisoTimer = null; }
    this._shopFloor = [];
  },

  _ordenCols() {
    return [
      { l: 'Folio', f: 'folio', drill: true }, { l: 'Producto', f: 'producto' }, { l: 'Línea', f: 'linea', badge: true },
      { l: 'Plan', f: 'cantidad_plan', num: true }, { l: 'Real', f: 'cantidad_real', num: true },
      { l: 'Cumpl.', f: 'cumplimiento_pct', pct: true, num: true }, { l: 'Prioridad', f: 'prioridad', badge: true },
      { l: 'Inicio', f: 'fecha_inicio' }, { l: 'Estatus', f: 'estatus', badge: true }
    ];
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), mps: () => this._pMps(), mrp: () => this._pMrp(),
      ordenes: () => this._pOrdenes(), piso: () => this._pPiso(), procesos: () => this._pProcesos(),
      materiales: () => this._pMateriales(), calidad: () => this._pCalidad(), costos: () => this._pCostos(),
      capacidad: () => this._pCapacidad(), mantenimiento: () => this._pMantenimiento(), tqm: () => this._pTqm(),
      trazabilidad: () => this._pTrazabilidad(), personal: () => this._pPersonal(), seguridad: () => this._pSeguridad(),
      kpis: () => this._pKpis(), bi: () => this._pBi(), ia: () => this._pIa(),
      autorizaciones: () => this._pAutorizaciones(), reportes: () => this._pReportes(), auditoria: () => this._pAuditoria(),
      turnos: () => this._pTurnos(), scrap: () => this._pScrap(), integracion: () => this._pIntegracion(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.produccion-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'produccion' : 'produccion-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.pr-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.pr-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#pr-rol')?.addEventListener('change', e => { ProduccionData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + ProduccionData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    this._stopPisoSim();
    const main = document.getElementById('produccion-main');
    if (!main) return;
    Object.values(this._chartInst).forEach(c => c.destroy?.());
    this._chartInst = {};
    main.innerHTML = this._panel();
    this._bind(document.getElementById('content-area'));
    this._charts();
    if (this.subRoute === 'piso') this._startPisoSim();
    if (window.lucide) lucide.createIcons();
  },

  _action(act, ds) {
    if (act === 'export') return Notifications?.toast?.(`Exportando ${ds.fmt}…`);
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración Producción?')) { ProduccionData.reset(); this.render(this.route); } return; }
    if (act === 'sync-industrial') { if (window.IndustrialSync) { IndustrialSync.recalcAll(); Notifications?.toast?.('IndustrialSync sincronizado'); } else Notifications?.toast?.('IndustrialSync no cargado'); this._refresh(); return; }
    if (act === 'crear-orden') return this._modalOrden();
    if (act === 'registrar-paro') return this._modalParo();
    if (act === 'aprobar-aut') { const r = ProduccionData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalOrden() {
    const ov = document.createElement('div'); ov.className = 'pr-modal-overlay';
    ov.innerHTML = `<div class="pr-modal"><div class="pr-modal-head"><h2>Nueva Orden de Producción</h2><button class="pr-btn pr-btn-sm" id="cx">✕</button></div>
      <div class="pr-modal-body">
        <div class="pr-form-group"><label>Producto</label><select id="mo-prod">${ProduccionData.PRODUCTOS.map(p => `<option>${p}</option>`).join('')}</select></div>
        <div class="pr-form-group"><label>Línea</label><select id="mo-linea">${ProduccionData.LINEAS.map(l => `<option>${l}</option>`).join('')}</select></div>
        <div class="pr-form-group"><label>Cantidad Plan (kg)</label><input type="number" id="mo-cant" value="1500"></div>
        <div class="pr-form-group"><label>Prioridad</label><select id="mo-pri"><option>alta</option><option selected>media</option><option>baja</option></select></div>
      </div><div class="pr-modal-foot"><button class="pr-btn" id="cc">Cancelar</button><button class="pr-btn pr-btn-primary" id="cs">Crear → IndustrialSync</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = ProduccionData.crearOrden({
        producto: ov.querySelector('#mo-prod').value, linea: ov.querySelector('#mo-linea').value,
        cantidad_plan: parseInt(ov.querySelector('#mo-cant').value, 10) || 1000,
        prioridad: ov.querySelector('#mo-pri').value
      });
      Notifications?.toast?.(r.error || `Orden ${r.id} creada — IndustrialSync`);
      close(); this._refresh();
    };
  },

  _modalParo() {
    const ov = document.createElement('div'); ov.className = 'pr-modal-overlay';
    ov.innerHTML = `<div class="pr-modal"><div class="pr-modal-head"><h2>Registrar Paro de Línea</h2><button class="pr-btn pr-btn-sm" id="cx">✕</button></div>
      <div class="pr-modal-body">
        <div class="pr-form-group"><label>Línea</label><select id="mp-linea">${ProduccionData.LINEAS.map(l => `<option>${l}</option>`).join('')}</select></div>
        <div class="pr-form-group"><label>Tipo</label><select id="mp-tipo"><option>Mecánico</option><option>Setup</option><option>Falta material</option><option>Calidad</option><option>Limpieza</option></select></div>
        <div class="pr-form-group"><label>Minutos</label><input type="number" id="mp-min" value="30"></div>
        <div class="pr-form-group"><label>Descripción</label><textarea id="mp-desc" rows="2"></textarea></div>
      </div><div class="pr-modal-foot"><button class="pr-btn" id="cc">Cancelar</button><button class="pr-btn pr-btn-primary" id="cs">Registrar Paro</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = ProduccionData.registrarParo({
        linea: ov.querySelector('#mp-linea').value, tipo: ov.querySelector('#mp-tipo').value,
        minutos: parseInt(ov.querySelector('#mp-min').value, 10) || 30,
        descripcion: ov.querySelector('#mp-desc').value
      });
      Notifications?.toast?.(r.error || `Paro ${r.id} registrado — IndustrialSync`);
      close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const tend = ProduccionData.getTendenciaOee();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const bn = ProduccionData.getBottleneckData();
    const oeeLinea = ProduccionData.getOeePorLinea();
    const scrapLinea = ProduccionData.getScrapPorLinea();
    const k = ProduccionData.getKpis();
    const cfgs = {
      'pr-chart-oee': { type: 'line', labels: months, datasets: [
        { label: 'OEE', data: tend.map(c => c.oee), color: '#16a34a' },
        { label: 'Disponibilidad', data: tend.map(c => c.disponibilidad), color: '#22c55e' },
        { label: 'Rendimiento', data: tend.map(c => c.rendimiento), color: '#15803d' }
      ]},
      'pr-chart-bottleneck': { type: 'bar', labels: bn.map(e => e.linea.slice(0, 14)), data: bn.map(e => e.utilizacion), label: 'Utilización %', color: '#16a34a' },
      'pr-chart-oee-linea': { type: 'bar', labels: oeeLinea.map(e => e.linea.slice(0, 12)), data: oeeLinea.map(e => e.oee), label: 'OEE por Línea', color: '#15803d' },
      'pr-chart-scrap': { type: 'doughnut', labels: scrapLinea.map(e => e.linea.slice(0, 12)), data: scrapLinea.map(e => e.cantidad), colors: ['#16a34a', '#22c55e', '#15803d', '#4ade80', '#86efac'] },
      'pr-chart-kpi': { type: 'bar', labels: ['OEE', 'Cumpl.', 'Scrap', 'Prod.'], data: [k.oee, k.cumplimiento_plan, k.scrap_rate, k.productividad], color: '#16a34a' },
      'pr-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'OEE', data: tend.map(c => c.oee), color: '#16a34a' },
        { label: 'Calidad', data: tend.map(c => c.calidad), color: '#22c55e' },
        { label: 'Cumplimiento sim.', data: tend.map((c, i) => 88 + Math.sin(i / 2) * 5 + Math.random() * 3), color: '#15803d' }
      ]}
    };
    document.querySelectorAll('.pr-chart-canvas canvas').forEach(cv => {
      const c = cfgs[cv.id]; if (!c) return;
      const ctx = cv.getContext('2d');
      if (c.type === 'doughnut') {
        this._chartInst[cv.id] = new Chart(ctx, { type: 'doughnut', data: { labels: c.labels, datasets: [{ data: c.data, backgroundColor: c.colors }] }, options: { responsive: true, maintainAspectRatio: false } });
      } else if (c.datasets) {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type || 'line', data: { labels: c.labels, datasets: c.datasets.map(ds => ({ label: ds.label, data: ds.data, borderColor: ds.color, backgroundColor: c.type === 'bar' ? ds.color + '99' : 'transparent', fill: false, tension: 0.3 })) }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true } } } });
      } else {
        this._chartInst[cv.id] = new Chart(ctx, { type: c.type, data: { labels: c.labels, datasets: [{ label: c.label, data: c.data, borderColor: c.color, backgroundColor: c.type === 'bar' ? c.color + '99' : 'transparent', tension: 0.3 }] }, options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, max: c.label?.includes('Utilización') ? 100 : undefined } } } });
      }
    });
  },

  /* ── 25 PANELES ── */
  _pDashboard() {
    const k = ProduccionData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard Producción', 'OEE · cumplimiento plan · scrap · shop floor — sync IndustrialSync Inventarios/Calidad',
      `<button class="pr-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="pr-btn" data-action="crear-orden">+ Orden</button>
       <button class="pr-btn pr-btn-primary" data-action="registrar-paro">+ Paro</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'OEE Planta', value: ProduccionData._pct(k.oee), cls: k.oee >= 82 ? 'ok' : 'warn' },
        { label: 'Cumplimiento Plan', value: ProduccionData._pct(k.cumplimiento_plan), cls: k.cumplimiento_plan >= 95 ? 'ok' : 'warn' },
        { label: 'Scrap Rate', value: ProduccionData._pct(k.scrap_rate), cls: k.scrap_rate <= 3 ? 'ok' : 'alert' },
        { label: 'Productividad', value: ProduccionData._pct(k.productividad), cls: 'ok' },
        { label: 'Órdenes Activas', value: k.ordenes_activas },
        { label: 'Paros Abiertos', value: k.paros_abiertos, cls: k.paros_abiertos ? 'alert' : 'ok' },
        { label: 'Faltantes MRP', value: k.faltantes_mrp, cls: k.faltantes_mrp ? 'warn' : 'ok' },
        { label: 'Cuellos Botella', value: k.cuellos_botella, cls: k.cuellos_botella ? 'alert' : 'ok' },
        { label: 'Alertas', value: k.alertas_activas, cls: k.alertas_activas ? 'warn' : 'ok' }
      ])}
      ${this._shopFloorHtml()}
      ${this._bottleneckBars()}
      <div class="pr-chart-grid">
        ${this._chart('pr-chart-oee', 'Tendencia OEE 12 Meses')}
        ${this._chart('pr-chart-bottleneck', 'Utilización — Bottleneck Chart')}
        ${this._chart('pr-chart-oee-linea', 'OEE por Línea')}
      </div>`;
  },

  _pMps() {
    return `${this._roleBar()}${this._header('MPS — Plan Maestro de Producción', 'Demanda · producción planificada · stock seguridad · cumplimiento')}
      ${this._filters()}${this._table('Plan Maestro (MPS)', [
        { l: 'ID', f: 'id' }, { l: 'Periodo', f: 'periodo' }, { l: 'Producto', f: 'producto', drill: true },
        { l: 'Línea', f: 'linea', badge: true }, { l: 'Demanda', f: 'demanda', num: true },
        { l: 'Plan', f: 'produccion_plan', num: true }, { l: 'Stock Seg.', f: 'stock_seguridad', num: true },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.mps, 'mps', false)}`;
  },

  _pMrp() {
    return `${this._roleBar()}${this._header('MRP — Requerimientos de Materiales', 'Explosión BOM · faltantes · disponibilidad inventario')}
      ${this._alerts()}${this._filters()}${this._table('Requerimientos MRP', [
        { l: 'ID', f: 'id' }, { l: 'Periodo', f: 'periodo' }, { l: 'Material', f: 'material', drill: true },
        { l: 'Producto', f: 'producto' }, { l: 'Requerido', f: 'requerido', num: true },
        { l: 'Disponible', f: 'disponible', num: true }, { l: 'Faltante', f: 'faltante', num: true },
        { l: 'Necesidad', f: 'fecha_necesidad' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.mrp, 'mrp', false)}`;
  },

  _pOrdenes() {
    const tabs = ['Todas', 'Programadas', 'En Proceso', 'Cerradas'];
    const estMap = ['', 'programada', 'en_proceso', 'cerrada'];
    let rows = estMap[this.tabIdx] ? ProduccionData.data.ordenes_produccion.filter(o => o.estatus === estMap[this.tabIdx]) : ProduccionData.data.ordenes_produccion;
    if (this.drillDown?.table === 'ordenes_produccion') rows = rows.filter(o => o.id === this.drillDown.id);
    return `${this._roleBar()}${this._header('Órdenes de Producción', 'OP-* · crearOrden() → IndustrialSync.onOrdenProduccion',
      `<button class="pr-btn pr-btn-primary" data-action="crear-orden">+ Nueva Orden</button>`)}
      ${this._tabs(tabs)}${this._filters()}${this._table('Órdenes de Producción', this._ordenCols(), rows, 'ordenes_produccion')}`;
  },

  _pPiso() {
    return `${this._roleBar()}${this._header('Piso de Producción — Shop Floor Live', 'Simulación en tiempo real · contadores · velocidad · paros · OEE por línea',
      `<span class="pr-live-badge"><span class="pr-line-pulse"></span> LIVE</span>
       <button class="pr-btn" data-action="registrar-paro">+ Paro</button>`)}
      ${this._alerts()}
      ${this._shopFloorHtml(true)}
      ${this._bottleneckBars()}
      <div class="pr-chart-grid">${this._chart('pr-chart-bottleneck', 'Bottleneck — Utilización Líneas')}${this._chart('pr-chart-oee-linea', 'OEE Tiempo Real (último mes)')}</div>`;
  },

  _pProcesos() {
    return `${this._roleBar()}${this._header('Procesos de Manufactura', 'Rutas · tiempos estándar · etapas por línea')}
      ${this._table('Procesos Productivos', [
        { l: 'ID', f: 'id' }, { l: 'Código', f: 'codigo' }, { l: 'Proceso', f: 'nombre', drill: true },
        { l: 'Línea', f: 'linea', badge: true }, { l: 'Etapas', f: 'etapas', num: true },
        { l: 'Tiempo Std min', f: 'tiempo_std_min', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.procesos, 'procesos', false)}`;
  },

  _pMateriales() {
    return `${this._roleBar()}${this._header('Consumo de Materiales', 'Consumo por orden · costo unitario · trazabilidad insumos')}
      ${this._filters()}${this._table('Consumo de Materiales', [
        { l: 'ID', f: 'id' }, { l: 'Periodo', f: 'periodo' }, { l: 'Material', f: 'material', drill: true },
        { l: 'Orden', f: 'orden_id' }, { l: 'Línea', f: 'linea', badge: true },
        { l: 'Cantidad', f: 'cantidad', num: true }, { l: 'UM', f: 'unidad' },
        { l: 'Costo Unit.', f: 'costo_unitario', money: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.consumo_materiales, 'consumo_materiales', false)}`;
  },

  _pCalidad() {
    return `${this._roleBar()}${this._header('Calidad en Línea', 'FPY · inspecciones · liberación lotes — sync Calidad/IndustrialSync')}
      ${this._table('Controles de Calidad', [
        { l: 'ID', f: 'id' }, { l: 'Lote', f: 'lote_id', drill: true }, { l: 'Producto', f: 'producto' },
        { l: 'Línea', f: 'linea', badge: true }, { l: 'Inspección', f: 'inspeccion' },
        { l: 'FPY %', f: 'fpy_pct', pct: true, num: true }, { l: 'Temp. OK', f: 'temperatura_ok', bool: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.controles_calidad.map(c => ({ ...c, temperatura_ok: c.temperatura_ok })), 'controles_calidad', false)}`;
  },

  _pCostos() {
    return `${this._roleBar()}${this._header('Costos de Producción', 'Materia prima · MO · energía · overhead · costo unitario')}
      ${this._filters()}${this._table('Costos por Periodo y Línea', [
        { l: 'ID', f: 'id' }, { l: 'Periodo', f: 'periodo' }, { l: 'Línea', f: 'linea', badge: true },
        { l: 'Producto', f: 'producto' }, { l: 'M.P.', f: 'materia_prima', money: true, num: true },
        { l: 'M.O.', f: 'mano_obra', money: true, num: true }, { l: 'Energía', f: 'energia', money: true, num: true },
        { l: 'Total', f: 'costo_total', money: true, num: true }, { l: 'Unitario', f: 'costo_unitario', numFmt: 2, num: true }
      ], ProduccionData.data.costos, 'costos', false)}`;
  },

  _pCapacidad() {
    return `${this._roleBar()}${this._header('Capacidad y Utilización', 'Capacidad teórica · utilización · cuellos de botella')}
      ${this._bottleneckBars()}
      ${this._table('Capacidad por Línea', [
        { l: 'ID', f: 'id' }, { l: 'Línea', f: 'linea', drill: true },
        { l: 'Cap. Teórica/hr', f: 'capacidad_teorica_hr', num: true },
        { l: 'Utilización %', f: 'utilizacion_pct', prog: true },
        { l: 'Cuello Botella', f: 'cuello_botella', bool: true },
        { l: 'Turnos', f: 'turnos_activos', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.capacidad_lineas.map(c => ({ ...c, cuello_botella: c.cuello_botella })), 'capacidad_lineas', false)}
      <div class="pr-chart-grid">${this._chart('pr-chart-bottleneck', 'Gráfico Bottleneck')}</div>`;
  },

  _pMantenimiento() {
    return `${this._roleBar()}${this._header('Mantenimiento de Planta', 'Preventivo · correctivo · equipos críticos cocina industrial')}
      ${this._table('Órdenes de Mantenimiento', [
        { l: 'ID', f: 'id' }, { l: 'Equipo', f: 'equipo', drill: true }, { l: 'Línea', f: 'linea', badge: true },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Fecha', f: 'fecha' },
        { l: 'Duración hrs', f: 'duracion_hrs', num: true }, { l: 'Responsable', f: 'responsable' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.mantenimiento_ordenes, 'mantenimiento_ordenes', false)}`;
  },

  _pTqm() {
    return `${this._roleBar()}${this._header('TQM / Mejora Continua', 'Kaizen · reducción scrap · mejora OEE')}
      ${this._table('Programas TQM', [
        { l: 'ID', f: 'id' }, { l: 'Programa', f: 'titulo', drill: true }, { l: 'Área', f: 'area', badge: true },
        { l: 'Responsable', f: 'responsable' }, { l: 'Avance', f: 'avance_pct', prog: true },
        { l: 'Meta Scrap %', f: 'meta_scrap_pct', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.tqm_programas, 'tqm_programas', false)}`;
  },

  _pTrazabilidad() {
    return `${this._roleBar()}${this._header('Trazabilidad de Lotes', 'LOT-* · orden · caducidad · cadena alimentaria')}
      ${this._filters()}${this._table('Lotes de Producción', [
        { l: 'Código', f: 'codigo', drill: true }, { l: 'Producto', f: 'producto' }, { l: 'Línea', f: 'linea', badge: true },
        { l: 'Orden', f: 'orden_id' }, { l: 'Cantidad', f: 'cantidad', num: true },
        { l: 'Producción', f: 'fecha_produccion' }, { l: 'Caducidad', f: 'fecha_caducidad' },
        { l: 'Trazabilidad', f: 'trazabilidad_ok', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.lotes.map(l => ({ ...l, trazabilidad_ok: l.trazabilidad_ok })), 'lotes', false)}`;
  },

  _pPersonal() {
    return `${this._roleBar()}${this._header('Personal de Producción', 'Operadores · certificaciones BPM/HACCP · productividad')}
      ${this._table('Operadores', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre', drill: true }, { l: 'Línea', f: 'linea', badge: true },
        { l: 'Turno', f: 'turno' }, { l: 'Certificación', f: 'certificacion', badge: true },
        { l: 'Productividad', f: 'productividad_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.operadores, 'operadores', false)}`;
  },

  _pSeguridad() {
    return `${this._roleBar()}${this._header('Seguridad Industrial', 'EPP · procedimientos · capacitación · incidentes')}
      ${this._table('Indicadores de Seguridad', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Descripción', f: 'descripcion' },
        { l: 'Cumplimiento', f: 'cumplimiento_pct', pct: true, num: true },
        { l: 'Incidentes', f: 'incidentes', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.seguridad_industrial, 'seguridad_industrial', false)}`;
  },

  _pKpis() {
    const k = ProduccionData.getKpis();
    return `${this._roleBar()}${this._header('KPI de Producción', 'OEE · cumplimiento · scrap · productividad · metas 2026-05')}
      ${this._kpis([
        { label: 'OEE', value: ProduccionData._pct(k.oee), cls: 'ok' },
        { label: 'Cumplimiento', value: ProduccionData._pct(k.cumplimiento_plan) },
        { label: 'Scrap Rate', value: ProduccionData._pct(k.scrap_rate), cls: k.scrap_rate <= 3 ? 'ok' : 'warn' },
        { label: 'Productividad', value: ProduccionData._pct(k.productividad) },
        { label: 'Producción Mes', value: ProduccionData._num(k.produccion_mes_kg, 0) + ' kg' },
        { label: 'Costo Mes', value: ProduccionData._fmt(k.costo_mes) }
      ])}
      ${this._table('Metas de Producción', [
        { l: 'Indicador', f: 'indicador', drill: true }, { l: 'Meta', f: 'meta', num: true },
        { l: 'Actual', f: 'actual', numFmt: 2, num: true }, { l: 'Cumplimiento', f: 'cumplimiento_pct', prog: true },
        { l: 'Periodo', f: 'periodo' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.metas_produccion, 'metas_produccion', false)}
      <div class="pr-chart-grid">
        ${this._chart('pr-chart-kpi', 'Dashboard KPI')}
        ${this._chart('pr-chart-oee', 'Tendencia OEE')}
        ${this._chart('pr-chart-bottleneck', 'Bottleneck')}
        ${this._chart('pr-chart-scrap', 'Scrap por Línea')}
      </div>`;
  },

  _pBi() {
    return `${this._roleBar()}${this._header('Business Intelligence Producción', 'OEE · bottleneck · scrap · forecast cumplimiento')}
      ${this._bottleneckBars()}
      <div class="pr-chart-grid">
        ${this._chart('pr-chart-bi', 'Análisis BI Producción')}
        ${this._chart('pr-chart-oee', 'Serie OEE 12 Meses')}
        ${this._chart('pr-chart-bottleneck', 'Utilización Líneas')}
        ${this._chart('pr-chart-scrap', 'Distribución Scrap')}
      </div>`;
  },

  _pIa() {
    const insights = ProduccionData.data.ia_insights;
    return `${this._roleBar()}${this._header('IA Predictiva de Producción', 'Cuellos de botella · mantenimiento · tendencia scrap')}
      ${insights.map(i => `<div class="pr-ia-card"><strong>${i.tipo}</strong> — ${i.referencia}<br>${i.mensaje}
        <div class="pr-ia-conf">Confianza: ${(i.confianza * 100).toFixed(0)}%</div></div>`).join('')}
      ${this._table('Insights IA', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Mensaje', f: 'mensaje' }, { l: 'Confianza', f: 'confianza', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], insights, null, false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Liberación condicional · sobreproducción · paros extendidos')}
      ${this._filters()}${this._table('Solicitudes de Autorización', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Línea', f: 'linea' }, { l: 'Nivel', f: 'nivel', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'OEE · órdenes · MRP · scrap · costos · ejecutivo planta')}
      <div class="pr-card"><div class="pr-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['OEE Planta', 'Órdenes Producción', 'MPS/MRP', 'Scrap y Mermas', 'Costos', 'Bottleneck', 'Trazabilidad', 'Ejecutivo Planta', 'Shop Floor'].map(r =>
          `<button class="pr-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="pr-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Bitácora · trazabilidad · compliance manufactura')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], ProduccionData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], ProduccionData.data.auditoria, 'auditoria', false)}`;
  },

  _pTurnos() {
    return `${this._roleBar()}${this._header('Turnos de Producción', 'Matutino · vespertino · nocturno · supervisores')}
      ${this._table('Configuración de Turnos', [
        { l: 'ID', f: 'id' }, { l: 'Turno', f: 'nombre', drill: true }, { l: 'Inicio', f: 'hora_inicio' },
        { l: 'Fin', f: 'hora_fin' }, { l: 'Operadores', f: 'operadores', num: true },
        { l: 'Supervisor', f: 'supervisor' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.turnos, 'turnos', false)}
      ${this._table('Paros por Turno', [
        { l: 'ID', f: 'id' }, { l: 'Línea', f: 'linea', badge: true }, { l: 'Fecha', f: 'fecha' },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Minutos', f: 'minutos', num: true },
        { l: 'Descripción', f: 'descripcion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.paros_linea, 'paros_linea', false)}`;
  },

  _pScrap() {
    return `${this._roleBar()}${this._header('Scrap y Mermas', 'Registro por línea · motivo · costo · scrap rate')}
      ${this._filters()}${this._table('Registro de Scrap', [
        { l: 'ID', f: 'id', drill: true }, { l: 'Periodo', f: 'periodo' }, { l: 'Línea', f: 'linea', badge: true },
        { l: 'Producto', f: 'producto' }, { l: 'Cantidad', f: 'cantidad', num: true }, { l: 'UM', f: 'unidad' },
        { l: 'Motivo', f: 'motivo' }, { l: 'Costo', f: 'costo', money: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.scrap, 'scrap', false)}
      <div class="pr-chart-grid">${this._chart('pr-chart-scrap', 'Scrap por Línea')}</div>`;
  },

  _pIntegracion() {
    const c = ProduccionData.data.configuracion;
    const syncOk = !!window.IndustrialSync;
    return `${this._roleBar()}${this._header('Integración IndustrialSync', 'Puente Producción ↔ Inventarios · Compras · Calidad · Mantenimiento',
      `<button class="pr-btn pr-btn-primary" data-action="sync-industrial">↻ Sincronizar IndustrialSync</button>`)}
      <div class="pr-sync-card"><strong>IndustrialSync ${syncOk ? '✓ Cargado' : '— No detectado'}</strong>
        <p>onOrdenProduccion() · onParoLinea() · recalcAll() — inventarios, compras, calidad</p></div>
      ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="pr-sync-card"><strong>${k.replace(/_/g, ' ')}</strong><p>${v ? '✓ Integración activa' : '— Desactivada'}</p></div>`).join('')}
      ${this._table('Líneas de Producción', [
        { l: 'ID', f: 'id' }, { l: 'Código', f: 'codigo' }, { l: 'Línea', f: 'nombre' },
        { l: 'OEE Actual', f: 'oee_actual', pct: true, num: true }, { l: 'Paros Ab.', f: 'paros_abiertos', num: true },
        { l: 'Cap. hr', f: 'capacidad_hr', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ProduccionData.data.lineas_produccion, 'lineas_produccion', false)}`;
  },

  _pConfig() {
    const c = ProduccionData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Metas planta · turnos · integraciones IndustrialSync')}
      <div class="pr-card"><div class="pr-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'lineas_activas'].includes(k)).map(([k, v]) =>
          `<div class="pr-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--pr-border)"><span>${k.replace(/_/g, ' ')}</span><span>${Array.isArray(v) ? v.join(', ') : v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--pr-primary)">Líneas Activas</h4>
        <p style="font-size:13px">${(c.lineas_activas || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--pr-primary)">Integraciones</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="pr-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="pr-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.ProduccionModule = ProduccionModule;