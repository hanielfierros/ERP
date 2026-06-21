/* Almacenes V15 — 27 Menús · WMS · tema indigo wm- */
const AlmacenesModule = {
  route: 'almacenes', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', almacen: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'almacenes' ? 'dashboard' : r.replace('almacenes-', ''); },
  isAlmacenesRoute(r) { return r === 'almacenes' || (r && r.startsWith('almacenes-')); },

  render(route) {
    AlmacenesData.init();
    this.route = route || 'almacenes';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="almacenes-module">
      <aside class="almacenes-sidebar">${this._nav()}</aside>
      <div class="almacenes-main" id="almacenes-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    AlmacenesData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="almacenes-sidebar-header"><h2>🏭 Almacenes WMS</h2><p>${AlmacenesData.data?.meta?.empresa || 'El Sabor Norteño'} · V15</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="almacenes-nav-group"><div class="almacenes-nav-title">${gr}</div>
        ${items.map(s => `<a href="#almacenes${s.id === 'dashboard' ? '' : '-' + s.id}" class="almacenes-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = AlmacenesData.CURRENT_USER;
    return `<div class="wm-role-bar"><span>Rol:</span><select id="wm-rol">${Object.entries(AlmacenesData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--wm-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="wm-header"><div><h1>${t}</h1><p>${d}</p></div><div class="wm-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="wm-kpi-grid">${c.map(k => `<div class="wm-kpi ${k.cls || ''}"><div class="wm-kpi-label">${k.label}</div><div class="wm-kpi-value">${k.value}</div>${k.sub ? `<div class="wm-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },
  _badge(s) {
    const m = {
      activo: 'green', vigente: 'green', aprobada: 'green', aprobado: 'green', confirmada: 'green', autorizada: 'green',
      cerrada: 'gray', cerrado: 'gray', conciliado: 'green', total: 'green', completado: 'green', empacado: 'green',
      entregado: 'green', procesada: 'green', liberada: 'green', disponible: 'green', conforme: 'green', ok: 'indigo',
      recibida: 'green', sincronizado: 'indigo',
      pendiente: 'yellow', parcial: 'yellow', en_revision: 'yellow', en_proceso: 'blue', en_transito: 'blue',
      por_caducar: 'yellow', prestado: 'blue',
      bloqueado: 'red', rechazada: 'red', caducado: 'red', cancelada: 'red',
      en_mantenimiento: 'yellow'
    };
    const cls = m[s] || 'gray';
    const orange = s === 'parcial' ? ' style="background:#ffedd5;color:#9a3412"' : '';
    return cls === 'orange' || s === 'parcial'
      ? `<span class="wm-badge"${orange}>${s || '—'}</span>`
      : `<span class="wm-badge wm-badge-${cls}">${s || '—'}</span>`;
  },
  _prog(pct) { const cls = pct >= 100 ? 'alert' : pct >= 90 ? 'warn' : 'ok'; return `<div class="wm-progress"><div class="wm-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = AlmacenesData.data.meta.months, alms = AlmacenesData.data.catalogo_almacenes;
    return `<div class="wm-filters">
      <div class="wm-filter"><label>Buscar</label><input class="wm-fi" data-f="search" value="${f.search}"></div>
      <div class="wm-filter"><label>Periodo</label><select class="wm-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="wm-filter"><label>Almacén</label><select class="wm-fi" data-f="almacen"><option>Todos</option>${alms.map(a => `<option value="${a.id}" ${f.almacen === a.id ? 'selected' : ''}>${a.nombre}</option>`).join('')}</select></div>
      <div class="wm-filter"><label>Estatus</label><select class="wm-fi" data-f="estatus">${['Todos','activo','confirmada','pendiente','aprobado','en_proceso','en_transito','parcial','total','completado','empacado','entregado','conciliado','liberada','conforme','caducado','por_caducar'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = AlmacenesData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = AlmacenesData.paginate(filtered, this.page, this.pageSize);
    return `<div class="wm-card"><div class="wm-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--wm-muted)">${total} registros</span></div>
      <div class="wm-table-wrap"><table class="wm-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.alerta || r.lleno || r.requiere_aprobacion ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = AlmacenesData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = AlmacenesData._pct(v);
        if (c.numFmt) v = AlmacenesData._num(v, c.numFmt === true ? 2 : c.numFmt);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--wm-primary);font-weight:600">${c.money ? AlmacenesData._fmt(r[c.f]) : (c.sku ? r.sku : r[c.f])}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>${coll === 'ajustes' && r.estatus === 'pendiente' ? `<button class="wm-btn wm-btn-sm wm-btn-primary" data-act="aprobar-ajuste" data-id="${r.id}">Aprobar</button>` : ''}${coll === 'autorizaciones' && r.estatus === 'pendiente' ? `<button class="wm-btn wm-btn-sm wm-btn-primary" data-act="aprobar-aut" data-id="${r.id}">Aprobar</button>` : ''}</td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="wm-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="wm-btn wm-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="wm-btn wm-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="wm-chart-box"><h3>${title}</h3><div class="wm-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="wm-tabs">${labels.map((l, i) => `<div class="wm-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = AlmacenesData.data.alertas || [];
    return a.length ? a.slice(0, 5).map(x => `<div class="wm-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _mapUbicaciones(ubicaciones) {
    return `<div class="wm-map">${ubicaciones.map(u => {
      const cls = u.lleno ? 'llena' : u.ocupada ? 'ocupada' : 'libre';
      return `<div class="wm-map-cell ${cls}" title="Rack ${u.rack} · Est. ${u.estante} · Niv. ${u.nivel}${u.articulo_sku ? ' · ' + u.articulo_sku : ''}">${u.posicion}</div>`;
    }).join('')}</div>`;
  },

  _drillBanner(label) {
    return `<div class="wm-alert-box" style="display:flex;justify-content:space-between;align-items:center"><span>Drill-down: <strong>${label}</strong></span><button class="wm-btn wm-btn-sm" data-act="clear-drill">✕ Cerrar</button></div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), catalogo: () => this._pCatalogo(), ubicaciones: () => this._pUbicaciones(),
      recepcion: () => this._pRecepcion(), entradas: () => this._pEntradas(), salidas: () => this._pSalidas(),
      transferencias: () => this._pTransferencias(), existencias: () => this._pExistencias(), 'lotes-series': () => this._pLotesSeries(),
      caducidades: () => this._pCaducidades(), 'inventario-fisico': () => this._pInventarioFisico(), ajustes: () => this._pAjustes(),
      reservas: () => this._pReservas(), picking: () => this._pPicking(), packing: () => this._pPacking(),
      despachos: () => this._pDespachos(), devoluciones: () => this._pDevoluciones(), 'por-proyecto': () => this._pPorProyecto(),
      herramientas: () => this._pHerramientas(), peligrosos: () => this._pPeligrosos(), kpis: () => this._pKpis(),
      bi: () => this._pBi(), 'integracion-inventarios': () => this._pIntegracionInventarios(),
      autorizaciones: () => this._pAutorizaciones(), reportes: () => this._pReportes(), auditoria: () => this._pAuditoria(),
      config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.almacenes-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'almacenes' : 'almacenes-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.wm-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.wm-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#wm-rol')?.addEventListener('change', e => { AlmacenesData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + AlmacenesData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('almacenes-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración?')) { AlmacenesData.reset(); this.render(this.route); } return; }
    if (act === 'nueva-recepcion') return this._modalRecepcion();
    if (act === 'nuevo-picking') return this._modalPicking();
    if (act === 'aprobar-ajuste') { const r = AlmacenesData.aprobarAjuste(ds.id); Notifications?.toast?.(r.error || 'Ajuste aprobado — existencias actualizadas'); this._refresh(); }
    if (act === 'aprobar-aut') { const r = AlmacenesData.aprobarAutorizacion(ds.id); Notifications?.toast?.(r.error || 'Autorización aprobada — KPIs actualizados'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalRecepcion() {
    const arts = AlmacenesData.data.articulos;
    const alms = AlmacenesData.data.catalogo_almacenes.filter(a => a.tipo !== 'Virtual');
    const ubs = AlmacenesData.data.ubicaciones.filter(u => !u.lleno).slice(0, 20);
    const ov = document.createElement('div'); ov.className = 'wm-modal-overlay';
    ov.innerHTML = `<div class="wm-modal"><div class="wm-modal-head"><h2>Registrar Recepción</h2><button class="wm-btn wm-btn-sm" id="cx">✕</button></div>
      <div class="wm-modal-body">
        <div class="wm-form-group"><label>Artículo</label><select id="mr-art">${arts.map(a => `<option value="${a.id}">${a.sku} — ${a.nombre}</option>`).join('')}</select></div>
        <div class="wm-form-group"><label>Cantidad</label><input type="number" id="mr-qty" min="0" step="0.01"></div>
        <div class="wm-form-group"><label>Tipo</label><select id="mr-tipo"><option>Compra</option><option>Transferencia</option><option>Devolución</option></select></div>
        <div class="wm-form-group"><label>Almacén</label><select id="mr-alm">${alms.map(a => `<option value="${a.id}">${a.nombre}</option>`).join('')}</select></div>
        <div class="wm-form-group"><label>Ubicación</label><select id="mr-ub"><option value="">— Sin asignar —</option>${ubs.map(u => `<option value="${u.id}">${u.posicion}</option>`).join('')}</select></div>
        <div class="wm-form-group"><label>Origen / Referencia</label><input id="mr-origen" placeholder="OC, TRF, manual…"></div>
        <p style="font-size:12px;color:var(--wm-muted)">Actualiza entradas, movimientos físicos y existencias automáticamente.</p>
      </div><div class="wm-modal-foot"><button class="wm-btn" id="cc">Cancelar</button><button class="wm-btn wm-btn-primary" id="cs">Confirmar Recepción</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = AlmacenesData.registrarRecepcion({
        articulo_id: ov.querySelector('#mr-art').value,
        cantidad: parseFloat(ov.querySelector('#mr-qty').value) || 0,
        tipo: ov.querySelector('#mr-tipo').value,
        almacen_id: ov.querySelector('#mr-alm').value,
        ubicacion_id: ov.querySelector('#mr-ub').value || null,
        origen: ov.querySelector('#mr-origen').value || 'Manual'
      });
      Notifications?.toast?.(r.error || 'Recepción registrada — WMS actualizado'); close(); this._refresh();
    };
  },

  _modalPicking() {
    const exs = AlmacenesData.data.existencias.filter(e => e.disponible > 0);
    const ov = document.createElement('div'); ov.className = 'wm-modal-overlay';
    ov.innerHTML = `<div class="wm-modal"><div class="wm-modal-head"><h2>Nueva Orden de Picking</h2><button class="wm-btn wm-btn-sm" id="cx">✕</button></div>
      <div class="wm-modal-body">
        <div class="wm-form-group"><label>Artículo</label><select id="mp-art">${exs.map(e => `<option value="${e.articulo_id}">${e.sku} — ${e.articulo} (${AlmacenesData._num(e.disponible, 0)} disp.)</option>`).join('')}</select></div>
        <div class="wm-form-group"><label>Cantidad</label><input type="number" id="mp-qty" min="0" step="0.01"></div>
        <div class="wm-form-group"><label>Tipo</label><select id="mp-tipo"><option>Venta</option><option>Producción</option><option>Proyecto</option></select></div>
        <div class="wm-form-group"><label>Pedido / Referencia</label><input id="mp-ped" placeholder="PED-…"></div>
        <p style="font-size:12px;color:var(--wm-muted)">Genera salida de almacén y movimiento físico de picking.</p>
      </div><div class="wm-modal-foot"><button class="wm-btn" id="cc">Cancelar</button><button class="wm-btn wm-btn-primary" id="cs">Registrar Picking</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = AlmacenesData.registrarPicking({
        articulo_id: ov.querySelector('#mp-art').value,
        cantidad: parseFloat(ov.querySelector('#mp-qty').value) || 0,
        tipo: ov.querySelector('#mp-tipo').value,
        pedido: ov.querySelector('#mp-ped').value || 'MANUAL'
      });
      Notifications?.toast?.(r.error || 'Picking registrado — existencias actualizadas'); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const d = AlmacenesData.data;
    const tend = AlmacenesData.getTendenciaMovimientos();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const abc = AlmacenesData.getAbcExistencias();
    const alm = d.catalogo_almacenes.filter(a => a.tipo !== 'Virtual');
    const k = AlmacenesData.getKpis();
    const cfgs = {
      'wm-chart-ocupacion': { type: 'bar', labels: alm.map(a => a.codigo), data: alm.map(a => a.ocupacion_pct), label: 'Ocupación %', color: '#4f46e5' },
      'wm-chart-tendencia': { type: 'line', labels: months, datasets: [
        { label: 'Entradas', data: tend.map(c => c.entradas), color: '#4f46e5' },
        { label: 'Salidas', data: tend.map(c => c.salidas), color: '#3730a3' },
        { label: 'Picks', data: tend.map(c => c.picking), color: '#818cf8' }
      ]},
      'wm-chart-abc': { type: 'doughnut', labels: ['Clase A', 'Clase B', 'Clase C'], data: [
        abc.filter(x => x.clase === 'A').reduce((s, x) => s + x.valor, 0),
        abc.filter(x => x.clase === 'B').reduce((s, x) => s + x.valor, 0),
        abc.filter(x => x.clase === 'C').reduce((s, x) => s + x.valor, 0)
      ], colors: ['#4f46e5', '#6366f1', '#818cf8', '#c7d2fe'] },
      'wm-chart-ent-sal': { type: 'bar', labels: months, datasets: [
        { label: 'Entradas', data: tend.map(c => c.entradas), color: '#4f46e5' },
        { label: 'Salidas', data: tend.map(c => c.salidas), color: '#3730a3' }
      ]},
      'wm-chart-picking': { type: 'bar', labels: months, data: tend.map(c => c.picking), label: 'Órdenes Picking', color: '#6366f1' },
      'wm-chart-kpi': { type: 'bar', labels: ['Ocupación', 'Exactitud', 'Nivel Serv.', 'Rotación'], data: [k.ocupacion_almacen, k.exactitud_inventario, k.nivel_servicio, k.rotacion * 10], color: '#4f46e5' },
      'wm-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Entradas', data: tend.map(c => c.entradas), color: '#4f46e5' },
        { label: 'Salidas', data: tend.map(c => c.salidas), color: '#3730a3' },
        { label: 'Forecast Ent.', data: tend.map(c => Math.round(c.entradas * 1.06)), color: '#818cf8' }
      ]}
    };
    document.querySelectorAll('.wm-chart-canvas canvas').forEach(cv => {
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

  /* ── 27 PANELES ── */
  _pDashboard() {
    const k = AlmacenesData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard de Almacén', 'WMS en tiempo real — recepción · picking · despacho · trazabilidad',
      `<button class="wm-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="wm-btn wm-btn-primary" data-action="nueva-recepcion">+ Recepción</button>
       <button class="wm-btn wm-btn-primary" data-action="nuevo-picking">+ Picking</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Valor Inventario', value: AlmacenesData._fmt(k.valor_inventario), cls: 'ok', sub: 'consolidado WMS' },
        { label: 'Ocupación Almacén', value: AlmacenesData._pct(k.ocupacion_almacen), cls: k.ocupacion_almacen >= 90 ? 'warn' : 'ok' },
        { label: 'Rotación Anual', value: k.rotacion.toFixed(1) + 'x', sub: k.dias_inventario + ' días inv.' },
        { label: 'Nivel de Servicio', value: AlmacenesData._pct(k.nivel_servicio), cls: k.nivel_servicio >= 90 ? 'ok' : 'warn' },
        { label: 'Exactitud Física', value: AlmacenesData._pct(k.exactitud_inventario), cls: 'ok' },
        { label: 'Tiempo Surtido', value: k.tiempo_surtido.toFixed(1) + ' min', sub: 'promedio picking' },
        { label: 'En Tránsito', value: k.transferencias_transito, cls: k.transferencias_transito ? 'warn' : 'ok' },
        { label: 'Alertas Activas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' }
      ])}
      <div class="wm-chart-grid">
        ${this._chart('wm-chart-ocupacion', 'Ocupación por Almacén')}
        ${this._chart('wm-chart-tendencia', 'Tendencia de Movimientos')}
        ${this._chart('wm-chart-abc', 'ABC — Existencias por Valor')}
        ${this._chart('wm-chart-ent-sal', 'Entradas vs Salidas')}
        ${this._chart('wm-chart-picking', 'Productividad Picking')}
      </div>`;
  },

  _pCatalogo() {
    return `${this._roleBar()}${this._header('Catálogo de Almacenes', 'Central · Cámara fría · Tránsito · Sucursal · Virtual · Temporal')}
      ${this._filters()}
      ${this._table('Almacenes WMS', [
        { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' }, { l: 'Tipo', f: 'tipo' },
        { l: 'Sucursal', f: 'sucursal' }, { l: 'Cap. Pallets', f: 'capacidad_pallets', num: true },
        { l: 'Ocupación', f: 'ocupacion_pct', prog: true }, { l: 'Valor', f: 'valor', money: true, num: true },
        { l: 'Temperatura', f: 'temperatura' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.catalogo_almacenes, 'catalogo_almacenes', false)}`;
  },

  _pUbicaciones() {
    const ubs = AlmacenesData.data.ubicaciones;
    const ocupadas = ubs.filter(u => u.ocupada).length;
    const llenas = ubs.filter(u => u.lleno).length;
    return `${this._roleBar()}${this._header('Ubicaciones', 'Mapa visual de posiciones — rack · estante · nivel')}
      ${this._kpis([
        { label: 'Posiciones', value: ubs.length },
        { label: 'Ocupadas', value: ocupadas, cls: 'ok' },
        { label: 'Llenas', value: llenas, cls: llenas ? 'warn' : 'ok' },
        { label: 'Libres', value: ubs.length - ocupadas },
        { label: 'Ocupación', value: AlmacenesData._pct(ubs.length ? ocupadas / ubs.length * 100 : 0) }
      ])}
      <div class="wm-card"><div class="wm-card-head"><span>Mapa WMS — Central / Cámara Fría</span><span style="font-size:12px;color:var(--wm-muted)">wm-map · indigo = ocupada · rojo = llena</span></div>
        ${this._mapUbicaciones(ubs)}</div>
      ${this._table('Detalle de Ubicaciones', [
        { l: 'Posición', f: 'posicion' }, { l: 'Almacén', f: 'almacen_id' }, { l: 'Rack', f: 'rack' },
        { l: 'Estante', f: 'estante', num: true }, { l: 'Nivel', f: 'nivel', num: true },
        { l: 'Cap. kg', f: 'capacidad_kg', num: true }, { l: 'SKU', f: 'articulo_sku' },
        { l: 'Ocupada', f: 'ocupada_txt' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ubs.map(u => ({ ...u, ocupada_txt: u.ocupada ? 'Sí' : 'No' })), 'ubicaciones', false)}`;
  },

  _pRecepcion() {
    const tabs = ['Todas', 'Total', 'Parcial', 'Pendientes'];
    const estMap = ['', 'total', 'parcial', 'pendiente'];
    const rows = estMap[this.tabIdx] ? AlmacenesData.data.recepciones.filter(r => r.estatus === estMap[this.tabIdx]) : AlmacenesData.data.recepciones;
    return `${this._roleBar()}${this._header('Recepción de Mercancías', 'Compra · Transferencia · Diferencias — actualización automática de existencias',
      `<button class="wm-btn wm-btn-primary" data-action="nueva-recepcion">+ Nueva Recepción</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Recepciones WMS', [
        { l: 'Folio', f: 'folio' }, { l: 'Fecha', f: 'fecha' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Origen', f: 'origen' }, { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' },
        { l: 'Esperada', f: 'cantidad_esperada', num: true, numFmt: 0 }, { l: 'Recibida', f: 'cantidad_recibida', num: true, numFmt: 0 },
        { l: 'Diferencia', f: 'diferencia', num: true, numFmt: 0 }, { l: 'Almacén', f: 'almacen_id' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'recepciones', false)}`;
  },

  _pEntradas() {
    const tabs = ['Todas', 'Por Compra', 'Transferencia', 'Devolución'];
    const tipoMap = ['', 'Por Compra', 'Transferencia', 'Devolución'];
    const rows = tipoMap[this.tabIdx] ? AlmacenesData.data.entradas_almacen.filter(e => e.tipo === tipoMap[this.tabIdx]) : AlmacenesData.data.entradas_almacen;
    return `${this._roleBar()}${this._header('Entradas de Almacén', 'Recepciones confirmadas · ubicación asignada · trazabilidad física')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Entradas', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' },
        { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Almacén', f: 'almacen_id' }, { l: 'Ubicación', f: 'ubicacion_id' }, { l: 'Referencia', f: 'referencia' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'entradas_almacen', false)}`;
  },

  _pSalidas() {
    const tabs = ['Todas', 'Por Venta', 'Consumo Interno', 'Proyecto'];
    const tipoMap = ['', 'Por Venta', 'Consumo Interno', 'Proyecto'];
    const rows = tipoMap[this.tabIdx] ? AlmacenesData.data.salidas_almacen.filter(s => s.tipo === tipoMap[this.tabIdx]) : AlmacenesData.data.salidas_almacen;
    return `${this._roleBar()}${this._header('Salidas de Almacén', 'Picking confirmado · consumo · ventas · proyectos')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Salidas', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' },
        { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Almacén', f: 'almacen_id' }, { l: 'Referencia', f: 'referencia' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'salidas_almacen', false)}`;
  },

  _pTransferencias() {
    return `${this._roleBar()}${this._header('Transferencias', 'Entre almacenes · En tránsito · Recepción destino')}
      ${this._filters()}
      ${this._table('Transferencias WMS', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'Origen', f: 'origen' },
        { l: 'Destino', f: 'destino' }, { l: 'Artículos', f: 'articulos', num: true },
        { l: 'Pallets', f: 'pallets', num: true }, { l: 'En Tránsito', f: 'en_transito_txt' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.transferencias.map(t => ({ ...t, en_transito_txt: t.en_transito ? 'Sí' : 'No' })), 'transferencias', false)}`;
  },

  _pExistencias() {
    if (this.drillDown?.table === 'existencias') {
      const ex = AlmacenesData.data.existencias.find(e => e.id === this.drillDown.id);
      if (ex) {
        const movs = AlmacenesData.data.movimientos_fisicos.filter(m => m.articulo_id === ex.articulo_id).slice(0, 20);
        return `${this._roleBar()}${this._drillBanner(ex.sku + ' — ' + ex.articulo)}
          <div class="wm-card"><div class="wm-card-body">
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:12px;font-size:13px">
              <div><span class="wm-kpi-label">Actual</span><div style="font-weight:600">${AlmacenesData._num(ex.actual, 0)}</div></div>
              <div><span class="wm-kpi-label">Disponible</span><div>${AlmacenesData._num(ex.disponible, 0)}</div></div>
              <div><span class="wm-kpi-label">Reservada</span><div>${AlmacenesData._num(ex.reservada, 0)}</div></div>
              <div><span class="wm-kpi-label">En Tránsito</span><div>${AlmacenesData._num(ex.en_transito, 0)}</div></div>
              <div><span class="wm-kpi-label">Valor</span><div>${AlmacenesData._fmt(ex.valor)}</div></div>
              <div><span class="wm-kpi-label">Ubicación</span><div>${ex.ubicacion_id || '—'}</div></div>
            </div>
          </div></div>
          ${this._table('Movimientos Físicos — ' + ex.sku, [
            { l: 'Fecha', f: 'fecha' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 },
            { l: 'Almacén', f: 'almacen_id' }, { l: 'Ubicación', f: 'ubicacion_id' }, { l: 'Referencia', f: 'referencia' }, { l: 'Usuario', f: 'usuario' }
          ], movs, 'movimientos_fisicos', false)}`;
      }
    }
    return `${this._roleBar()}${this._header('Control de Existencias', 'Actual · Disponible · Reservada · Comprometida · En tránsito')}
      ${this._alerts()}${this._filters()}
      ${this._table('Existencias por Artículo', [
        { l: 'SKU', f: 'sku', drill: true, sku: true }, { l: 'Artículo', f: 'articulo' }, { l: 'Almacén', f: 'almacen_id' },
        { l: 'Actual', f: 'actual', num: true, numFmt: 0 }, { l: 'Disponible', f: 'disponible', num: true, numFmt: 0 },
        { l: 'Reservada', f: 'reservada', num: true, numFmt: 0 }, { l: 'Comprometida', f: 'comprometida', num: true, numFmt: 0 },
        { l: 'En Tránsito', f: 'en_transito', num: true, numFmt: 0 }, { l: 'Valor', f: 'valor', money: true, num: true },
        { l: 'Ubicación', f: 'ubicacion_id' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.existencias, 'existencias', false)}`;
  },

  _pLotesSeries() {
    return `${this._roleBar()}${this._header('Lotes y Series', 'Trazabilidad · Fabricación · Caducidad · Ubicación')}
      ${this._alerts()}${this._filters()}
      ${this._table('Lotes Activos', [
        { l: 'Lote', f: 'lote' }, { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' },
        { l: 'Serie', f: 'serie' }, { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 },
        { l: 'Fabricación', f: 'fabricacion' }, { l: 'Caducidad', f: 'caducidad' },
        { l: 'Días Rest.', f: 'dias_restantes', num: true }, { l: 'Almacén', f: 'almacen_id' },
        { l: 'Ubicación', f: 'ubicacion_id' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.lotes_series, 'lotes_series', false)}`;
  },

  _pCaducidades() {
    const rows = AlmacenesData.data.caducidades_control;
    return `${this._roleBar()}${this._header('Control de Caducidades', 'Alertas · Bloqueo · FEFO · Cumplimiento sanitario')}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Vigentes', value: rows.filter(c => c.estatus === 'vigente').length, cls: 'ok' },
        { label: 'Por Caducar', value: rows.filter(c => c.estatus === 'por_caducar').length, cls: 'warn' },
        { label: 'Caducados', value: rows.filter(c => c.estatus === 'caducado').length, cls: 'alert' },
        { label: 'Alertas', value: rows.filter(c => c.alerta).length, cls: rows.some(c => c.alerta) ? 'warn' : 'ok' }
      ])}
      ${this._filters()}
      ${this._table('Control de Caducidades', [
        { l: 'Artículo', f: 'articulo' }, { l: 'Lote', f: 'lote' }, { l: 'Caducidad', f: 'caducidad' },
        { l: 'Días Rest.', f: 'dias_restantes', num: true }, { l: 'Alerta', f: 'alerta_txt' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows.map(c => ({ ...c, alerta_txt: c.alerta ? 'Sí' : 'No' })), 'caducidades_control', false)}`;
  },

  _pInventarioFisico() {
    return `${this._roleBar()}${this._header('Inventarios Físicos', 'Conteos generales · cíclicos · exactitud · conciliación')}
      ${this._filters()}
      ${this._table('Conteos Físicos', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Almacén', f: 'almacen_id' }, { l: 'Ubicaciones', f: 'ubicaciones_contadas', num: true },
        { l: 'Diferencias', f: 'diferencias', num: true }, { l: 'Exactitud', f: 'exactitud_pct', pct: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.inventarios_fisicos, 'inventarios_fisicos', false)}`;
  },

  _pAjustes() {
    return `${this._roleBar()}${this._header('Ajustes de Inventario', 'Positivos · Negativos · Flujo de aprobación WMS')}
      ${this._alerts()}${this._filters()}
      ${this._table('Ajustes', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'SKU', f: 'sku' },
        { l: 'Artículo', f: 'articulo' }, { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 },
        { l: 'Monto', f: 'monto', money: true, num: true }, { l: 'Motivo', f: 'motivo' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.ajustes, 'ajustes')}`;
  },

  _pReservas() {
    const tabs = ['Todas', 'Activas', 'Liberadas'];
    const estMap = ['', 'activa', 'liberada'];
    const rows = estMap[this.tabIdx] ? AlmacenesData.data.reservas.filter(r => r.estatus === estMap[this.tabIdx]) : AlmacenesData.data.reservas;
    return `${this._roleBar()}${this._header('Reservas de Inventario', 'Ventas · Proyectos · Producción — bloqueo de disponible')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Reservas', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' }, { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'reservas', false)}`;
  },

  _pPicking() {
    const tabs = ['Todas', 'Completadas', 'Pendientes'];
    const estMap = ['', 'completado', 'pendiente'];
    const rows = estMap[this.tabIdx] ? AlmacenesData.data.ordenes_picking.filter(p => p.estatus === estMap[this.tabIdx]) : AlmacenesData.data.ordenes_picking;
    return `${this._roleBar()}${this._header('Picking', 'Órdenes de surtido · ubicación origen · tiempo de ciclo',
      `<button class="wm-btn wm-btn-primary" data-action="nuevo-picking">+ Nuevo Picking</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Órdenes de Picking', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'Tipo', f: 'tipo', badge: true },
        { l: 'Pedido', f: 'pedido' }, { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' },
        { l: 'Solicitada', f: 'cantidad_solicitada', num: true, numFmt: 0 }, { l: 'Picked', f: 'cantidad_picked', num: true, numFmt: 0 },
        { l: 'Ubicación', f: 'ubicacion_origen' }, { l: 'Tiempo min', f: 'tiempo_min', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'ordenes_picking', false)}`;
  },

  _pPacking() {
    return `${this._roleBar()}${this._header('Packing', 'Empaque · Bultos · Peso · Vinculación con picking')}
      ${this._filters()}
      ${this._table('Órdenes de Packing', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'Cliente', f: 'cliente' },
        { l: 'Picking', f: 'picking_id' }, { l: 'Bultos', f: 'bultos', num: true },
        { l: 'Peso kg', f: 'peso_kg', num: true, numFmt: 1 }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.ordenes_packing, 'ordenes_packing', false)}`;
  },

  _pDespachos() {
    const tabs = ['Todos', 'Entregados', 'Pendientes', 'En Tránsito'];
    const estMap = ['', 'entregado', 'pendiente', 'en_transito'];
    const rows = estMap[this.tabIdx] ? AlmacenesData.data.despachos.filter(d => d.estatus === estMap[this.tabIdx]) : AlmacenesData.data.despachos;
    return `${this._roleBar()}${this._header('Despachos', 'Transporte · Guías · Entrega local y regional')}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Despachos', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'Tipo', f: 'tipo' },
        { l: 'Destino', f: 'destino' }, { l: 'Packing', f: 'packing_id' },
        { l: 'Transportista', f: 'transportista' }, { l: 'Guía', f: 'guia' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'despachos', false)}`;
  },

  _pDevoluciones() {
    return `${this._roleBar()}${this._header('Devoluciones', 'Cliente · Proveedor · Reingreso a almacén')}
      ${this._filters()}
      ${this._table('Devoluciones WMS', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Fecha', f: 'fecha' },
        { l: 'Artículo', f: 'articulo' }, { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 },
        { l: 'Motivo', f: 'motivo' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.devoluciones, 'devoluciones', false)}`;
  },

  _pPorProyecto() {
    return `${this._roleBar()}${this._header('Materiales por Proyecto', 'Asignación · Consumo · Devoluciones · Disponible')}
      ${this._filters()}
      ${this._table('Proyectos con Materiales', [
        { l: 'Proyecto', f: 'proyecto' }, { l: 'Asignado', f: 'asignado', money: true, num: true },
        { l: 'Consumido', f: 'consumido', money: true, num: true }, { l: 'Disponible', f: 'disponible', money: true, num: true },
        { l: 'Devuelto', f: 'devuelto', money: true, num: true }, { l: 'Costo Total', f: 'costo_total', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.materiales_proyecto, 'materiales_proyecto', false)}`;
  },

  _pHerramientas() {
    return `${this._roleBar()}${this._header('Herramientas y Equipos', 'Préstamos · Mantenimiento · Disponibilidad operativa')}
      ${this._filters()}
      ${this._table('Activos de Almacén', [
        { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' }, { l: 'Asignado a', f: 'asignado_a' },
        { l: 'Préstamo', f: 'fecha_prestamo' }, { l: 'Devolución', f: 'fecha_devolucion' },
        { l: 'Mantenimiento', f: 'mantenimiento' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.herramientas_equipos, 'herramientas_equipos', false)}`;
  },

  _pPeligrosos() {
    return `${this._roleBar()}${this._header('Materiales Peligrosos', 'MSDS · Clasificación · Inspección · Cumplimiento NOM')}
      ${this._alerts()}${this._filters()}
      ${this._table('Inventario de Riesgo', [
        { l: 'SKU', f: 'sku' }, { l: 'Nombre', f: 'nombre' }, { l: 'Clase', f: 'clase' },
        { l: 'Hoja Seg.', f: 'hoja_seguridad' }, { l: 'Almacén Esp.', f: 'almacen_especial' },
        { l: 'Inspección', f: 'inspeccion' }, { l: 'Cumplimiento', f: 'cumplimiento' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.materiales_peligrosos, 'materiales_peligrosos', false)}`;
  },

  _pKpis() {
    const k = AlmacenesData.getKpis();
    return `${this._roleBar()}${this._header('KPI e Indicadores', 'Ocupación · Exactitud · Servicio · Productividad · Mermas')}
      ${this._kpis([
        { label: 'Valor Inventario', value: AlmacenesData._fmt(k.valor_inventario), cls: 'ok' },
        { label: 'Ocupación Almacén', value: AlmacenesData._pct(k.ocupacion_almacen), cls: k.ocupacion_almacen >= 90 ? 'warn' : 'ok' },
        { label: 'Rotación', value: k.rotacion.toFixed(1) + 'x' },
        { label: 'Exactitud Física', value: AlmacenesData._pct(k.exactitud_inventario), cls: 'ok' },
        { label: 'Nivel Servicio', value: AlmacenesData._pct(k.nivel_servicio), cls: 'ok' },
        { label: 'Tiempo Recepción', value: k.tiempo_recepcion.toFixed(1) + ' min' },
        { label: 'Tiempo Surtido', value: k.tiempo_surtido.toFixed(1) + ' min' },
        { label: 'Productividad Picks/h', value: k.productividad_picks_hora },
        { label: 'Mermas', value: AlmacenesData._fmt(k.mermas_total), cls: 'warn' },
        { label: 'Picking Pendiente', value: k.picking_pendiente, cls: k.picking_pendiente ? 'warn' : 'ok' }
      ])}
      <div class="wm-chart-grid">
        ${this._chart('wm-chart-kpi', 'Dashboard KPI WMS')}
        ${this._chart('wm-chart-ocupacion', 'Ocupación por Almacén')}
        ${this._chart('wm-chart-ent-sal', 'Entradas vs Salidas')}
        ${this._chart('wm-chart-picking', 'Productividad Picking')}
      </div>`;
  },

  _pBi() {
    const abc = AlmacenesData.getAbcExistencias();
    return `${this._roleBar()}${this._header('Business Intelligence', 'Análisis ejecutivo WMS · Tendencias · ABC · Forecast')}
      <div class="wm-chart-grid">
        ${this._chart('wm-chart-bi', 'Tendencia y Forecast')}
        ${this._chart('wm-chart-abc', 'Análisis ABC — Existencias')}
        ${this._chart('wm-chart-tendencia', 'Movimientos Mensuales')}
        ${this._chart('wm-chart-ocupacion', 'Ocupación Almacenes')}
        ${this._chart('wm-chart-picking', 'Productividad Picking')}
      </div>
      ${this._table('Análisis ABC — Detalle', [
        { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' }, { l: 'Valor', f: 'valor', money: true, num: true },
        { l: '% Acum.', f: 'acum_pct', pct: true, num: true }, { l: 'Clase', f: 'clase' }
      ], abc, null, false)}`;
  },

  _pIntegracionInventarios() {
    return `${this._roleBar()}${this._header('Integración Inventarios', 'Sincronización kardex · PEPS · Valor promedio · Diferencias')}
      ${this._filters()}
      ${this._table('Sincronización WMS ↔ Inventarios', [
        { l: 'ID', f: 'id' }, { l: 'Periodo', f: 'periodo' }, { l: 'Mov. Kardex', f: 'kardex_movimientos', num: true },
        { l: 'Valor PEPS', f: 'valor_peps', money: true, num: true }, { l: 'Valor Prom.', f: 'valor_promedio', money: true, num: true },
        { l: 'Última Sync', f: 'ultima_sync' }, { l: 'Diferencias', f: 'diferencias', num: true },
        { l: 'Sincronizado', f: 'sincronizado_txt' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.integracion_inventarios.map(s => ({ ...s, sincronizado_txt: s.sincronizado ? 'Sí' : 'No' })), 'integracion_inventarios', false)}`;
  },

  _pAutorizaciones() {
    return `${this._roleBar()}${this._header('Autorizaciones', 'Ajustes · Transferencias · Salidas extraordinarias — flujo multinivel')}
      ${this._filters()}
      ${this._table('Pendientes y Aprobadas', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Referencia', f: 'referencia' },
        { l: 'Solicitante', f: 'solicitante' }, { l: 'Monto', f: 'monto', money: true, num: true },
        { l: 'Nivel', f: 'nivel', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], AlmacenesData.data.autorizaciones, 'autorizaciones')}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'Operativos y ejecutivos WMS — exportación PDF, Excel, CSV')}
      <div class="wm-card"><div class="wm-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Existencias por Almacén', 'Movimientos Físicos', 'Recepciones', 'Picking y Packing', 'Despachos', 'Caducidades', 'ABC Valorización', 'Ejecutivo WMS'].map(r =>
          `<button class="wm-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="wm-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Trazabilidad total WMS — quién, qué, cuándo, por qué')}
      ${this._filters()}
      ${this._table('Bitácora de Operaciones', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], AlmacenesData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], AlmacenesData.data.auditoria, 'auditoria', false)}`;
  },

  _pConfig() {
    const c = AlmacenesData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Políticas WMS · Tolerancias · Integraciones ERP')}
      <div class="wm-card"><div class="wm-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'reglas_automatizacion', 'tipos_almacen', 'motivos_movimiento'].includes(k)).map(([k, v]) =>
          `<div class="wm-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--wm-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--wm-primary)">Tipos de Almacén</h4>
        <p style="font-size:13px">${(c.tipos_almacen || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--wm-primary)">Motivos de Movimiento</h4>
        <p style="font-size:13px">${(c.motivos_movimiento || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--wm-primary)">Reglas de Automatización</h4>
        ${Object.entries(c.reglas_automatizacion || {}).map(([k, v]) => `<div class="wm-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k.replace(/_/g, ' ')}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--wm-primary)">Integraciones ERP</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="wm-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="wm-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.AlmacenesModule = AlmacenesModule;