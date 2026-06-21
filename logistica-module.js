/* Logística V16 — 28 Menús · Supply Chain & Transportation · tema sky lg- */
const LogisticaModule = {
  route: 'logistica', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'logistica' ? 'dashboard' : r.replace('logistica-', ''); },
  isLogisticaRoute(r) { return r === 'logistica' || (r && r.startsWith('logistica-')); },

  render(route) {
    LogisticaData.init();
    this.route = route || 'logistica';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="logistica-module">
      <aside class="logistica-sidebar">${this._nav()}</aside>
      <div class="logistica-main" id="logistica-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    LogisticaData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="logistica-sidebar-header"><h2>🚛 Logística SCM/TM</h2><p>${LogisticaData.data?.meta?.empresa || 'El Sabor Norteño'} · V16</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="logistica-nav-group"><div class="logistica-nav-title">${gr}</div>
        ${items.map(s => `<a href="#logistica${s.id === 'dashboard' ? '' : '-' + s.id}" class="logistica-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = LogisticaData.CURRENT_USER;
    return `<div class="lg-role-bar"><span>Rol:</span><select id="lg-rol">${Object.entries(LogisticaData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--lg-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="lg-header"><div><h1>${t}</h1><p>${d}</p></div><div class="lg-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="lg-kpi-grid">${c.map(k => `<div class="lg-kpi ${k.cls || ''}"><div class="lg-kpi-label">${k.label}</div><div class="lg-kpi-value">${k.value}</div>${k.sub ? `<div class="lg-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },
  _badge(s) {
    const m = {
      activo: 'green', vigente: 'green', aprobada: 'green', aprobado: 'green', confirmada: 'green', autorizada: 'green',
      cerrada: 'gray', cerrado: 'gray', conciliado: 'green', completado: 'green', completada: 'green', empacado: 'green',
      entregado: 'green', entregada: 'green', procesada: 'green', liberada: 'green', liberado: 'green', disponible: 'green',
      recibida: 'green', activa: 'sky', optimizada: 'sky', operativo: 'green', recolectado: 'green',
      pendiente: 'yellow', parcial: 'yellow', en_revision: 'yellow', en_proceso: 'blue', en_transito: 'blue',
      programado: 'blue', programada: 'blue', abierta: 'yellow', evaluacion: 'yellow', mantenimiento: 'yellow', en_aduana: 'blue',
      bloqueado: 'red', rechazada: 'red', cancelada: 'red'
    };
    return `<span class="lg-badge lg-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },
  _prog(pct) { const cls = pct >= 100 ? 'alert' : pct >= 90 ? 'warn' : 'ok'; return `<div class="lg-progress"><div class="lg-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = LogisticaData.data.meta.months;
    return `<div class="lg-filters">
      <div class="lg-filter"><label>Buscar</label><input class="lg-fi" data-f="search" value="${f.search}"></div>
      <div class="lg-filter"><label>Periodo</label><select class="lg-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="lg-filter"><label>Estatus</label><select class="lg-fi" data-f="estatus">${['Todos','pendiente','programado','en_transito','entregado','entregada','aprobado','operativo','activa','completada','completado','en_proceso','abierta','cerrada','liberado','en_aduana','mantenimiento','evaluacion','recibida'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = LogisticaData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = LogisticaData.paginate(filtered, this.page, this.pageSize);
    return `<div class="lg-card"><div class="lg-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--lg-muted)">${total} registros</span></div>
      <div class="lg-table-wrap"><table class="lg-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.alerta || r.retraso ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = LogisticaData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = LogisticaData._pct(v);
        if (c.numFmt) v = LogisticaData._num(v, c.numFmt === true ? 2 : c.numFmt);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--lg-primary);font-weight:600">${c.money ? LogisticaData._fmt(r[c.f]) : r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'embarques' && r.estatus === 'en_transito' ? `<button class="lg-btn lg-btn-sm lg-btn-primary" data-act="entregar" data-id="${r.id}">Entregar</button>` : ''}
        ${coll === 'embarques' && ['en_transito', 'programado'].includes(r.estatus) ? `<button class="lg-btn lg-btn-sm" data-act="simular-gps" data-id="${r.id}">GPS</button>` : ''}
        ${coll === 'tracking_gps' ? `<button class="lg-btn lg-btn-sm" data-act="simular-gps" data-id="${r.embarque_id}">Simular</button>` : ''}
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="lg-btn lg-btn-sm lg-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="lg-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="lg-btn lg-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="lg-btn lg-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="lg-chart-box"><h3>${title}</h3><div class="lg-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="lg-tabs">${labels.map((l, i) => `<div class="lg-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = LogisticaData.data.alertas || [];
    return a.length ? a.slice(0, 5).map(x => `<div class="lg-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _mapGPS(pins) {
    const gps = pins || LogisticaData.data.tracking_gps || [];
    if (!gps.length) return `<div class="lg-map" style="display:flex;align-items:center;justify-content:center;color:var(--lg-muted)">Sin posiciones GPS — use Simular GPS</div>`;
    const lats = gps.map(g => g.lat), lngs = gps.map(g => g.lng);
    const minLat = Math.min(...lats) - 0.15, maxLat = Math.max(...lats) + 0.15;
    const minLng = Math.min(...lngs) - 0.15, maxLng = Math.max(...lngs) + 0.15;
    return `<div class="lg-map">${gps.slice(0, 24).map(g => {
      const left = ((g.lng - minLng) / (maxLng - minLng)) * 88 + 6;
      const top = 92 - ((g.lat - minLat) / (maxLat - minLat)) * 78;
      const pinStyle = `left:${left}%;top:${top}%${g.alerta ? ';background:#dc2626' : ''}`;
      return `<div class="lg-map-pin" style="${pinStyle}" title="${g.embarque_id} · ${g.velocidad_kmh} km/h · ${g.geocerca || ''}"></div>
        <div class="lg-map-label" style="left:${left}%;top:${top}%">${g.embarque_id}</div>`;
    }).join('')}</div>`;
  },

  _drillBanner(label) {
    return `<div class="lg-alert-box" style="display:flex;justify-content:space-between;align-items:center"><span>Drill-down: <strong>${label}</strong></span><button class="lg-btn lg-btn-sm" data-act="clear-drill">✕ Cerrar</button></div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), planeacion: () => this._pPlaneacion(), centros: () => this._pCentros(),
      wms: () => this._pWms(), recepcion: () => this._pRecepcion(), inventario: () => this._pInventario(),
      transporte: () => this._pTransporte(), flotilla: () => this._pFlotilla(), operadores: () => this._pOperadores(),
      rutas: () => this._pRutas(), embarques: () => this._pEmbarques(), entregas: () => this._pEntregas(),
      gps: () => this._pGps(), internacional: () => this._pInternacional(), contenedores: () => this._pContenedores(),
      costos: () => this._pCostos(), mantenimiento: () => this._pMantenimiento(), combustible: () => this._pCombustible(),
      incidencias: () => this._pIncidencias(), devoluciones: () => this._pDevoluciones(), sla: () => this._pSla(),
      proveedores: () => this._pProveedores(), kpis: () => this._pKpis(), bi: () => this._pBi(),
      autorizaciones: () => this._pAutorizaciones(), reportes: () => this._pReportes(), auditoria: () => this._pAuditoria(),
      config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.logistica-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'logistica' : 'logistica-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.lg-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.lg-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#lg-rol')?.addEventListener('change', e => { LogisticaData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + LogisticaData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('logistica-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración?')) { LogisticaData.reset(); this.render(this.route); } return; }
    if (act === 'nuevo-embarque') return this._modalEmbarque();
    if (act === 'nueva-incidencia') return this._modalIncidencia();
    if (act === 'entregar') { const r = LogisticaData.registrarEntrega(ds.id); Notifications?.toast?.(r.error || 'Entrega registrada — OTIF actualizado'); this._refresh(); }
    if (act === 'simular-gps') { const r = LogisticaData.simularGPS(ds.id); Notifications?.toast?.(r.error || `GPS actualizado — ${r.lat?.toFixed(4)}, ${r.lng?.toFixed(4)}`); this._refresh(); }
    if (act === 'aprobar-aut') { const r = LogisticaData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalEmbarque() {
    const vehs = LogisticaData.data.flotilla.filter(v => v.estatus === 'operativo');
    const ops = LogisticaData.data.operadores.filter(o => o.disponible);
    const rutas = LogisticaData.data.rutas.slice(0, 12);
    const ov = document.createElement('div'); ov.className = 'lg-modal-overlay';
    ov.innerHTML = `<div class="lg-modal"><div class="lg-modal-head"><h2>Programar Embarque</h2><button class="lg-btn lg-btn-sm" id="cx">✕</button></div>
      <div class="lg-modal-body">
        <div class="lg-form-group"><label>Origen</label><input id="me-origen" value="Culiacán"></div>
        <div class="lg-form-group"><label>Destino</label><input id="me-destino" placeholder="Ej. Monterrey"></div>
        <div class="lg-form-group"><label>Ruta (opcional)</label><select id="me-ruta"><option value="">— Sin ruta —</option>${rutas.map(r => `<option value="${r.id}">${r.origen} → ${r.destino}</option>`).join('')}</select></div>
        <div class="lg-form-group"><label>Vehículo</label><select id="me-veh">${vehs.map(v => `<option value="${v.id}">${v.placa} — ${v.tipo}</option>`).join('')}</select></div>
        <div class="lg-form-group"><label>Operador</label><select id="me-op">${ops.map(o => `<option value="${o.id}">${o.nombre}</option>`).join('')}</select></div>
        <div class="lg-form-group"><label>Peso kg</label><input type="number" id="me-peso" value="1500"></div>
        <div class="lg-form-group"><label>Costo estimado</label><input type="number" id="me-costo" value="25000"></div>
        <p style="font-size:12px;color:var(--lg-muted)">Genera embarque programado y actualiza KPIs de flotilla.</p>
      </div><div class="lg-modal-foot"><button class="lg-btn" id="cc">Cancelar</button><button class="lg-btn lg-btn-primary" id="cs">Programar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const rutaId = ov.querySelector('#me-ruta').value;
      const ruta = rutaId ? LogisticaData.data.rutas.find(r => r.id === rutaId) : null;
      const r = LogisticaData.programarEmbarque({
        origen: ov.querySelector('#me-origen').value,
        destino: ov.querySelector('#me-destino').value || ruta?.destino,
        ruta_id: rutaId || null,
        vehiculo_id: ov.querySelector('#me-veh').value,
        operador_id: ov.querySelector('#me-op').value,
        peso_kg: parseFloat(ov.querySelector('#me-peso').value) || 0,
        bultos: 4,
        tipo_transporte: 'Terrestre',
        costo_estimado: parseFloat(ov.querySelector('#me-costo').value) || 0
      });
      Notifications?.toast?.(r.error || 'Embarque programado — tracking disponible'); close(); this._refresh();
    };
  },

  _modalIncidencia() {
    const embs = LogisticaData.data.embarques.filter(e => e.estatus !== 'entregado').slice(0, 15);
    const ov = document.createElement('div'); ov.className = 'lg-modal-overlay';
    ov.innerHTML = `<div class="lg-modal"><div class="lg-modal-head"><h2>Registrar Incidencia</h2><button class="lg-btn lg-btn-sm" id="cx">✕</button></div>
      <div class="lg-modal-body">
        <div class="lg-form-group"><label>Tipo</label><select id="mi-tipo"><option>Retraso</option><option>Daño</option><option>Geocerca</option><option>Accidente</option><option>Otro</option></select></div>
        <div class="lg-form-group"><label>Embarque</label><select id="mi-emb">${embs.map(e => `<option value="${e.id}">${e.folio} — ${e.destino}</option>`).join('')}</select></div>
        <div class="lg-form-group"><label>Descripción</label><textarea id="mi-desc" rows="3" placeholder="Detalle de la incidencia…"></textarea></div>
        <div class="lg-form-group"><label>Acción correctiva</label><input id="mi-accion" placeholder="Medida inmediata"></div>
        <p style="font-size:12px;color:var(--lg-muted)">Genera alerta operativa y registro en bitácora.</p>
      </div><div class="lg-modal-foot"><button class="lg-btn" id="cc">Cancelar</button><button class="lg-btn lg-btn-primary" id="cs">Registrar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = LogisticaData.registrarIncidencia({
        tipo: ov.querySelector('#mi-tipo').value,
        embarque_id: ov.querySelector('#mi-emb').value,
        descripcion: ov.querySelector('#mi-desc').value,
        accion_correctiva: ov.querySelector('#mi-accion').value
      });
      Notifications?.toast?.(r.error || 'Incidencia registrada — alertas actualizadas'); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const d = LogisticaData.data;
    const tend = LogisticaData.getTendenciaCostos();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const embEst = LogisticaData.getEmbarquesPorEstatus();
    const sla = d.sla_servicio;
    const flot = d.flotilla.filter(v => v.estatus === 'operativo');
    const rutasHeat = {};
    d.rutas.forEach(r => { rutasHeat[r.destino] = (rutasHeat[r.destino] || 0) + 1; });
    const rutasSorted = Object.entries(rutasHeat).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const k = LogisticaData.getKpis();
    const cfgs = {
      'lg-chart-costos': { type: 'line', labels: months, data: tend.map(c => c.costo), label: 'Costo Logístico', color: '#0284c7' },
      'lg-chart-embarques': { type: 'doughnut', labels: embEst.map(e => e.estatus), data: embEst.map(e => e.cantidad), colors: ['#0284c7', '#0ea5e9', '#38bdf8', '#7dd3fc', '#0369a1', '#bae6fd'] },
      'lg-chart-otif': { type: 'line', labels: sla.map(s => s.periodo.slice(5) + '/' + s.periodo.slice(2, 4)), data: sla.map(s => s.otif_pct), label: 'OTIF %', color: '#059669' },
      'lg-chart-flotilla': { type: 'bar', labels: flot.map(v => v.placa), data: flot.map(v => v.utilizacion_pct), label: 'Utilización %', color: '#0369a1' },
      'lg-chart-rutas': { type: 'bar', labels: rutasSorted.map(r => r[0]), data: rutasSorted.map(r => r[1]), label: 'Viajes por Destino', color: '#0ea5e9' },
      'lg-chart-kpi': { type: 'bar', labels: ['OTIF', 'Fill Rate', 'Util. Flotilla', 'Lead Time×10'], data: [k.otif, k.fill_rate, k.utilizacion_flotilla, k.lead_time * 10], color: '#0284c7' },
      'lg-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Costo Real', data: tend.map(c => c.costo), color: '#0284c7' },
        { label: 'Forecast', data: tend.map(c => Math.round(c.costo * 1.04)), color: '#0369a1' },
        { label: 'OTIF', data: sla.map(s => s.otif_pct * 1000), color: '#059669' }
      ]}
    };
    document.querySelectorAll('.lg-chart-canvas canvas').forEach(cv => {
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

  /* ── 28 PANELES ── */
  _pDashboard() {
    const k = LogisticaData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard Logístico', 'Supply Chain & Transportation — embarques · entregas · GPS en tiempo real',
      `<button class="lg-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="lg-btn lg-btn-primary" data-action="nuevo-embarque">+ Embarque</button>
       <button class="lg-btn lg-btn-primary" data-action="nueva-incidencia">+ Incidencia</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Costo Logístico', value: LogisticaData._fmt(k.costo_logistico_total), sub: '12 meses' },
        { label: 'OTIF', value: LogisticaData._pct(k.otif), cls: k.otif >= 95 ? 'ok' : 'warn' },
        { label: 'Fill Rate', value: LogisticaData._pct(k.fill_rate), cls: 'ok' },
        { label: 'Lead Time', value: k.lead_time.toFixed(1) + ' días' },
        { label: 'Util. Flotilla', value: LogisticaData._pct(k.utilizacion_flotilla), cls: k.utilizacion_flotilla >= 85 ? 'warn' : 'ok' },
        { label: 'Embarques Activos', value: k.embarques_activos, cls: k.embarques_activos ? 'warn' : 'ok' },
        { label: 'Entregas Mes', value: k.entregas_mes, cls: 'ok' },
        { label: 'Incidencias Abiertas', value: k.incidencias_abiertas, cls: k.incidencias_abiertas ? 'alert' : 'ok' },
        { label: 'Alertas Activas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' }
      ])}
      <div class="lg-card"><div class="lg-card-head"><span>Mapa GPS — Flota en Ruta</span></div><div class="lg-card-body">${this._mapGPS()}</div></div>
      <div class="lg-chart-grid">
        ${this._chart('lg-chart-costos', 'Tendencia Costos Logísticos')}
        ${this._chart('lg-chart-embarques', 'Embarques por Estatus')}
        ${this._chart('lg-chart-otif', 'OTIF — On Time In Full')}
        ${this._chart('lg-chart-flotilla', 'Utilización de Flotilla')}
        ${this._chart('lg-chart-rutas', 'Mapa Calor — Rutas por Destino')}
      </div>`;
  },

  _pPlaneacion() {
    return `${this._roleBar()}${this._header('Planeación Logística', 'Demanda · Abastecimiento · Distribución · Capacidad de transporte')}
      ${this._filters()}
      ${this._table('Planeación Mensual', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Demanda', f: 'demanda', num: true },
        { l: 'Abastecimiento', f: 'abastecimiento', num: true }, { l: 'Distribución', f: 'distribucion', num: true },
        { l: 'Cap. Transporte %', f: 'transporte_capacidad', num: true }, { l: 'Rutas Plan.', f: 'rutas_planificadas', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.planeacion_logistica, 'planeacion_logistica', false)}`;
  },

  _pCentros() {
    return `${this._roleBar()}${this._header('Centros Logísticos', 'CD · Hub · Cross Docking · Internacional — red nacional')}
      ${this._filters()}
      ${this._table('Red de Centros', [
        { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Región', f: 'region' }, { l: 'Cap. ton', f: 'capacidad_ton', num: true },
        { l: 'Ocupación', f: 'ocupacion_pct', prog: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.centros_logisticos, 'centros_logisticos', false)}`;
  },

  _pWms() {
    return `${this._roleBar()}${this._header('Gestión Almacenes WMS', 'Integración picking · packing · despacho — sync con Almacenes V15')}
      ${this._filters()}
      ${this._table('Resumen WMS', [
        { l: 'Almacén', f: 'almacen' }, { l: 'Picking Pend.', f: 'picking_pend', num: true },
        { l: 'Packing Pend.', f: 'packing_pend', num: true }, { l: 'Despacho Pend.', f: 'despacho_pend', num: true },
        { l: 'Existencias', f: 'existencias', money: true, num: true }, { l: 'Sync', f: 'sync', bool: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.wms_resumen.map(w => ({ ...w, sync: w.sync })), 'wms_resumen', false)}`;
  },

  _pRecepcion() {
    return `${this._roleBar()}${this._header('Recepción de Mercancías', 'Entrada a centros de distribución — inspección y trazabilidad')}
      ${this._filters()}
      ${this._table('Recepciones Logísticas', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'Origen', f: 'origen' },
        { l: 'CD Destino', f: 'destino_cd' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Bultos', f: 'bultos', num: true }, { l: 'Incidencias', f: 'incidencias', num: true },
        { l: 'Inspección', f: 'inspeccion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.recepciones_logisticas, 'recepciones_logisticas', false)}`;
  },

  _pInventario() {
    return `${this._roleBar()}${this._header('Inventario Logístico', 'Disponible · En tránsito · Reservado · Dañado · Devuelto')}
      ${this._alerts()}${this._filters()}
      ${this._table('Stock Logístico', [
        { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' }, { l: 'Ubicación', f: 'ubicacion' },
        { l: 'Disponible', f: 'disponible', num: true, numFmt: 0 }, { l: 'En Tránsito', f: 'en_transito', num: true, numFmt: 0 },
        { l: 'Reservado', f: 'reservado', num: true, numFmt: 0 }, { l: 'Dañado', f: 'danado', num: true, numFmt: 0 },
        { l: 'Devuelto', f: 'devuelto', num: true, numFmt: 0 }, { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.inventario_logistico, 'inventario_logistico', false)}`;
  },

  _pTransporte() {
    return `${this._roleBar()}${this._header('Transporte', 'Modalidades terrestre · aéreo · marítimo · multimodal')}
      ${this._filters()}
      ${this._table('Modalidades de Transporte', [
        { l: 'Modalidad', f: 'modalidad', badge: true }, { l: 'Activo', f: 'activo', bool: true },
        { l: 'Viajes', f: 'viajes', num: true }, { l: 'Costo Prom.', f: 'costo_prom', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.transporte_modalidades.map(t => ({ ...t, activo: t.activo })), 'transporte_modalidades', false)}`;
  },

  _pFlotilla() {
    return `${this._roleBar()}${this._header('Flotilla Vehicular', 'Tractocamiones · refrigerados · última milla — utilización y kilometraje')}
      ${this._filters()}
      ${this._table('Vehículos', [
        { l: 'Placa', f: 'placa' }, { l: 'Tipo', f: 'tipo' }, { l: 'Marca', f: 'marca' },
        { l: 'Modelo', f: 'modelo' }, { l: 'Cap. kg', f: 'capacidad_kg', num: true },
        { l: 'Odómetro', f: 'km_odometro', num: true }, { l: 'Utilización', f: 'utilizacion_pct', prog: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.flotilla, 'flotilla', false)}
      <div class="lg-chart-grid">${this._chart('lg-chart-flotilla', 'Utilización por Vehículo')}</div>`;
  },

  _pOperadores() {
    return `${this._roleBar()}${this._header('Operadores y Conductores', 'Licencias · certificaciones · calificación · disponibilidad')}
      ${this._filters()}
      ${this._table('Conductores', [
        { l: 'Nombre', f: 'nombre' }, { l: 'Licencia', f: 'licencia' }, { l: 'Vigencia', f: 'vigencia' },
        { l: 'Certificaciones', f: 'certificaciones' }, { l: 'Calificación', f: 'calificacion', num: true },
        { l: 'Viajes Mes', f: 'viajes_mes', num: true }, { l: 'Disponible', f: 'disponible', bool: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.operadores.map(o => ({ ...o, disponible: o.disponible })), 'operadores', false)}`;
  },

  _pRutas() {
    return `${this._roleBar()}${this._header('Gestión de Rutas', 'Optimización · distancia · tiempos · asignación vehículo/operador')}
      ${this._filters()}
      ${this._table('Rutas Programadas', [
        { l: 'Código', f: 'codigo', drill: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Origen', f: 'origen' },
        { l: 'Destino', f: 'destino' }, { l: 'Distancia km', f: 'distancia_km', num: true },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Tiempo est. hrs', f: 'tiempo_est_hrs', num: true },
        { l: 'Optimizada', f: 'optimizada', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.rutas.map(r => ({ ...r, optimizada: r.optimizada })), 'rutas', false)}
      <div class="lg-chart-grid">${this._chart('lg-chart-rutas', 'Mapa Calor — Frecuencia por Destino')}</div>`;
  },

  _pEmbarques() {
    const tabs = ['Todos', 'En Tránsito', 'Programados', 'Entregados', 'Pendientes'];
    const estMap = ['', 'en_transito', 'programado', 'entregado', 'pendiente'];
    const rows = estMap[this.tabIdx] ? LogisticaData.data.embarques.filter(e => e.estatus === estMap[this.tabIdx]) : LogisticaData.data.embarques;
    return `${this._roleBar()}${this._header('Programación de Embarques', 'Origen · destino · peso · costo — ciclo completo de envío',
      `<button class="lg-btn lg-btn-primary" data-action="nuevo-embarque">+ Nuevo Embarque</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Embarques', [
        { l: 'Folio', f: 'folio', drill: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Origen', f: 'origen' },
        { l: 'Destino', f: 'destino' }, { l: 'Peso kg', f: 'peso_kg', num: true },
        { l: 'Bultos', f: 'bultos', num: true }, { l: 'Costo Est.', f: 'costo_estimado', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'embarques')}`;
  },

  _pEntregas() {
    const tabs = ['Todas', 'Entregadas', 'En Tránsito', 'Pendientes'];
    const estMap = ['', 'entregada', 'en_transito', 'pendiente'];
    const rows = estMap[this.tabIdx] ? LogisticaData.data.entregas.filter(e => e.estatus === estMap[this.tabIdx]) : LogisticaData.data.entregas;
    return `${this._roleBar()}${this._header('Gestión de Entregas', 'POD digital · on-time · clientes y sucursales')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Entregas', [
        { l: 'ID', f: 'id' }, { l: 'Embarque', f: 'embarque_id' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Destino', f: 'destino' }, { l: 'Cliente', f: 'cliente' },
        { l: 'POD', f: 'pod' }, { l: 'On Time', f: 'on_time', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.entregas.map(e => ({ ...e, on_time: e.on_time })), 'entregas', false)}`;
  },

  _pGps() {
    const activos = LogisticaData.data.embarques.filter(e => ['en_transito', 'programado'].includes(e.estatus));
    const embId = activos[0]?.id;
    return `${this._roleBar()}${this._header('Seguimiento GPS', 'Tracking en vivo · geocercas · alertas de velocidad y desvío',
      `<button class="lg-btn lg-btn-primary" data-action="simular-gps" data-id="${embId || ''}">▶ Simular GPS en Vivo</button>`)}
      ${this._alerts()}
      <div class="lg-card"><div class="lg-card-head"><span>Mapa de Posiciones — lg-map</span><span style="font-size:12px;color:var(--lg-muted)">${LogisticaData.data.tracking_gps.length} puntos</span></div>
        <div class="lg-card-body">${this._mapGPS()}</div></div>
      ${this._filters()}
      ${this._table('Tracking GPS', [
        { l: 'ID', f: 'id' }, { l: 'Embarque', f: 'embarque_id' }, { l: 'Vehículo', f: 'vehiculo_id' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Lat', f: 'lat', num: true, numFmt: 4 }, { l: 'Lng', f: 'lng', num: true, numFmt: 4 },
        { l: 'Vel. km/h', f: 'velocidad_kmh', num: true }, { l: 'Combustible %', f: 'combustible_pct', num: true },
        { l: 'Geocerca', f: 'geocerca' }, { l: 'Alerta', f: 'alerta', bool: true }
      ], LogisticaData.data.tracking_gps.map(g => ({ ...g, alerta: g.alerta })), 'tracking_gps')}`;
  },

  _pInternacional() {
    return `${this._roleBar()}${this._header('Comercio Internacional', 'Importación · exportación · pedimentos · incoterms')}
      ${this._filters()}
      ${this._table('Operaciones Internacionales', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'País', f: 'pais' },
        { l: 'Pedimento', f: 'pedimento' }, { l: 'Incoterm', f: 'incoterm' },
        { l: 'Arancel', f: 'arancel', money: true, num: true }, { l: 'Agente', f: 'agente' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.comercio_internacional, 'comercio_internacional', false)}`;
  },

  _pContenedores() {
    return `${this._roleBar()}${this._header('Gestión de Contenedores', '20DC · 40HC · demoras · costos por día')}
      ${this._filters()}
      ${this._table('Contenedores', [
        { l: 'Número', f: 'numero' }, { l: 'Tipo', f: 'tipo' }, { l: 'Ubicación', f: 'ubicacion' },
        { l: 'Costo/día', f: 'costo_dia', money: true, num: true }, { l: 'Días', f: 'dias', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.contenedores, 'contenedores', false)}`;
  },

  _pCostos() {
    return `${this._roleBar()}${this._header('Costos Logísticos', 'Combustible · casetas · flete · seguro · operador')}
      <div class="lg-chart-grid">${this._chart('lg-chart-costos', 'Tendencia de Costos')}</div>
      ${this._filters()}
      ${this._table('Desglose por Embarque', [
        { l: 'ID', f: 'id' }, { l: 'Embarque', f: 'embarque_id' }, { l: 'Periodo', f: 'periodo' },
        { l: 'Combustible', f: 'combustible', money: true, num: true }, { l: 'Casetas', f: 'casetas', money: true, num: true },
        { l: 'Flete', f: 'flete', money: true, num: true }, { l: 'Seguro', f: 'seguro', money: true, num: true },
        { l: 'Operador', f: 'operador', money: true, num: true }, { l: 'Total', f: 'total', money: true, num: true }
      ], LogisticaData.data.costos_logisticos, 'costos_logisticos', false)}`;
  },

  _pMantenimiento() {
    return `${this._roleBar()}${this._header('Mantenimiento de Flotilla', 'Preventivo · correctivo · talleres · garantías')}
      ${this._alerts()}${this._filters()}
      ${this._table('Órdenes de Mantenimiento', [
        { l: 'ID', f: 'id' }, { l: 'Vehículo', f: 'vehiculo_id' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Taller', f: 'taller' }, { l: 'Fecha', f: 'fecha' }, { l: 'Costo', f: 'costo', money: true, num: true },
        { l: 'Garantía', f: 'garantia', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.mantenimiento_flotilla.map(m => ({ ...m, garantia: m.garantia })), 'mantenimiento_flotilla', false)}`;
  },

  _pCombustible() {
    return `${this._roleBar()}${this._header('Gestión de Combustible', 'Cargas · rendimiento km/l · tarjetas corporativas')}
      ${this._filters()}
      ${this._table('Consumo de Combustible', [
        { l: 'ID', f: 'id' }, { l: 'Vehículo', f: 'vehiculo_id' }, { l: 'Placa', f: 'placa' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Litros', f: 'litros', num: true }, { l: 'Costo', f: 'costo', money: true, num: true },
        { l: 'Rend. km/l', f: 'rendimiento_km_l', num: true }, { l: 'Tarjeta', f: 'tarjeta' }, { l: 'Ruta', f: 'ruta' }
      ], LogisticaData.data.combustible, 'combustible', false)}`;
  },

  _pIncidencias() {
    const tabs = ['Todas', 'Abiertas', 'En Proceso', 'Cerradas'];
    const estMap = ['', 'abierta', 'en_proceso', 'cerrada'];
    const rows = estMap[this.tabIdx] ? LogisticaData.data.incidencias.filter(i => i.estatus === estMap[this.tabIdx]) : LogisticaData.data.incidencias;
    return `${this._roleBar()}${this._header('Incidencias Logísticas', 'Retrasos · daños · geocercas — acciones correctivas',
      `<button class="lg-btn lg-btn-primary" data-action="nueva-incidencia">+ Nueva Incidencia</button>`)}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Registro de Incidencias', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Embarque', f: 'embarque_id' }, { l: 'Descripción', f: 'descripcion' },
        { l: 'Severidad', f: 'severidad', badge: true }, { l: 'Acción', f: 'accion_correctiva' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'incidencias', false)}`;
  },

  _pDevoluciones() {
    return `${this._roleBar()}${this._header('Devoluciones (Reverse Logistics)', 'Cliente · proveedor · reingreso a inventario')}
      ${this._filters()}
      ${this._table('Reverse Logistics', [
        { l: 'ID', f: 'id' }, { l: 'Solicitud', f: 'solicitud' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Origen', f: 'origen' }, { l: 'Motivo', f: 'motivo' },
        { l: 'Reingreso', f: 'reingreso' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.devoluciones_reverse, 'devoluciones_reverse', false)}`;
  },

  _pSla() {
    return `${this._roleBar()}${this._header('SLA y Nivel de Servicio', 'OTIF · fill rate · lead time · ciclo logístico')}
      <div class="lg-chart-grid">${this._chart('lg-chart-otif', 'OTIF por Periodo')}</div>
      ${this._filters()}
      ${this._table('Indicadores de Servicio', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Entregas Tot.', f: 'entregas_totales', num: true },
        { l: 'A Tiempo', f: 'entregas_tiempo', num: true }, { l: 'OTIF %', f: 'otif_pct', pct: true, num: true },
        { l: 'Fill Rate %', f: 'fill_rate_pct', pct: true, num: true }, { l: 'Lead Time días', f: 'lead_time_dias', num: true },
        { l: 'Ciclo días', f: 'ciclo_dias', num: true }
      ], LogisticaData.data.sla_servicio, 'sla_servicio', false)}`;
  },

  _pProveedores() {
    return `${this._roleBar()}${this._header('Proveedores Logísticos', '3PL · 4PL · paquetería · agentes aduanales')}
      ${this._filters()}
      ${this._table('Red de Proveedores', [
        { l: 'ID', f: 'id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Servicios', f: 'servicios' }, { l: 'Calificación', f: 'calificacion', num: true },
        { l: 'Contrato Vigente', f: 'contrato_vigente', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.proveedores_logisticos.map(p => ({ ...p, contrato_vigente: p.contrato_vigente })), 'proveedores_logisticos', false)}`;
  },

  _pKpis() {
    const k = LogisticaData.getKpis();
    return `${this._roleBar()}${this._header('KPI Logísticos', 'OTIF · costos · flotilla · productividad · incidencias')}
      ${this._kpis([
        { label: 'Costo Total', value: LogisticaData._fmt(k.costo_logistico_total), cls: 'ok' },
        { label: 'OTIF', value: LogisticaData._pct(k.otif), cls: k.otif >= 95 ? 'ok' : 'warn' },
        { label: 'Fill Rate', value: LogisticaData._pct(k.fill_rate), cls: 'ok' },
        { label: 'Lead Time', value: k.lead_time.toFixed(1) + ' días' },
        { label: 'Util. Flotilla', value: LogisticaData._pct(k.utilizacion_flotilla) },
        { label: 'Costo / km', value: LogisticaData._fmt(k.costo_por_km) },
        { label: 'Costo / Entrega', value: LogisticaData._fmt(k.costo_por_entrega) },
        { label: 'Vehículos Operativos', value: k.vehiculos_operativos, cls: 'ok' },
        { label: 'Productividad', value: k.productividad + ' emb/mes' },
        { label: 'Incidencias', value: k.incidencias_abiertas, cls: k.incidencias_abiertas ? 'alert' : 'ok' }
      ])}
      <div class="lg-chart-grid">
        ${this._chart('lg-chart-kpi', 'Dashboard KPI Logística')}
        ${this._chart('lg-chart-otif', 'OTIF — Tendencia')}
        ${this._chart('lg-chart-flotilla', 'Utilización Flotilla')}
        ${this._chart('lg-chart-rutas', 'Mapa Calor Rutas')}
        ${this._chart('lg-chart-costos', 'Tendencia Costos')}
      </div>`;
  },

  _pBi() {
    const embEst = LogisticaData.getEmbarquesPorEstatus();
    return `${this._roleBar()}${this._header('Business Intelligence', 'Análisis ejecutivo SCM/TM · forecast · mapas de calor')}
      <div class="lg-chart-grid">
        ${this._chart('lg-chart-bi', 'Tendencia Costos y Forecast')}
        ${this._chart('lg-chart-embarques', 'Embarques por Estatus')}
        ${this._chart('lg-chart-otif', 'OTIF Histórico')}
        ${this._chart('lg-chart-flotilla', 'Utilización Flotilla')}
        ${this._chart('lg-chart-rutas', 'Mapa Calor — Destinos')}
      </div>
      ${this._table('Resumen Embarques por Estatus', [
        { l: 'Estatus', f: 'estatus', badge: true }, { l: 'Cantidad', f: 'cantidad', num: true }
      ], embEst, null, false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Embarques especiales · gastos extraordinarios — flujo multinivel')}
      ${this._filters()}
      ${this._table('Pendientes y Aprobadas', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Nivel', f: 'nivel', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], LogisticaData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'Operativos y ejecutivos — exportación PDF, Excel, CSV')}
      <div class="lg-card"><div class="lg-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Embarques por Periodo', 'Entregas OTIF', 'Costos Logísticos', 'Flotilla y Combustible', 'Rutas y GPS', 'Incidencias', 'SLA Consolidado', 'Ejecutivo SCM/TM'].map(r =>
          `<button class="lg-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="lg-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Trazabilidad total — quién, qué, cuándo, por qué')}
      ${this._filters()}
      ${this._table('Bitácora de Operaciones', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], LogisticaData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], LogisticaData.data.auditoria, 'auditoria', false)}`;
  },

  _pConfig() {
    const c = LogisticaData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Políticas SCM/TM · SLA · geocercas · integraciones ERP')}
      <div class="lg-card"><div class="lg-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'incoterms', 'tipos_transporte'].includes(k)).map(([k, v]) =>
          `<div class="lg-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--lg-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--lg-primary)">Tipos de Transporte</h4>
        <p style="font-size:13px">${(c.tipos_transporte || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--lg-primary)">Incoterms</h4>
        <p style="font-size:13px">${(c.incoterms || []).join(', ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--lg-primary)">Integraciones ERP</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="lg-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="lg-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.LogisticaModule = LogisticaModule;