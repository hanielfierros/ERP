/* Transporte V17 — 25 Menús · Fleet & Transportation Management · tema tr- */
const TransporteModule = {
  route: 'transporte', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {}, _gpsTimer: null,

  _subId(r) { return r === 'transporte' ? 'dashboard' : r.replace('transporte-', ''); },
  isTransporteRoute(r) { return r === 'transporte' || (r && r.startsWith('transporte-')); },

  render(route) {
    TransporteData.init();
    this._stopGps();
    this.route = route || 'transporte';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="transporte-module">
      <aside class="transporte-sidebar">${this._nav()}</aside>
      <div class="transporte-main" id="transporte-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (this.subRoute === 'gps' || this.subRoute === 'dashboard') this._startGps();
    if (window.lucide) lucide.createIcons();
  },

  _stopGps() { if (this._gpsTimer) { clearInterval(this._gpsTimer); this._gpsTimer = null; } },
  _startGps() {
    const activos = TransporteData.data.viajes.filter(v => v.estatus === 'activo');
    if (!activos.length) return;
    this._gpsTimer = setInterval(() => {
      const v = activos[Math.floor(Math.random() * activos.length)];
      TransporteData.simularGPS(v.id);
      const main = document.getElementById('transporte-main');
      if (main && (this.subRoute === 'gps' || this.subRoute === 'dashboard')) {
        const mapEl = main.querySelector('.tr-map');
        if (mapEl) mapEl.outerHTML = this._mapGPS();
      }
    }, 8000);
  },

  _nav() {
    const g = {};
    TransporteData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="transporte-sidebar-header"><h2>🚚 Transporte Fleet & TM</h2><p>${TransporteData.data?.meta?.empresa || 'El Sabor Norteño'} · V17</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="transporte-nav-group"><div class="transporte-nav-title">${gr}</div>
        ${items.map(s => `<a href="#transporte${s.id === 'dashboard' ? '' : '-' + s.id}" class="transporte-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = TransporteData.CURRENT_USER;
    return `<div class="tr-role-bar"><span>Rol:</span><select id="tr-rol">${Object.entries(TransporteData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--tr-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="tr-header"><div><h1>${t}</h1><p>${d}</p></div><div class="tr-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="tr-kpi-grid">${c.map(k => `<div class="tr-kpi ${k.cls || ''}"><div class="tr-kpi-label">${k.label}</div><div class="tr-kpi-value">${k.value}</div>${k.sub ? `<div class="tr-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },
  _badge(s) {
    const m = {
      activo: 'green', vigente: 'green', aprobada: 'green', aprobado: 'green', autorizada: 'green', registrada: 'green',
      completado: 'green', completada: 'green', finalizado: 'green', entregado: 'green', cobrada: 'green', emitida: 'green',
      liberado: 'green', instalada: 'green', atendida: 'green', operativo: 'green', activa: 'amber',
      pendiente: 'yellow', programado: 'blue', programada: 'blue', en_ruta: 'blue', en_transito: 'blue',
      en_proceso: 'blue', en_seguimiento: 'blue', en_aduana: 'blue', abierto: 'yellow', por_vencer: 'yellow',
      reemplazo_pendiente: 'yellow', mantenimiento: 'yellow', parcial: 'yellow',
      vencido: 'red', cancelada: 'red', bloqueado: 'red', alta: 'red'
    };
    return `<span class="tr-badge tr-badge-${m[s] || 'gray'}">${s || '—'}</span>`;
  },
  _prog(pct) { const cls = pct >= 100 ? 'alert' : pct >= 90 ? 'warn' : 'ok'; return `<div class="tr-progress"><div class="tr-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = TransporteData.data.meta.months;
    return `<div class="tr-filters">
      <div class="tr-filter"><label>Buscar</label><input class="tr-fi" data-f="search" value="${f.search}"></div>
      <div class="tr-filter"><label>Periodo</label><select class="tr-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="tr-filter"><label>Estatus</label><select class="tr-fi" data-f="estatus">${['Todos','activo','programado','finalizado','completada','en_ruta','pendiente','aprobado','operativo','vigente','por_vencer','vencido','en_proceso','abierto','en_transito','en_aduana','liberado','emitida','cobrada','instalada','reemplazo_pendiente','mantenimiento'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = TransporteData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = TransporteData.paginate(filtered, this.page, this.pageSize);
    return `<div class="tr-card"><div class="tr-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--tr-muted)">${total} registros</span></div>
      <div class="tr-table-wrap"><table class="tr-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.alerta || r.retraso || r.alerta_rendimiento ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = TransporteData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = TransporteData._pct(v);
        if (c.numFmt) v = TransporteData._num(v, c.numFmt === true ? 2 : c.numFmt);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.bool) v = v ? 'Sí' : 'No';
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--tr-primary);font-weight:600">${c.money ? TransporteData._fmt(r[c.f]) : r[c.f]}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>
        ${coll === 'viajes' && r.estatus === 'programado' ? `<button class="tr-btn tr-btn-sm tr-btn-primary" data-act="iniciar-viaje" data-id="${r.id}">Iniciar</button>` : ''}
        ${coll === 'viajes' && r.estatus === 'activo' ? `<button class="tr-btn tr-btn-sm tr-btn-primary" data-act="finalizar-viaje" data-id="${r.id}">Finalizar</button>` : ''}
        ${coll === 'viajes' && ['activo', 'programado'].includes(r.estatus) ? `<button class="tr-btn tr-btn-sm" data-act="simular-gps" data-id="${r.id}">GPS</button>` : ''}
        ${coll === 'tracking_gps' ? `<button class="tr-btn tr-btn-sm" data-act="simular-gps" data-id="${r.viaje_id}">Simular</button>` : ''}
        ${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="tr-btn tr-btn-sm tr-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}
      </td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="tr-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="tr-btn tr-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="tr-btn tr-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="tr-chart-box"><h3>${title}</h3><div class="tr-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="tr-tabs">${labels.map((l, i) => `<div class="tr-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = TransporteData.data.alertas || [];
    return a.length ? a.slice(0, 6).map(x => `<div class="tr-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _mapGPS(pins) {
    const gps = pins || TransporteData.data.tracking_gps || [];
    if (!gps.length) return `<div class="tr-map" style="display:flex;align-items:center;justify-content:center;color:var(--tr-muted)">Sin posiciones GPS — use Simular GPS</div>`;
    const lats = gps.map(g => g.lat), lngs = gps.map(g => g.lng);
    const minLat = Math.min(...lats) - 0.15, maxLat = Math.max(...lats) + 0.15;
    const minLng = Math.min(...lngs) - 0.15, maxLng = Math.max(...lngs) + 0.15;
    return `<div class="tr-map">${gps.slice(0, 28).map(g => {
      const left = ((g.lng - minLng) / (maxLng - minLng)) * 88 + 6;
      const top = 92 - ((g.lat - minLat) / (maxLat - minLat)) * 78;
      const pinCls = g.alerta ? 'tr-map-pin alert' : 'tr-map-pin';
      return `<div class="${pinCls}" style="left:${left}%;top:${top}%${g.alerta ? ';background:#dc2626' : ''}" title="${g.viaje_id} · ${g.velocidad_kmh} km/h"></div>
        <div class="tr-map-label" style="left:${left}%;top:${top}%">${g.viaje_id}</div>`;
    }).join('')}</div>`;
  },

  _drillBanner(label) {
    return `<div class="tr-alert-box" style="display:flex;justify-content:space-between;align-items:center"><span>Drill-down: <strong>${label}</strong></span><button class="tr-btn tr-btn-sm" data-act="clear-drill">✕ Cerrar</button></div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), flota: () => this._pFlota(), conductores: () => this._pConductores(),
      viajes: () => this._pViajes(), rutas: () => this._pRutas(), personal: () => this._pPersonal(),
      carga: () => this._pCarga(), entregas: () => this._pEntregas(), recolecciones: () => this._pRecolecciones(),
      gps: () => this._pGps(), combustible: () => this._pCombustible(), mantenimiento: () => this._pMantenimiento(),
      neumaticos: () => this._pNeumaticos(), documental: () => this._pDocumental(), seguridad: () => this._pSeguridad(),
      costos: () => this._pCostos(), facturacion: () => this._pFacturacion(), 'por-proyecto': () => this._pProyecto(),
      internacional: () => this._pInternacional(), kpis: () => this._pKpis(), bi: () => this._pBi(),
      autorizaciones: () => this._pAutorizaciones(), reportes: () => this._pReportes(), auditoria: () => this._pAuditoria(),
      config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.transporte-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'transporte' : 'transporte-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.tr-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.tr-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#tr-rol')?.addEventListener('change', e => { TransporteData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + TransporteData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('transporte-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración?')) { TransporteData.reset(); this.render(this.route); } return; }
    if (act === 'nuevo-viaje') return this._modalViaje();
    if (act === 'cargar-combustible') return this._modalCombustible();
    if (act === 'nueva-incidencia') return this._modalIncidencia();
    if (act === 'iniciar-viaje') { const r = TransporteData.iniciarViaje(ds.id); Notifications?.toast?.(r.error || 'Viaje iniciado — GPS activo'); this._refresh(); }
    if (act === 'finalizar-viaje') { const r = TransporteData.finalizarViaje(ds.id); Notifications?.toast?.(r.error || 'Entrega completada — KPIs actualizados'); this._refresh(); }
    if (act === 'simular-gps') { const r = TransporteData.simularGPS(ds.id); Notifications?.toast?.(r.error || `GPS: ${r.lat?.toFixed(4)}, ${r.lng?.toFixed(4)}`); this._refresh(); }
    if (act === 'aprobar-aut') { const r = TransporteData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalViaje() {
    const vehs = TransporteData.data.flota.filter(v => v.estatus === 'operativo' && !v.asignado_a);
    const cons = TransporteData.data.conductores.filter(c => c.disponible);
    const rutas = TransporteData.data.rutas.slice(0, 15);
    const ov = document.createElement('div'); ov.className = 'tr-modal-overlay';
    ov.innerHTML = `<div class="tr-modal"><div class="tr-modal-head"><h2>Asignar Viaje</h2><button class="tr-btn tr-btn-sm" id="cx">✕</button></div>
      <div class="tr-modal-body">
        <div class="tr-form-group"><label>Origen</label><input id="mv-origen" value="Culiacán"></div>
        <div class="tr-form-group"><label>Destino</label><input id="mv-destino" placeholder="Ej. Monterrey"></div>
        <div class="tr-form-group"><label>Ruta</label><select id="mv-ruta"><option value="">— Sin ruta —</option>${rutas.map(r => `<option value="${r.id}" data-km="${r.distancia_km}">${r.origen} → ${r.destino}</option>`).join('')}</select></div>
        <div class="tr-form-group"><label>Vehículo</label><select id="mv-veh">${vehs.map(v => `<option value="${v.id}">${v.placa} — ${v.tipo}</option>`).join('')}</select></div>
        <div class="tr-form-group"><label>Conductor</label><select id="mv-con">${cons.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('')}</select></div>
        <div class="tr-form-group"><label>Peso kg</label><input type="number" id="mv-peso" value="1200"></div>
        <div class="tr-form-group"><label>Costo estimado</label><input type="number" id="mv-costo" value="28000"></div>
        <p style="font-size:12px;color:var(--tr-muted)">Valida disponibilidad de vehículo y conductor en tiempo real.</p>
      </div><div class="tr-modal-foot"><button class="tr-btn" id="cc">Cancelar</button><button class="tr-btn tr-btn-primary" id="cs">Asignar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const rutaSel = ov.querySelector('#mv-ruta');
      const rutaId = rutaSel.value;
      const ruta = rutaId ? TransporteData.data.rutas.find(r => r.id === rutaId) : null;
      const r = TransporteData.asignarViaje({
        origen: ov.querySelector('#mv-origen').value,
        destino: ov.querySelector('#mv-destino').value || ruta?.destino,
        ruta_id: rutaId || null,
        vehiculo_id: ov.querySelector('#mv-veh').value,
        conductor_id: ov.querySelector('#mv-con').value,
        distancia_km: ruta?.distancia_km || 0,
        peso_kg: parseFloat(ov.querySelector('#mv-peso').value) || 0,
        costo_estimado: parseFloat(ov.querySelector('#mv-costo').value) || 0
      });
      Notifications?.toast?.(r.error || 'Viaje asignado — flota y KPIs actualizados'); close(); this._refresh();
    };
  },

  _modalCombustible() {
    const vehs = TransporteData.data.flota.filter(v => v.estatus === 'operativo');
    const ov = document.createElement('div'); ov.className = 'tr-modal-overlay';
    ov.innerHTML = `<div class="tr-modal"><div class="tr-modal-head"><h2>Registrar Carga de Combustible</h2><button class="tr-btn tr-btn-sm" id="cx">✕</button></div>
      <div class="tr-modal-body">
        <div class="tr-form-group"><label>Vehículo</label><select id="mc-veh">${vehs.map(v => `<option value="${v.id}">${v.placa}</option>`).join('')}</select></div>
        <div class="tr-form-group"><label>Litros</label><input type="number" id="mc-litros" value="180"></div>
        <div class="tr-form-group"><label>Estación</label><input id="mc-estacion" value="Pemex Culiacán"></div>
        <div class="tr-form-group"><label>Tarjeta</label><input id="mc-tarjeta" value="TC-FLT-001"></div>
      </div><div class="tr-modal-foot"><button class="tr-btn" id="cc">Cancelar</button><button class="tr-btn tr-btn-primary" id="cs">Registrar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = TransporteData.registrarCombustible({
        vehiculo_id: ov.querySelector('#mc-veh').value,
        litros: parseFloat(ov.querySelector('#mc-litros').value) || 0,
        estacion: ov.querySelector('#mc-estacion').value,
        tarjeta: ov.querySelector('#mc-tarjeta').value
      });
      Notifications?.toast?.(r.error || 'Combustible registrado — costos actualizados'); close(); this._refresh();
    };
  },

  _modalIncidencia() {
    const viajes = TransporteData.data.viajes.filter(v => v.estatus !== 'finalizado').slice(0, 12);
    const ov = document.createElement('div'); ov.className = 'tr-modal-overlay';
    ov.innerHTML = `<div class="tr-modal"><div class="tr-modal-head"><h2>Reporte de Seguridad</h2><button class="tr-btn tr-btn-sm" id="cx">✕</button></div>
      <div class="tr-modal-body">
        <div class="tr-form-group"><label>Tipo</label><select id="mi-tipo"><option>Incidente</option><option>Accidente</option><option>Reporte Seguridad</option></select></div>
        <div class="tr-form-group"><label>Vehículo</label><select id="mi-veh">${TransporteData.data.flota.map(v => `<option value="${v.id}">${v.placa}</option>`).join('')}</select></div>
        <div class="tr-form-group"><label>Conductor</label><select id="mi-con">${TransporteData.data.conductores.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('')}</select></div>
        <div class="tr-form-group"><label>Descripción</label><textarea id="mi-desc" rows="3"></textarea></div>
        <div class="tr-form-group"><label>Acción correctiva</label><input id="mi-accion"></div>
      </div><div class="tr-modal-foot"><button class="tr-btn" id="cc">Cancelar</button><button class="tr-btn tr-btn-primary" id="cs">Registrar</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = TransporteData.registrarIncidenciaSeguridad({
        tipo: ov.querySelector('#mi-tipo').value,
        vehiculo_id: ov.querySelector('#mi-veh').value,
        conductor_id: ov.querySelector('#mi-con').value,
        descripcion: ov.querySelector('#mi-desc').value,
        accion_correctiva: ov.querySelector('#mi-accion').value
      });
      Notifications?.toast?.(r.error || 'Incidencia registrada'); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const d = TransporteData.data;
    const tend = TransporteData.getTendenciaCostos();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const viaEst = TransporteData.getViajesPorEstatus();
    const comb = TransporteData.getConsumoCombustible();
    const flot = d.flota.filter(v => v.estatus === 'operativo');
    const k = TransporteData.getKpis();
    const cfgs = {
      'tr-chart-costos': { type: 'line', labels: months, data: tend.map(c => c.costo), label: 'Costo Transporte', color: '#d97706' },
      'tr-chart-ingresos': { type: 'line', labels: months, data: tend.map(c => c.ingreso), label: 'Ingresos', color: '#059669' },
      'tr-chart-viajes': { type: 'doughnut', labels: viaEst.map(e => e.estatus), data: viaEst.map(e => e.cantidad), colors: ['#d97706', '#f59e0b', '#b45309', '#059669', '#dc2626', '#fde68a'] },
      'tr-chart-flota': { type: 'bar', labels: flot.map(v => v.placa), data: flot.map(v => v.utilizacion_pct), label: 'Utilización %', color: '#b45309' },
      'tr-chart-combustible': { type: 'bar', labels: comb.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4)), data: comb.map(c => c.litros), label: 'Litros', color: '#d97706' },
      'tr-chart-kpi': { type: 'bar', labels: ['Util.Flota', 'Cumplim.', 'Disp.', 'Rentab.'], data: [k.utilizacion_flota, k.cumplimiento_entregas, k.disponibilidad_flota, k.rentabilidad], color: '#d97706' },
      'tr-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Costo Real', data: tend.map(c => c.costo), color: '#d97706' },
        { label: 'Forecast', data: tend.map(c => Math.round(c.costo * 1.05)), color: '#b45309' },
        { label: 'Ingreso', data: tend.map(c => c.ingreso), color: '#059669' }
      ]}
    };
    document.querySelectorAll('.tr-chart-canvas canvas').forEach(cv => {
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

  /* ── 25 PANELES ── */
  _pDashboard() {
    const k = TransporteData.getKpis();
    const activo = TransporteData.data.viajes.find(v => v.estatus === 'activo');
    return `${this._roleBar()}${this._header('Dashboard de Transporte', 'Fleet & TM — viajes · GPS · combustible · entregas en tiempo real',
      `<button class="tr-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="tr-btn tr-btn-primary" data-action="nuevo-viaje">+ Viaje</button>
       <button class="tr-btn tr-btn-primary" data-action="cargar-combustible">+ Combustible</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Utilización Flota', value: TransporteData._pct(k.utilizacion_flota), cls: k.utilizacion_flota >= 85 ? 'warn' : 'ok' },
        { label: 'Cumplimiento Entregas', value: TransporteData._pct(k.cumplimiento_entregas), cls: k.cumplimiento_entregas >= 92 ? 'ok' : 'warn' },
        { label: 'Costo / km', value: TransporteData._fmt(k.costo_por_km) },
        { label: 'Consumo Combustible', value: TransporteData._num(k.consumo_combustible, 0) + ' L', sub: '12 meses' },
        { label: 'Disponibilidad Flota', value: TransporteData._pct(k.disponibilidad_flota), cls: 'ok' },
        { label: 'Accidentabilidad', value: k.accidentabilidad, cls: k.accidentabilidad ? 'alert' : 'ok' },
        { label: 'Rentabilidad', value: TransporteData._pct(k.rentabilidad), cls: k.rentabilidad >= 15 ? 'ok' : 'warn' },
        { label: 'Viajes Activos', value: k.viajes_activos, cls: k.viajes_activos ? 'warn' : 'ok' },
        { label: 'Alertas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' }
      ])}
      <div class="tr-card"><div class="tr-card-head"><span>Mapa GPS — Flota en Ruta (auto-refresh 8s)</span>
        ${activo ? `<button class="tr-btn tr-btn-sm" data-act="simular-gps" data-id="${activo.id}">▶ Simular</button>` : ''}</div>
        <div class="tr-card-body">${this._mapGPS()}</div></div>
      <div class="tr-chart-grid">
        ${this._chart('tr-chart-costos', 'Tendencia Costos')}
        ${this._chart('tr-chart-viajes', 'Viajes por Estatus')}
        ${this._chart('tr-chart-flota', 'Utilización de Flota')}
        ${this._chart('tr-chart-combustible', 'Consumo Combustible')}
      </div>`;
  },

  _pFlota() {
    let rows = TransporteData.data.flota;
    if (this.drillDown?.table === 'flota') {
      const v = rows.find(x => x.id === this.drillDown.id);
      if (v) {
        const viajes = TransporteData.data.viajes.filter(x => x.vehiculo_id === v.id);
        const mnt = TransporteData.data.mantenimiento.filter(x => x.vehiculo_id === v.id);
        return `${this._roleBar()}${this._drillBanner(v.placa + ' — ' + v.tipo)}
          ${this._kpis([{ label: 'Utilización', value: TransporteData._pct(v.utilizacion_pct) }, { label: 'Odómetro', value: TransporteData._num(v.km_odometro, 0) + ' km' }, { label: 'Viajes', value: viajes.length }])}
          ${this._table('Historial de Viajes', [{ l: 'Folio', f: 'folio' }, { l: 'Fecha', f: 'fecha' }, { l: 'Ruta', f: 'destino' }, { l: 'Estatus', f: 'estatus', badge: true }], viajes, null, false)}
          ${this._table('Mantenimientos', [{ l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Costo', f: 'costo', money: true }], mnt, null, false)}`;
      }
    }
    return `${this._roleBar()}${this._header('Flota Vehicular', 'Catálogo · altas · asignaciones · historial · documentación')}
      ${this._alerts()}${this._filters()}
      ${this._table('Vehículos', [
        { l: 'Placa', f: 'placa', drill: true }, { l: 'Tipo', f: 'tipo' }, { l: 'Marca', f: 'marca' },
        { l: 'Modelo', f: 'modelo' }, { l: 'Cap. kg', f: 'capacidad_kg', num: true },
        { l: 'Odómetro', f: 'km_odometro', num: true }, { l: 'Rend. km/l', f: 'rendimiento_km_l', num: true },
        { l: 'Utilización', f: 'utilizacion_pct', prog: true }, { l: 'Asignado', f: 'asignado_a' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'flota', false)}
      <div class="tr-chart-grid">${this._chart('tr-chart-flota', 'Utilización por Vehículo')}</div>`;
  },

  _pConductores() {
    const tabs = ['Conductores', 'Evaluaciones', 'Capacitación'];
    if (this.tabIdx === 1) {
      return `${this._roleBar()}${this._header('Evaluaciones de Conductores', 'Desempeño trimestral y calificación')}
        ${this._tabs(tabs)}${this._filters()}
        ${this._table('Evaluaciones', [
          { l: 'Conductor', f: 'conductor_id' }, { l: 'Fecha', f: 'fecha' }, { l: 'Tipo', f: 'tipo' },
          { l: 'Puntaje', f: 'puntaje', num: true }, { l: 'Capacitación', f: 'capacitacion' }, { l: 'Estatus', f: 'estatus', badge: true }
        ], TransporteData.data.evaluaciones_conductor, null, false)}`;
    }
    if (this.tabIdx === 2) {
      const caps = TransporteData.data.conductores.map(c => ({ id: c.id, nombre: c.nombre, curso: c.certificaciones, vigencia: c.vigencia, estatus: 'vigente' }));
      return `${this._roleBar()}${this._header('Capacitación', 'Certificaciones y cursos obligatorios')}
        ${this._tabs(tabs)}${this._table('Capacitación', [{ l: 'Conductor', f: 'nombre' }, { l: 'Cursos', f: 'curso' }, { l: 'Vigencia Lic.', f: 'vigencia' }, { l: 'Estatus', f: 'estatus', badge: true }], caps, null, false)}`;
    }
    return `${this._roleBar()}${this._header('Conductores y Operadores', 'Licencias · certificaciones · evaluaciones · incidencias')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Conductores', [
        { l: 'Nombre', f: 'nombre' }, { l: 'Licencia', f: 'licencia' }, { l: 'Vigencia', f: 'vigencia' },
        { l: 'Certificaciones', f: 'certificaciones' }, { l: 'Calificación', f: 'calificacion', num: true },
        { l: 'Viajes Mes', f: 'viajes_mes', num: true }, { l: 'Incidencias', f: 'incidencias', num: true },
        { l: 'Disponible', f: 'disponible', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.conductores.map(c => ({ ...c, disponible: c.disponible })), 'conductores', false)}`;
  },

  _pViajes() {
    const tabs = ['Todos', 'Activos', 'Programados', 'Finalizados'];
    const estMap = ['', 'activo', 'programado', 'finalizado'];
    const rows = estMap[this.tabIdx] ? TransporteData.data.viajes.filter(v => v.estatus === estMap[this.tabIdx]) : TransporteData.data.viajes;
    return `${this._roleBar()}${this._header('Programación de Viajes', 'Solicitudes · asignación · calendario · activos y finalizados',
      `<button class="tr-btn tr-btn-primary" data-action="nuevo-viaje">+ Nuevo Viaje</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Viajes', [
        { l: 'Folio', f: 'folio', drill: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Origen', f: 'origen' },
        { l: 'Destino', f: 'destino' }, { l: 'Vehículo', f: 'vehiculo_id' }, { l: 'Conductor', f: 'conductor_id' },
        { l: 'Dist. km', f: 'distancia_km', num: true }, { l: 'Costo Est.', f: 'costo_estimado', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'viajes')}`;
  },

  _pRutas() {
    return `${this._roleBar()}${this._header('Gestión de Rutas', 'Planeación · optimización · puntos de entrega · distancias y tiempos')}
      ${this._filters()}
      ${this._table('Catálogo de Rutas', [
        { l: 'Código', f: 'codigo', drill: true }, { l: 'Fecha', f: 'fecha' }, { l: 'Origen', f: 'origen' },
        { l: 'Destino', f: 'destino' }, { l: 'Distancia km', f: 'distancia_km', num: true },
        { l: 'Puntos Entrega', f: 'puntos_entrega', num: true }, { l: 'Tiempo est. hrs', f: 'tiempo_est_hrs', num: true },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Optimizada', f: 'optimizada', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.rutas.map(r => ({ ...r, optimizada: r.optimizada })), 'rutas', false)}`;
  },

  _pPersonal() {
    return `${this._roleBar()}${this._header('Transporte de Personal', 'Rutas · empleados · horarios · asistencia · paradas e incidencias')}
      ${this._filters()}
      ${this._table('Rutas de Personal', [
        { l: 'Ruta', f: 'ruta' }, { l: 'Vehículo', f: 'vehiculo_id' }, { l: 'Conductor', f: 'conductor_id' },
        { l: 'Horario', f: 'horario' }, { l: 'Empleados', f: 'empleados', num: true },
        { l: 'Asistencia %', f: 'asistencia_pct', pct: true, num: true }, { l: 'Paradas', f: 'paradas', num: true },
        { l: 'Incidencias', f: 'incidencias', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.transporte_personal, 'transporte_personal', false)}`;
  },

  _pCarga() {
    return `${this._roleBar()}${this._header('Transporte de Carga', 'Órdenes · mercancías · peso/volumen · consolidación · manifiestos')}
      ${this._filters()}
      ${this._table('Órdenes de Transporte', [
        { l: 'Folio', f: 'folio' }, { l: 'Viaje', f: 'viaje_id' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Mercancía', f: 'mercancia' }, { l: 'Unidad', f: 'unidad_carga' },
        { l: 'Peso kg', f: 'peso_kg', num: true }, { l: 'Vol. m³', f: 'volumen_m3', num: true },
        { l: 'Consolidado', f: 'consolidado', bool: true }, { l: 'Manifiesto', f: 'manifiesto' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.ordenes_carga.map(o => ({ ...o, consolidado: o.consolidado })), 'ordenes_carga', false)}`;
  },

  _pEntregas() {
    const tabs = ['Todas', 'Completadas', 'En Ruta', 'Parciales'];
    const estMap = ['', 'completada', 'en_ruta', 'parcial'];
    const rows = estMap[this.tabIdx] ? TransporteData.data.entregas.filter(e => e.estatus === estMap[this.tabIdx]) : TransporteData.data.entregas;
    return `${this._roleBar()}${this._header('Entregas y Distribución', 'Programadas · en ruta · completadas · evidencias POD y geolocalización')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Entregas', [
        { l: 'ID', f: 'id' }, { l: 'Viaje', f: 'viaje_id' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Destino', f: 'destino' }, { l: 'Cliente', f: 'cliente' }, { l: 'POD', f: 'pod' },
        { l: 'On Time', f: 'on_time', bool: true }, { l: 'Parcial', f: 'parcial', bool: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.entregas.map(e => ({ ...e, on_time: e.on_time, parcial: e.parcial })), 'entregas', false)}`;
  },

  _pRecolecciones() {
    const tabs = ['Todas', 'Activas', 'Completadas', 'Programadas'];
    const estMap = ['', 'activa', 'completada', 'programada'];
    const rows = estMap[this.tabIdx] ? TransporteData.data.recolecciones.filter(r => r.estatus === estMap[this.tabIdx]) : TransporteData.data.recolecciones;
    return `${this._roleBar()}${this._header('Recolecciones', 'Solicitudes · programación · activas y completadas · evidencias')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Recolecciones', [
        { l: 'Folio', f: 'folio' }, { l: 'Fecha', f: 'fecha' }, { l: 'Origen', f: 'origen' },
        { l: 'Destino', f: 'destino' }, { l: 'Tipo', f: 'tipo' }, { l: 'Evidencia', f: 'evidencia' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'recolecciones', false)}`;
  },

  _pGps() {
    const activos = TransporteData.data.viajes.filter(v => v.estatus === 'activo');
    const viaId = activos[0]?.id;
    return `${this._roleBar()}${this._header('Monitoreo GPS', 'Ubicación en tiempo real · geocercas · alertas · desviaciones y detenciones',
      `<button class="tr-btn tr-btn-primary" data-act="simular-gps" data-id="${viaId || ''}">▶ Simular GPS en Vivo</button>`)}
      ${this._alerts()}
      <div class="tr-card"><div class="tr-card-head"><span>Mapa de Posiciones — auto-refresh 8s</span><span style="font-size:12px;color:var(--tr-muted)">${TransporteData.data.tracking_gps.length} puntos</span></div>
        <div class="tr-card-body">${this._mapGPS()}</div></div>
      ${this._filters()}
      ${this._table('Historial GPS', [
        { l: 'ID', f: 'id' }, { l: 'Viaje', f: 'viaje_id' }, { l: 'Vehículo', f: 'vehiculo_id' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Lat', f: 'lat', num: true, numFmt: 4 }, { l: 'Lng', f: 'lng', num: true, numFmt: 4 },
        { l: 'Vel. km/h', f: 'velocidad_kmh', num: true }, { l: 'Combustible %', f: 'combustible_pct', num: true },
        { l: 'Detención min', f: 'detencion_min', num: true }, { l: 'Geocerca', f: 'geocerca' }, { l: 'Alerta', f: 'alerta', bool: true }
      ], TransporteData.data.tracking_gps.map(g => ({ ...g, alerta: g.alerta })), 'tracking_gps')}`;
  },

  _pCombustible() {
    return `${this._roleBar()}${this._header('Control de Combustible', 'Cargas · consumo por vehículo/ruta · rendimiento · tarjetas y estaciones',
      `<button class="tr-btn tr-btn-primary" data-action="cargar-combustible">+ Registrar Carga</button>`)}
      ${this._alerts()}${this._filters()}
      ${this._table('Cargas de Combustible', [
        { l: 'ID', f: 'id' }, { l: 'Vehículo', f: 'vehiculo_id' }, { l: 'Placa', f: 'placa' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Litros', f: 'litros', num: true }, { l: 'Costo', f: 'costo', money: true, num: true },
        { l: 'Rend. km/l', f: 'rendimiento_km_l', num: true }, { l: 'Tarjeta', f: 'tarjeta' }, { l: 'Estación', f: 'estacion' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.cargas_combustible, 'cargas_combustible', false)}
      <div class="tr-chart-grid">${this._chart('tr-chart-combustible', 'Consumo Mensual (Litros)')}</div>`;
  },

  _pMantenimiento() {
    return `${this._roleBar()}${this._header('Mantenimiento Vehicular', 'Preventivo · correctivo · talleres · refacciones · costos')}
      ${this._alerts()}${this._filters()}
      ${this._table('Órdenes de Servicio', [
        { l: 'ID', f: 'id' }, { l: 'Vehículo', f: 'vehiculo_id' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Taller', f: 'taller' }, { l: 'Fecha', f: 'fecha' }, { l: 'Km', f: 'km', num: true },
        { l: 'Refacciones', f: 'refacciones' }, { l: 'Costo', f: 'costo', money: true, num: true },
        { l: 'Garantía', f: 'garantia', bool: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.mantenimiento.map(m => ({ ...m, garantia: m.garantia })), 'mantenimiento', false)}`;
  },

  _pNeumaticos() {
    return `${this._roleBar()}${this._header('Neumáticos y Llantas', 'Inventario · instalaciones · rotaciones · desgaste · reemplazos')}
      ${this._filters()}
      ${this._table('Inventario de Llantas', [
        { l: 'Serie', f: 'serie' }, { l: 'Marca', f: 'marca' }, { l: 'Medida', f: 'medida' },
        { l: 'Vehículo', f: 'vehiculo_id' }, { l: 'Posición', f: 'posicion' },
        { l: 'Desgaste %', f: 'desgaste_pct', prog: true }, { l: 'Instalación', f: 'instalacion' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.neumaticos, 'neumaticos', false)}`;
  },

  _pDocumental() {
    return `${this._roleBar()}${this._header('Control Documental', 'Tarjetas · seguros · verificaciones · permisos · alertas de vencimiento')}
      ${this._alerts()}${this._filters()}
      ${this._table('Documentación Vehicular y Conductores', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Folio', f: 'folio' },
        { l: 'Vehículo', f: 'vehiculo_id' }, { l: 'Conductor', f: 'conductor_id' },
        { l: 'Vigencia', f: 'vigencia' }, { l: 'Días', f: 'dias_vencimiento', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.documental, 'documental', false)}`;
  },

  _pSeguridad() {
    const tabs = ['Todos', 'Abiertos', 'En Seguimiento', 'Cerrados'];
    const estMap = ['', 'abierto', 'en_seguimiento', 'cerrado'];
    const rows = estMap[this.tabIdx] ? TransporteData.data.seguridad.filter(s => s.estatus === estMap[this.tabIdx]) : TransporteData.data.seguridad;
    return `${this._roleBar()}${this._header('Seguridad Operacional', 'Accidentes · incidentes · evaluación de riesgos · acciones correctivas',
      `<button class="tr-btn tr-btn-primary" data-action="nueva-incidencia">+ Reporte</button>`)}
      ${this._tabs(tabs)}${this._alerts()}${this._filters()}
      ${this._table('Registro de Seguridad', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Vehículo', f: 'vehiculo_id' }, { l: 'Conductor', f: 'conductor_id' },
        { l: 'Descripción', f: 'descripcion' }, { l: 'Severidad', f: 'severidad', badge: true },
        { l: 'Riesgo', f: 'riesgo' }, { l: 'Acción', f: 'accion_correctiva' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'seguridad', false)}`;
  },

  _pCostos() {
    return `${this._roleBar()}${this._header('Costos de Transporte', 'Por vehículo · ruta · operador · cliente · proyecto · rentabilidad')}
      <div class="tr-chart-grid">${this._chart('tr-chart-costos', 'Tendencia de Costos')}${this._chart('tr-chart-ingresos', 'Tendencia de Ingresos')}</div>
      ${this._filters()}
      ${this._table('Desglose por Viaje', [
        { l: 'ID', f: 'id' }, { l: 'Viaje', f: 'viaje_id' }, { l: 'Periodo', f: 'periodo' },
        { l: 'Combustible', f: 'combustible', money: true, num: true }, { l: 'Casetas', f: 'casetas', money: true, num: true },
        { l: 'Operador', f: 'operador', money: true, num: true }, { l: 'Mantenimiento', f: 'mantenimiento', money: true, num: true },
        { l: 'Total', f: 'total', money: true, num: true }, { l: 'Ingreso', f: 'ingreso', money: true, num: true },
        { l: 'Rentab. %', f: 'rentabilidad_pct', pct: true, num: true }
      ], TransporteData.data.costos_transporte, 'costos_transporte', false)}`;
  },

  _pFacturacion() {
    const tabs = ['Todas', 'Emitidas', 'Pendientes', 'Cobradas'];
    const estMap = ['', 'emitida', 'pendiente', 'cobrada'];
    const rows = estMap[this.tabIdx] ? TransporteData.data.facturas.filter(f => f.estatus === estMap[this.tabIdx]) : TransporteData.data.facturas;
    return `${this._roleBar()}${this._header('Facturación del Transporte', 'Servicios · tarifarios · CFDI 4.0 · cobranza — integración Facturación ERP')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Facturas de Transporte', [
        { l: 'Folio', f: 'folio' }, { l: 'Viaje', f: 'viaje_id' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Cliente', f: 'cliente' }, { l: 'Subtotal', f: 'subtotal', money: true, num: true },
        { l: 'IVA', f: 'iva', money: true, num: true }, { l: 'Total', f: 'total', money: true, num: true },
        { l: 'CFDI', f: 'cfdi' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'facturas', false)}
      ${this._table('Tarifarios Vigentes', [
        { l: 'Concepto', f: 'concepto' }, { l: 'Unidad', f: 'unidad' }, { l: 'Tarifa', f: 'tarifa', money: true, num: true },
        { l: 'Vigente', f: 'vigente', bool: true }
      ], TransporteData.data.tarifarios.map(t => ({ ...t, vigente: t.vigente })), null, false)}`;
  },

  _pProyecto() {
    return `${this._roleBar()}${this._header('Transporte por Proyecto', 'Proyectos activos · recursos · costos · entregas · rentabilidad — sync Proyectos ERP')}
      ${this._filters()}
      ${this._table('Transporte vinculado a Proyectos', [
        { l: 'Proyecto', f: 'proyecto_id' }, { l: 'Nombre', f: 'nombre' }, { l: 'Vehículos', f: 'vehiculos', num: true },
        { l: 'Conductores', f: 'conductores', num: true }, { l: 'Entregas', f: 'entregas', num: true },
        { l: 'Costo', f: 'costo_total', money: true, num: true }, { l: 'Ingreso', f: 'ingreso', money: true, num: true },
        { l: 'Rentab. %', f: 'rentabilidad_pct', pct: true, num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.transporte_proyecto, 'transporte_proyecto', false)}`;
  },

  _pInternacional() {
    return `${this._roleBar()}${this._header('Transporte Internacional', 'Importaciones · exportaciones · cruces fronterizos · aduanas · incoterms')}
      ${this._filters()}
      ${this._table('Operaciones Internacionales', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'País', f: 'pais' },
        { l: 'Frontera', f: 'frontera' }, { l: 'Pedimento', f: 'pedimento' }, { l: 'Incoterm', f: 'incoterm' },
        { l: 'Permiso', f: 'permiso' }, { l: 'Aduana', f: 'aduana' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.internacional, 'internacional', false)}`;
  },

  _pKpis() {
    const k = TransporteData.getKpis();
    return `${this._roleBar()}${this._header('KPI e Indicadores', 'Utilización · cumplimiento · costo/km · combustible · accidentabilidad · rentabilidad')}
      ${this._kpis([
        { label: 'Utilización Flota', value: TransporteData._pct(k.utilizacion_flota) },
        { label: 'Cumplimiento Entregas', value: TransporteData._pct(k.cumplimiento_entregas), cls: k.cumplimiento_entregas >= 92 ? 'ok' : 'warn' },
        { label: 'Costo / km', value: TransporteData._fmt(k.costo_por_km) },
        { label: 'Consumo Combustible', value: TransporteData._num(k.consumo_combustible, 0) + ' L' },
        { label: 'Disponibilidad Flota', value: TransporteData._pct(k.disponibilidad_flota) },
        { label: 'Accidentabilidad', value: k.accidentabilidad, cls: k.accidentabilidad ? 'alert' : 'ok' },
        { label: 'Rentabilidad', value: TransporteData._pct(k.rentabilidad), cls: 'ok' },
        { label: 'Costo Total', value: TransporteData._fmt(k.costo_total) },
        { label: 'Ingreso Total', value: TransporteData._fmt(k.ingreso_total) },
        { label: 'Conductores Disp.', value: k.conductores_disponibles, cls: 'ok' }
      ])}
      <div class="tr-chart-grid">
        ${this._chart('tr-chart-kpi', 'Dashboard KPI Transporte')}
        ${this._chart('tr-chart-flota', 'Utilización Flota')}
        ${this._chart('tr-chart-combustible', 'Consumo Combustible')}
        ${this._chart('tr-chart-costos', 'Tendencia Costos')}
        ${this._chart('tr-chart-viajes', 'Viajes por Estatus')}
      </div>`;
  },

  _pBi() {
    const viaEst = TransporteData.getViajesPorEstatus();
    return `${this._roleBar()}${this._header('Business Intelligence', 'Dashboard ejecutivo · análisis costos/rutas/combustible · forecast operacional y financiero')}
      <div class="tr-chart-grid">
        ${this._chart('tr-chart-bi', 'Forecast Operacional y Financiero')}
        ${this._chart('tr-chart-viajes', 'Viajes por Estatus')}
        ${this._chart('tr-chart-flota', 'Utilización Flota')}
        ${this._chart('tr-chart-combustible', 'Tendencia Combustible')}
        ${this._chart('tr-chart-costos', 'Tendencia Costos')}
      </div>
      ${this._table('Resumen por Estatus', [{ l: 'Estatus', f: 'estatus', badge: true }, { l: 'Cantidad', f: 'cantidad', num: true }], viaEst, null, false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Flujos multinivel — viajes especiales · gastos · mantenimientos · compras')}
      ${this._filters()}
      ${this._table('Solicitudes de Autorización', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Nivel', f: 'nivel', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], TransporteData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'Flota · viajes · rutas · combustible · mantenimiento · costos · entregas · KPI · ejecutivos')}
      <div class="tr-card"><div class="tr-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Flota Vehicular', 'Viajes por Periodo', 'Rutas y Optimización', 'Combustible y Rendimiento', 'Mantenimiento', 'Costos y Rentabilidad', 'Entregas OTIF', 'KPI Transporte', 'Ejecutivo Fleet/TM'].map(r =>
          `<button class="tr-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="tr-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Bitácora · historial · evidencias · trazabilidad · cumplimiento normativo')}
      ${this._filters()}
      ${this._table('Bitácora de Cambios', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], TransporteData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], TransporteData.data.auditoria, 'auditoria', false)}`;
  },

  _pConfig() {
    const c = TransporteData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Tipos vehículo/carga · tarifarios · geocercas · políticas · integraciones GPS/ERP')}
      <div class="tr-card"><div class="tr-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'tipos_vehiculo', 'tipos_carga', 'combustibles'].includes(k)).map(([k, v]) =>
          `<div class="tr-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--tr-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--tr-primary)">Tipos de Vehículo</h4>
        <p style="font-size:13px">${(c.tipos_vehiculo || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--tr-primary)">Tipos de Carga</h4>
        <p style="font-size:13px">${(c.tipos_carga || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--tr-primary)">Geocercas Activas</h4>
        ${TransporteData.data.geocercas.map(g => `<div class="tr-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${g.nombre}</span><span>${g.tipo} — ${g.activa ? '✓' : '—'}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--tr-primary)">Integraciones ERP</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="tr-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="tr-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.TransporteModule = TransporteModule;