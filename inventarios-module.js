/* Inventarios V14 — 28 Menús · WM/MM · tema teal en CSS */
const InventariosModule = {
  route: 'inventarios', subRoute: 'dashboard',
  filters: { search: '', estatus: 'Todos', periodo: 'Todos', almacen: 'Todos' },
  page: 1, pageSize: 12, sortField: 'fecha', sortDir: 'desc', tabIdx: 0,
  drillDown: null, _chartInst: {},

  _subId(r) { return r === 'inventarios' ? 'dashboard' : r.replace('inventarios-', ''); },
  isInventariosRoute(r) { return r === 'inventarios' || (r && r.startsWith('inventarios-')); },

  render(route) {
    InventariosData.init();
    this.route = route || 'inventarios';
    this.subRoute = this._subId(route);
    const area = document.getElementById('content-area');
    if (!area) return;
    area.innerHTML = `<div class="inventarios-module">
      <aside class="inventarios-sidebar">${this._nav()}</aside>
      <div class="inventarios-main" id="inventarios-main">${this._panel()}</div></div>`;
    this._bind(area);
    this._charts();
    if (window.lucide) lucide.createIcons();
  },

  _nav() {
    const g = {};
    InventariosData.MENUS.forEach(m => { (g[m.group] ||= []).push(m); });
    return `<div class="inventarios-sidebar-header"><h2>🏭 Inventarios</h2><p>${InventariosData.data?.meta?.empresa || 'El Sabor Norteño'} · V14</p></div>
      ${Object.entries(g).map(([gr, items]) => `<div class="inventarios-nav-group"><div class="inventarios-nav-title">${gr}</div>
        ${items.map(s => `<a href="#inventarios${s.id === 'dashboard' ? '' : '-' + s.id}" class="inventarios-nav-item ${this.subRoute === s.id ? 'active' : ''}" data-sub="${s.id}">
          <i data-lucide="${s.icon}"></i>${s.label}</a>`).join('')}</div>`).join('')}`;
  },

  _roleBar() {
    const u = InventariosData.CURRENT_USER;
    return `<div class="iv-role-bar"><span>Rol:</span><select id="iv-rol">${Object.entries(InventariosData.ROLES).map(([k, v]) => `<option value="${k}" ${u.rol === k ? 'selected' : ''}>${v.label}</option>`).join('')}</select>
      <span style="color:var(--iv-muted)">${u.nombre} · IP ${u.ip}</span></div>`;
  },

  _header(t, d, a = '') { return `<div class="iv-header"><div><h1>${t}</h1><p>${d}</p></div><div class="iv-actions">${a}</div></div>`; },
  _kpis(c) { return `<div class="iv-kpi-grid">${c.map(k => `<div class="iv-kpi ${k.cls || ''}"><div class="iv-kpi-label">${k.label}</div><div class="iv-kpi-value">${k.value}</div>${k.sub ? `<div class="iv-kpi-sub">${k.sub}</div>` : ''}</div>`).join('')}</div>`; },
  _badge(s) {
    const m = {
      activo: 'green', vigente: 'green', aprobada: 'green', aprobado: 'green', confirmada: 'green', autorizada: 'green',
      cerrada: 'gray', cerrado: 'gray', conciliado: 'green', certificado: 'teal', liberado: 'green', sincronizado: 'teal',
      pendiente: 'yellow', parcial: 'orange', en_revision: 'yellow', en_proceso: 'blue', en_transito: 'blue', en_analisis: 'yellow',
      bloqueado: 'red', rechazada: 'red', retenido: 'red', cancelada: 'red', backorder: 'red',
      recibida: 'green', registrada: 'blue', surtido: 'green', seleccionada: 'green', validado: 'green'
    };
    const cls = m[s] || 'gray';
    const orange = s === 'parcial' ? ' style="background:#ffedd5;color:#9a3412"' : '';
    return cls === 'orange' || s === 'parcial'
      ? `<span class="iv-badge"${orange}>${s || '—'}</span>`
      : `<span class="iv-badge iv-badge-${cls}">${s || '—'}</span>`;
  },
  _prog(pct) { const cls = pct >= 100 ? 'alert' : pct >= 90 ? 'warn' : 'ok'; return `<div class="iv-progress"><div class="iv-progress-bar ${cls}" style="width:${Math.min(pct, 100)}%"></div></div><span style="font-size:11px">${pct.toFixed(1)}%</span>`; },

  _filters(ex = '') {
    const f = this.filters, months = InventariosData.data.meta.months, alms = InventariosData.data.almacenes;
    return `<div class="iv-filters">
      <div class="iv-filter"><label>Buscar</label><input class="iv-fi" data-f="search" value="${f.search}"></div>
      <div class="iv-filter"><label>Periodo</label><select class="iv-fi" data-f="periodo"><option>Todos</option>${months.map(m => `<option ${f.periodo === m ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <div class="iv-filter"><label>Almacén</label><select class="iv-fi" data-f="almacen"><option>Todos</option>${alms.map(a => `<option value="${a.id}" ${f.almacen === a.id ? 'selected' : ''}>${a.nombre}</option>`).join('')}</select></div>
      <div class="iv-filter"><label>Estatus</label><select class="iv-fi" data-f="estatus">${['Todos','activo','confirmada','pendiente','aprobado','en_proceso','en_transito','recibida','parcial','surtido','backorder','cerrado','conciliado'].map(s => `<option ${f.estatus === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>${ex}</div>`;
  },

  _sort(rows) {
    const f = this.sortField, d = this.sortDir === 'asc' ? 1 : -1;
    return [...rows].sort((a, b) => typeof a[f] === 'number' ? (a[f] - b[f]) * d : String(a[f] || '').localeCompare(String(b[f] || '')) * d);
  },

  _table(title, cols, rows, coll, actions = true) {
    const filtered = InventariosData.filter(this._sort(rows), this.filters);
    const { rows: pr, page, pages, total } = InventariosData.paginate(filtered, this.page, this.pageSize);
    return `<div class="iv-card"><div class="iv-card-head"><span>${title}</span><span style="font-weight:400;font-size:12px;color:var(--iv-muted)">${total} registros</span></div>
      <div class="iv-table-wrap"><table class="iv-table"><thead><tr>${cols.map(c => `<th data-sort="${c.f}" class="${c.num ? 'num' : ''}">${c.l}</th>`).join('')}${actions ? '<th>Acciones</th>' : ''}</tr></thead><tbody>
      ${pr.map(r => `<tr class="${r.alerta || r.compra_sugerida || r.alerta_caducidad ? 'alert-row' : ''}">${cols.map(c => {
        let v = r[c.f];
        if (c.money) v = InventariosData._fmt(v);
        if (c.badge) v = this._badge(v);
        if (c.pct) v = InventariosData._pct(v);
        if (c.numFmt) v = InventariosData._num(v, c.numFmt === true ? 2 : c.numFmt);
        if (c.prog) v = this._prog(r[c.f] || 0);
        if (c.drill) v = `<a href="#" data-act="drill" data-id="${r.id}" data-t="${coll || ''}" style="color:var(--iv-primary);font-weight:600">${c.money ? InventariosData._fmt(r[c.f]) : (c.sku ? r.sku : r[c.f])}</a>`;
        return `<td class="${c.num ? 'num' : ''}">${v ?? '—'}</td>`;
      }).join('')}${actions ? `<td>${coll === 'ajustes_inventario' && r.estatus === 'pendiente' ? `<button class="iv-btn iv-btn-sm iv-btn-primary" data-act="aprobar-ajuste" data-id="${r.id}">Aprobar</button>` : ''}</td>` : ''}</tr>`).join('') || '<tr><td colspan="99">Sin registros</td></tr>'}
      </tbody></table></div><div class="iv-pagination"><span>Pág. ${page}/${pages}</span>
        <div><button class="iv-btn iv-btn-sm" data-pg="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Ant.</button>
        <button class="iv-btn iv-btn-sm" data-pg="${page + 1}" ${page >= pages ? 'disabled' : ''}>Sig.</button></div></div></div>`;
  },

  _chart(id, title) { return `<div class="iv-chart-box"><h3>${title}</h3><div class="iv-chart-canvas"><canvas id="${id}"></canvas></div></div>`; },
  _tabs(labels) { return `<div class="iv-tabs">${labels.map((l, i) => `<div class="iv-tab ${this.tabIdx === i ? 'active' : ''}" data-tab="${i}">${l}</div>`).join('')}</div>`; },
  _alerts() {
    const a = InventariosData.data.alertas || [];
    return a.length ? a.slice(0, 5).map(x => `<div class="iv-alert-box ${x.severidad === 'alta' ? 'alta' : 'media'}"><strong>${x.tipo}</strong> — ${x.mensaje}</div>`).join('') : '';
  },

  _mapGrid(ubicaciones) {
    return `<div class="iv-map">${ubicaciones.map(u => `<div class="iv-map-cell ${u.ocupada ? 'ocupada' : 'libre'}" title="Pasillo ${u.pasillo} · Est. ${u.estanteria} · Niv. ${u.nivel}">${u.posicion}</div>`).join('')}</div>`;
  },

  _drillBanner(label) {
    return `<div class="iv-alert-box" style="display:flex;justify-content:space-between;align-items:center"><span>Drill-down: <strong>${label}</strong></span><button class="iv-btn iv-btn-sm" data-act="clear-drill">✕ Cerrar</button></div>`;
  },

  _panel() {
    const p = {
      dashboard: () => this._pDashboard(), catalogo: () => this._pCatalogo(), categorias: () => this._pCategorias(),
      unidades: () => this._pUnidades(), almacenes: () => this._pAlmacenes(), ubicaciones: () => this._pUbicaciones(),
      entradas: () => this._pEntradas(), salidas: () => this._pSalidas(), movimientos: () => this._pMovimientos(),
      transferencias: () => this._pTransferencias(), 'lotes-series': () => this._pLotesSeries(),
      'inventario-fisico': () => this._pInventarioFisico(), ajustes: () => this._pAjustes(), mermas: () => this._pMermas(),
      reabastecimiento: () => this._pReabastecimiento(), planeacion: () => this._pPlaneacion(), costeo: () => this._pCosteo(),
      'por-proyecto': () => this._pPorProyecto(), 'por-sucursal': () => this._pPorSucursal(), multiempresa: () => this._pMultiempresa(),
      calidad: () => this._pCalidad(), 'integracion-compras': () => this._pIntegracionCompras(),
      'integracion-ventas': () => this._pIntegracionVentas(), kpis: () => this._pKpis(), bi: () => this._pBi(),
      reportes: () => this._pReportes(), auditoria: () => this._pAuditoria(), config: () => this._pConfig()
    };
    return (p[this.subRoute] || p.dashboard)();
  },

  _bind(area) {
    area.querySelectorAll('.inventarios-nav-item').forEach(el => { el.onclick = e => { e.preventDefault(); Router.navigate(el.dataset.sub === 'dashboard' ? 'inventarios' : 'inventarios-' + el.dataset.sub); }; });
    area.querySelectorAll('[data-act],[data-action]').forEach(el => el.onclick = e => { if (el.dataset.act === 'drill') e.preventDefault(); this._action(el.dataset.act || el.dataset.action, el.dataset); });
    area.querySelectorAll('.iv-fi').forEach(el => { el.oninput = el.onchange = () => { this.filters[el.dataset.f] = el.value; this.page = 1; this._refresh(); }; });
    area.querySelectorAll('[data-sort]').forEach(el => el.onclick = () => { const f = el.dataset.sort; if (this.sortField === f) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'; else { this.sortField = f; this.sortDir = 'desc'; } this._refresh(); });
    area.querySelectorAll('[data-pg]').forEach(el => el.onclick = () => { this.page = +el.dataset.pg; this._refresh(); });
    area.querySelectorAll('.iv-tab').forEach(el => el.onclick = () => { this.tabIdx = +el.dataset.tab; this._refresh(); });
    area.querySelector('#iv-rol')?.addEventListener('change', e => { InventariosData.CURRENT_USER.rol = e.target.value; Notifications?.toast?.('Rol: ' + InventariosData.ROLES[e.target.value].label); this._refresh(); });
  },

  _refresh() {
    const main = document.getElementById('inventarios-main');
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
    if (act === 'reset') { if (confirm('¿Restaurar datos de demostración?')) { InventariosData.reset(); this.render(this.route); } return; }
    if (act === 'nueva-entrada') return this._modalEntrada();
    if (act === 'nueva-salida') return this._modalSalida();
    if (act === 'aprobar-ajuste') { const r = InventariosData.aprobarAjuste(ds.id); Notifications?.toast?.(r.error || 'Ajuste aprobado — existencias actualizadas'); this._refresh(); }
    if (act === 'drill') { this.drillDown = { table: ds.t, id: ds.id }; this.page = 1; this._refresh(); }
    if (act === 'clear-drill') { this.drillDown = null; this._refresh(); }
  },

  _modalEntrada() {
    const arts = InventariosData.data.catalogo_articulos.filter(a => !a.descontinuado);
    const alms = InventariosData.data.almacenes;
    const ov = document.createElement('div'); ov.className = 'iv-modal-overlay';
    ov.innerHTML = `<div class="iv-modal"><div class="iv-modal-head"><h2>Nueva Entrada de Inventario</h2><button class="iv-btn iv-btn-sm" id="cx">✕</button></div>
      <div class="iv-modal-body">
        <div class="iv-form-group"><label>Artículo</label><select id="me-art">${arts.map(a => `<option value="${a.id}">${a.sku} — ${a.nombre}</option>`).join('')}</select></div>
        <div class="iv-form-group"><label>Cantidad</label><input type="number" id="me-qty" min="0" step="0.01"></div>
        <div class="iv-form-group"><label>Tipo</label><select id="me-tipo"><option>Compra</option><option>Producción</option><option>Transferencia</option><option>Ajuste</option></select></div>
        <div class="iv-form-group"><label>Almacén</label><select id="me-alm">${alms.map(a => `<option value="${a.id}">${a.nombre}</option>`).join('')}</select></div>
        <div class="iv-form-group"><label>Origen / Referencia</label><input id="me-origen" placeholder="OC, producción, manual…"></div>
      </div><div class="iv-modal-foot"><button class="iv-btn" id="cc">Cancelar</button><button class="iv-btn iv-btn-primary" id="cs">Registrar Entrada</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = InventariosData.registrarEntrada({
        articulo_id: ov.querySelector('#me-art').value,
        cantidad: parseFloat(ov.querySelector('#me-qty').value) || 0,
        tipo: ov.querySelector('#me-tipo').value,
        almacen_id: ov.querySelector('#me-alm').value,
        origen: ov.querySelector('#me-origen').value || 'Manual'
      });
      Notifications?.toast?.(r.error || 'Entrada registrada — kardex y KPIs actualizados'); close(); this._refresh();
    };
  },

  _modalSalida() {
    const arts = InventariosData.data.catalogo_articulos.filter(a => a.stock_disponible > 0);
    const alms = InventariosData.data.almacenes;
    const ov = document.createElement('div'); ov.className = 'iv-modal-overlay';
    ov.innerHTML = `<div class="iv-modal"><div class="iv-modal-head"><h2>Nueva Salida de Inventario</h2><button class="iv-btn iv-btn-sm" id="cx">✕</button></div>
      <div class="iv-modal-body">
        <div class="iv-form-group"><label>Artículo</label><select id="ms-art">${arts.map(a => `<option value="${a.id}">${a.sku} — ${a.nombre} (${InventariosData._num(a.stock_disponible, 0)} disp.)</option>`).join('')}</select></div>
        <div class="iv-form-group"><label>Cantidad</label><input type="number" id="ms-qty" min="0" step="0.01"></div>
        <div class="iv-form-group"><label>Tipo</label><select id="ms-tipo"><option>Consumo Interno</option><option>Venta</option><option>Transferencia</option><option>Merma</option></select></div>
        <div class="iv-form-group"><label>Almacén</label><select id="ms-alm">${alms.map(a => `<option value="${a.id}">${a.nombre}</option>`).join('')}</select></div>
        <div class="iv-form-group"><label>Destino</label><input id="ms-dest" placeholder="Cocina, POS, proyecto…" value="Cocina"></div>
      </div><div class="iv-modal-foot"><button class="iv-btn" id="cc">Cancelar</button><button class="iv-btn iv-btn-primary" id="cs">Registrar Salida</button></div></div>`;
    document.body.appendChild(ov);
    const close = () => ov.remove();
    ov.querySelector('#cx').onclick = ov.querySelector('#cc').onclick = close;
    ov.querySelector('#cs').onclick = () => {
      const r = InventariosData.registrarSalida({
        articulo_id: ov.querySelector('#ms-art').value,
        cantidad: parseFloat(ov.querySelector('#ms-qty').value) || 0,
        tipo: ov.querySelector('#ms-tipo').value,
        almacen_id: ov.querySelector('#ms-alm').value,
        destino: ov.querySelector('#ms-dest').value
      });
      Notifications?.toast?.(r.error || 'Salida registrada — existencias actualizadas'); close(); this._refresh();
    };
  },

  _charts() {
    if (!window.Chart) return;
    const d = InventariosData.data;
    const tend = InventariosData.getTendenciaMovimientos();
    const months = tend.map(c => c.periodo.slice(5) + '/' + c.periodo.slice(2, 4));
    const abc = InventariosData.getAbcAnalysis();
    const alm = d.almacenes.map(a => ({ nombre: a.nombre.slice(0, 16), valor: a.valor_inventario }));
    const k = InventariosData.getKpis();
    const cfgs = {
      'iv-chart-valor': { type: 'line', labels: months, data: tend.map(c => c.entradas), label: 'Valor Entradas', color: '#0d9488' },
      'iv-chart-abc': { type: 'doughnut', labels: ['Clase A', 'Clase B', 'Clase C'], data: [
        abc.filter(x => x.clase === 'A').reduce((s, x) => s + x.valor, 0),
        abc.filter(x => x.clase === 'B').reduce((s, x) => s + x.valor, 0),
        abc.filter(x => x.clase === 'C').reduce((s, x) => s + x.valor, 0)
      ], colors: ['#0d9488', '#14b8a6', '#5eead4', '#99f6e4'] },
      'iv-chart-almacen': { type: 'bar', labels: alm.map(a => a.nombre), data: alm.map(a => a.valor), label: 'Valor por Almacén', color: '#0f766e' },
      'iv-chart-ent-sal': { type: 'bar', labels: months, datasets: [
        { label: 'Entradas', data: tend.map(c => c.entradas), color: '#0d9488' },
        { label: 'Salidas', data: tend.map(c => c.salidas), color: '#0f766e' }
      ]},
      'iv-chart-kpi': { type: 'bar', labels: ['Rotación', 'Exactitud', 'Nivel Serv.', 'Mermas %'], data: [k.rotacion_inventario, k.exactitud_inventario, k.nivel_servicio, k.mermas_pct], color: '#0d9488' },
      'iv-chart-bi': { type: 'line', labels: months, datasets: [
        { label: 'Entradas', data: tend.map(c => c.entradas), color: '#0d9488' },
        { label: 'Salidas', data: tend.map(c => c.salidas), color: '#0f766e' },
        { label: 'Forecast Ent.', data: tend.map(c => Math.round(c.entradas * 1.04)), color: '#14b8a6' }
      ]}
    };
    document.querySelectorAll('.iv-chart-canvas canvas').forEach(cv => {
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
    const k = InventariosData.getKpis();
    return `${this._roleBar()}${this._header('Dashboard de Inventarios', 'Existencias · Movimientos · Trazabilidad WM/MM en tiempo real',
      `<button class="iv-btn" data-action="export" data-fmt="PDF">PDF</button>
       <button class="iv-btn iv-btn-primary" data-action="nueva-entrada">+ Entrada</button>
       <button class="iv-btn iv-btn-primary" data-action="nueva-salida">+ Salida</button>`)}
      ${this._alerts()}
      ${this._kpis([
        { label: 'Valor Inventario', value: InventariosData._fmt(k.valor_total), cls: 'ok', sub: 'consolidado' },
        { label: 'Rotación Anual', value: k.rotacion_inventario.toFixed(1) + 'x', sub: 'promedio artículos' },
        { label: 'Días Inventario', value: k.dias_inventario + ' días', cls: k.dias_inventario > 60 ? 'warn' : 'ok' },
        { label: 'Nivel de Servicio', value: InventariosData._pct(k.nivel_servicio), cls: k.nivel_servicio >= 90 ? 'ok' : 'warn' },
        { label: 'Exactitud Física', value: InventariosData._pct(k.exactitud_inventario), cls: 'ok' },
        { label: 'Stock Bajo', value: k.stock_bajo, cls: k.stock_bajo ? 'warn' : 'ok' },
        { label: 'En Tránsito', value: k.transferencias_transito, cls: k.transferencias_transito ? 'warn' : 'ok' },
        { label: 'Alertas Activas', value: k.alertas_activas, cls: k.alertas_activas ? 'alert' : 'ok' }
      ])}
      <div class="iv-chart-grid">
        ${this._chart('iv-chart-valor', 'Tendencia Valor — Entradas')}
        ${this._chart('iv-chart-abc', 'Análisis ABC — Valor Inventario')}
        ${this._chart('iv-chart-almacen', 'Distribución por Almacén')}
        ${this._chart('iv-chart-ent-sal', 'Entradas vs Salidas')}
      </div>`;
  },

  _pCatalogo() {
    if (this.drillDown?.table === 'catalogo_articulos') {
      const art = InventariosData.data.catalogo_articulos.find(a => a.id === this.drillDown.id);
      if (art) {
        const movs = InventariosData.data.movimientos.filter(m => m.articulo_id === art.id).slice(0, 20);
        const cat = InventariosData.data.categorias_inventario.find(c => c.id === art.categoria_id);
        return `${this._roleBar()}${this._drillBanner(art.sku + ' — ' + art.nombre)}
          <div class="iv-card"><div class="iv-card-body">
            <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px;font-size:13px">
              <div><span class="iv-kpi-label">SKU</span><div style="font-weight:600">${art.sku}</div></div>
              <div><span class="iv-kpi-label">Categoría</span><div>${cat?.nombre || '—'}</div></div>
              <div><span class="iv-kpi-label">Stock Total</span><div>${InventariosData._num(art.stock_total, 0)} ${art.unidad}</div></div>
              <div><span class="iv-kpi-label">Disponible</span><div>${InventariosData._num(art.stock_disponible, 0)} ${art.unidad}</div></div>
              <div><span class="iv-kpi-label">Valor</span><div>${InventariosData._fmt(art.valor_inventario)}</div></div>
              <div><span class="iv-kpi-label">Clasificación</span><div>${this._badge('activo')} Clase ${art.clasificacion_abc}</div></div>
            </div>
          </div></div>
          ${this._table('Kardex Reciente — ' + art.sku, [
            { l: 'Fecha', f: 'fecha' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Subtipo', f: 'subtipo' },
            { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 }, { l: 'Saldo', f: 'saldo', num: true, numFmt: 0 },
            { l: 'Referencia', f: 'referencia' }, { l: 'Usuario', f: 'usuario' }
          ], movs, 'movimientos', false)}`;
      }
    }
    return `${this._roleBar()}${this._header('Catálogo de Artículos', 'SKU · Existencias · ABC · Punto de reorden')}
      ${this._filters()}
      ${this._table('Artículos', [
        { l: 'SKU', f: 'sku', drill: true, sku: true }, { l: 'Nombre', f: 'nombre' }, { l: 'Tipo', f: 'tipo' },
        { l: 'Unidad', f: 'unidad' }, { l: 'Stock', f: 'stock_total', num: true, numFmt: 0 },
        { l: 'Disponible', f: 'stock_disponible', num: true, numFmt: 0 }, { l: 'Valor', f: 'valor_inventario', money: true, num: true },
        { l: 'ABC', f: 'clasificacion_abc' }, { l: 'Rotación', f: 'rotacion', num: true, numFmt: 1 }, { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.catalogo_articulos, 'catalogo_articulos', false)}`;
  },

  _pCategorias() {
    return `${this._roleBar()}${this._header('Categorías de Inventario', 'Familias · Líneas · Marcas')}
      ${this._filters()}
      ${this._table('Categorías', [
        { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' }, { l: 'Familia', f: 'familia' },
        { l: 'Línea', f: 'linea' }, { l: 'Marca', f: 'marca' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.categorias_inventario, 'categorias_inventario', false)}`;
  },

  _pUnidades() {
    return `${this._roleBar()}${this._header('Unidades de Medida', 'Peso · Volumen · Empaque · Equivalencias')}
      ${this._table('Unidades', [
        { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' }, { l: 'Tipo', f: 'tipo' },
        { l: 'Factor Base', f: 'factor_base', num: true }, { l: 'Equivale', f: 'equivale' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.unidades_medida, 'unidades_medida', false)}`;
  },

  _pAlmacenes() {
    return `${this._roleBar()}${this._header('Almacenes', 'Central · Refrigerado · Tránsito · Regional · Virtual')}
      ${this._filters()}
      ${this._table('Almacenes Activos', [
        { l: 'Código', f: 'codigo' }, { l: 'Nombre', f: 'nombre' }, { l: 'Tipo', f: 'tipo' },
        { l: 'Sucursal', f: 'sucursal' }, { l: 'Capacidad m³', f: 'capacidad_m3', num: true },
        { l: 'Ocupación', f: 'ocupacion_pct', prog: true }, { l: 'Valor Inv.', f: 'valor_inventario', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.almacenes, 'almacenes', false)}`;
  },

  _pUbicaciones() {
    const ubs = InventariosData.data.ubicaciones;
    const ocupadas = ubs.filter(u => u.ocupada).length;
    return `${this._roleBar()}${this._header('Ubicaciones', 'Mapa visual de posiciones — pasillo · estantería · nivel')}
      ${this._kpis([
        { label: 'Posiciones', value: ubs.length },
        { label: 'Ocupadas', value: ocupadas, cls: 'ok' },
        { label: 'Libres', value: ubs.length - ocupadas },
        { label: 'Ocupación', value: InventariosData._pct(ubs.length ? ocupadas / ubs.length * 100 : 0) }
      ])}
      <div class="iv-card"><div class="iv-card-head"><span>Mapa Almacén Central / Refrigerado</span><span style="font-size:12px;color:var(--iv-muted)">iv-map · verde = ocupada</span></div>
        ${this._mapGrid(ubs)}</div>
      ${this._table('Detalle de Ubicaciones', [
        { l: 'Posición', f: 'posicion' }, { l: 'Almacén', f: 'almacen_id' }, { l: 'Pasillo', f: 'pasillo' },
        { l: 'Estantería', f: 'estanteria', num: true }, { l: 'Nivel', f: 'nivel', num: true },
        { l: 'Ocupada', f: 'ocupada' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], ubs.map(u => ({ ...u, ocupada: u.ocupada ? 'Sí' : 'No' })), 'ubicaciones', false)}`;
  },

  _pEntradas() {
    const tabs = ['Todas', 'Compra', 'Transferencia', 'Producción', 'Ajuste'];
    const tipoMap = ['', 'Compra', 'Transferencia', 'Producción', 'Ajuste'];
    const rows = tipoMap[this.tabIdx] ? InventariosData.data.entradas_inventario.filter(e => e.tipo === tipoMap[this.tabIdx]) : InventariosData.data.entradas_inventario;
    return `${this._roleBar()}${this._header('Entradas de Inventario', 'Compras · Producción · Transferencias · Ajustes', `<button class="iv-btn iv-btn-primary" data-action="nueva-entrada">+ Nueva Entrada</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Entradas', [
        { l: 'Folio', f: 'folio' }, { l: 'Fecha', f: 'fecha' }, { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' },
        { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 }, { l: 'Costo', f: 'costo_total', money: true, num: true },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Almacén', f: 'almacen' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'entradas_inventario', false)}`;
  },

  _pSalidas() {
    const tabs = ['Todas', 'Consumo Interno', 'Venta', 'Transferencia', 'Merma'];
    const tipoMap = ['', 'Consumo Interno', 'Venta', 'Transferencia', 'Merma'];
    const rows = tipoMap[this.tabIdx] ? InventariosData.data.salidas_inventario.filter(s => s.tipo === tipoMap[this.tabIdx]) : InventariosData.data.salidas_inventario;
    return `${this._roleBar()}${this._header('Salidas de Inventario', 'Consumo · Ventas · Transferencias · Mermas', `<button class="iv-btn iv-btn-primary" data-action="nueva-salida">+ Nueva Salida</button>`)}
      ${this._tabs(tabs)}${this._filters()}
      ${this._table('Salidas', [
        { l: 'Folio', f: 'folio' }, { l: 'Fecha', f: 'fecha' }, { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' },
        { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 }, { l: 'Costo', f: 'costo_total', money: true, num: true },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Destino', f: 'destino' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], rows, 'salidas_inventario', false)}`;
  },

  _pMovimientos() {
    let rows = InventariosData.data.movimientos;
    let banner = '';
    if (this.drillDown) {
      const artId = this.drillDown.table === 'catalogo_articulos' ? this.drillDown.id
        : InventariosData.data.movimientos.find(m => m.id === this.drillDown.id)?.articulo_id;
      if (artId) {
        const art = InventariosData.data.catalogo_articulos.find(a => a.id === artId);
        rows = rows.filter(m => m.articulo_id === artId);
        banner = this._drillBanner('Kardex — ' + (art?.sku || artId));
      }
    }
    return `${this._roleBar()}${banner}${this._header('Movimientos / Kardex', 'Trazabilidad completa por artículo y almacén')}
      ${this._filters()}
      ${this._table('Kardex', [
        { l: 'Fecha', f: 'fecha' }, { l: 'SKU', f: 'sku', drill: true, sku: true }, { l: 'Artículo', f: 'articulo' },
        { l: 'Tipo', f: 'tipo', badge: true }, { l: 'Subtipo', f: 'subtipo' }, { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 },
        { l: 'Saldo', f: 'saldo', num: true, numFmt: 0 }, { l: 'Costo U.', f: 'costo_unitario', money: true, num: true },
        { l: 'Referencia', f: 'referencia' }, { l: 'Usuario', f: 'usuario' }
      ], rows, 'movimientos', false)}`;
  },

  _pTransferencias() {
    return `${this._roleBar()}${this._header('Transferencias', 'Entre almacenes · En tránsito · Recepción')}
      ${this._filters()}
      ${this._table('Transferencias', [
        { l: 'Folio', f: 'folio' }, { l: 'Fecha', f: 'fecha' }, { l: 'Origen', f: 'origen' },
        { l: 'Destino', f: 'destino' }, { l: 'Artículos', f: 'articulos', num: true },
        { l: 'Cantidad', f: 'cantidad_total', num: true, numFmt: 0 }, { l: 'En Tránsito', f: 'en_transito' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.transferencias.map(t => ({ ...t, en_transito: t.en_transito ? 'Sí' : 'No' })), 'transferencias', false)}`;
  },

  _pLotesSeries() {
    return `${this._roleBar()}${this._header('Lotes y Series', 'Trazabilidad · Caducidad · Alertas')}
      ${this._alerts()}
      ${this._filters()}
      ${this._table('Lotes Activos', [
        { l: 'Lote', f: 'lote' }, { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' },
        { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 }, { l: 'Fabricación', f: 'fabricacion' },
        { l: 'Caducidad', f: 'caducidad' }, { l: 'Días', f: 'dias_caducidad', num: true },
        { l: 'Almacén', f: 'almacen_id' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.lotes_series, 'lotes_series', false)}`;
  },

  _pInventarioFisico() {
    return `${this._roleBar()}${this._header('Inventario Físico', 'Conteos generales · cíclicos · por categoría')}
      ${this._filters()}
      ${this._table('Conteos Físicos', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Almacén', f: 'almacen_id' }, { l: 'Artículos', f: 'articulos_contados', num: true },
        { l: 'Diferencias', f: 'diferencias', num: true }, { l: 'Exactitud', f: 'exactitud_pct', pct: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.inventario_fisico, 'inventario_fisico', false)}`;
  },

  _pAjustes() {
    return `${this._roleBar()}${this._header('Ajustes de Inventario', 'Positivos · Negativos · Reclasificación — flujo de aprobación')}
      ${this._alerts()}${this._filters()}
      ${this._table('Ajustes', [
        { l: 'ID', f: 'id' }, { l: 'Tipo', f: 'tipo', badge: true }, { l: 'SKU', f: 'sku' },
        { l: 'Artículo', f: 'articulo' }, { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 },
        { l: 'Monto', f: 'monto', money: true, num: true }, { l: 'Motivo', f: 'motivo' },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.ajustes_inventario, 'ajustes_inventario')}`;
  },

  _pMermas() {
    return `${this._roleBar()}${this._header('Mermas y Pérdidas', 'Caducidad · Desperdicio · Daños — análisis de causas')}
      ${this._filters()}
      ${this._table('Mermas Registradas', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'SKU', f: 'sku' },
        { l: 'Artículo', f: 'articulo' }, { l: 'Cantidad', f: 'cantidad', num: true, numFmt: 0 },
        { l: 'Costo', f: 'costo', money: true, num: true }, { l: 'Causa', f: 'causa' },
        { l: 'Almacén', f: 'almacen_id' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.mermas, 'mermas', false)}`;
  },

  _pReabastecimiento() {
    const rows = InventariosData.data.reabastecimiento.map(r => ({ ...r, alerta: r.alerta }));
    return `${this._roleBar()}${this._header('Reabastecimiento', 'Punto de reorden · Sugerencias de compra · Cobertura')}
      ${this._alerts()}
      ${this._table('Sugerencias de Reabastecimiento', [
        { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' }, { l: 'Stock Actual', f: 'stock_actual', num: true, numFmt: 0 },
        { l: 'Mín', f: 'stock_min', num: true, numFmt: 0 }, { l: 'Reorden', f: 'punto_reorden', num: true, numFmt: 0 },
        { l: 'Sugerido', f: 'cantidad_sugerida', num: true, numFmt: 0 }, { l: 'Cobertura días', f: 'dias_cobertura', num: true },
        { l: 'Compra Sug.', f: 'compra_sugerida' }
      ], rows.map(r => ({ ...r, compra_sugerida: r.compra_sugerida ? 'Sí' : 'No' })), 'reabastecimiento', false)}`;
  },

  _pPlaneacion() {
    return `${this._roleBar()}${this._header('Planeación de Inventarios', 'Demanda · Rotación · Cobertura · Simulación de stock')}
      ${this._filters()}
      ${this._table('Planeación Mensual', [
        { l: 'Periodo', f: 'periodo' }, { l: 'Demanda Pron.', f: 'demanda_pronosticada', money: true, num: true },
        { l: 'Consumo Hist.', f: 'consumo_historico', money: true, num: true }, { l: 'Rotación Esp.', f: 'rotacion_esperada', num: true, numFmt: 1 },
        { l: 'Cobertura días', f: 'cobertura_dias', num: true }, { l: 'Simulación Stock', f: 'simulacion_stock', money: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.planeacion_inventarios, 'planeacion_inventarios', false)}`;
  },

  _pCosteo() {
    return `${this._roleBar()}${this._header('Costeo de Inventarios', 'PEPS · Promedio · Estándar · Variaciones')}
      ${this._filters()}
      ${this._table('Valorización por Artículo', [
        { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'articulo' }, { l: 'Método', f: 'metodo' },
        { l: 'Costo Prom.', f: 'costo_promedio', money: true, num: true }, { l: 'Costo Est.', f: 'costo_estandar', money: true, num: true },
        { l: 'Valor PEPS', f: 'valor_peps', money: true, num: true }, { l: 'Valor Total', f: 'valor_total', money: true, num: true },
        { l: 'Variación %', f: 'variacion', pct: true, num: true }
      ], InventariosData.data.costeo_inventarios, 'costeo_inventarios', false)}`;
  },

  _pPorProyecto() {
    return `${this._roleBar()}${this._header('Inventario por Proyecto', 'Asignación · Consumo · Transferencias · Rentabilidad')}
      ${this._filters()}
      ${this._table('Proyectos', [
        { l: 'Proyecto', f: 'proyecto' }, { l: 'Artículos', f: 'articulos', num: true },
        { l: 'Valor Asignado', f: 'valor_asignado', money: true, num: true }, { l: 'Consumido', f: 'consumido', money: true, num: true },
        { l: 'Transferencias', f: 'transferencias', num: true }, { l: 'Rentabilidad', f: 'rentabilidad_pct', pct: true, num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.inventario_proyecto, 'inventario_proyecto', false)}`;
  },

  _pPorSucursal() {
    return `${this._roleBar()}${this._header('Inventario por Sucursal', 'Consolidación regional · Movimientos · Rotación')}
      ${this._filters()}
      ${this._table('Sucursales', [
        { l: 'Sucursal', f: 'sucursal' }, { l: 'Almacenes', f: 'almacenes', num: true },
        { l: 'Artículos', f: 'articulos', num: true }, { l: 'Valor', f: 'valor', money: true, num: true },
        { l: 'Mov. Mes', f: 'movimientos_mes', num: true }, { l: 'Rotación', f: 'rotacion', num: true, numFmt: 1 },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.inventario_sucursal, 'inventario_sucursal', false)}`;
  },

  _pMultiempresa() {
    return `${this._roleBar()}${this._header('Inventario Multiempresa', 'Consolidación corporativa · Transferencias intercompañía')}
      ${this._filters()}
      ${this._table('Empresas del Grupo', [
        { l: 'Empresa', f: 'empresa' }, { l: 'Participación %', f: 'participacion', num: true },
        { l: 'Artículos', f: 'articulos', num: true }, { l: 'Valor Inventario', f: 'valor_inventario', money: true, num: true },
        { l: 'Transfer. Interco', f: 'transferencias_interco', num: true }, { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.inventario_empresa, 'inventario_empresa', false)}`;
  },

  _pCalidad() {
    return `${this._roleBar()}${this._header('Calidad e Inspección', 'Recepción · Liberación · Retención · Certificación')}
      ${this._filters()}
      ${this._table('Inspecciones', [
        { l: 'ID', f: 'id' }, { l: 'Fecha', f: 'fecha' }, { l: 'Origen', f: 'origen' },
        { l: 'Artículo', f: 'articulo' }, { l: 'Lote', f: 'lote' }, { l: 'Resultado', f: 'resultado' },
        { l: 'Inspector', f: 'inspector' }, { l: 'Liberación', f: 'liberacion' }, { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.calidad_inspeccion, 'calidad_inspeccion', false)}`;
  },

  _pIntegracionCompras() {
    return `${this._roleBar()}${this._header('Integración Compras', 'OC · Recepciones · Abastecimiento automático')}
      ${this._filters()}
      ${this._table('Sincronización Compras → Inventarios', [
        { l: 'ID', f: 'id' }, { l: 'Orden Compra', f: 'orden_compra' }, { l: 'Recepción', f: 'recepcion' },
        { l: 'Fecha', f: 'fecha' }, { l: 'Artículos', f: 'articulos_recibidos', num: true },
        { l: 'Valor', f: 'valor', money: true, num: true }, { l: 'Pend. Abast.', f: 'pendiente_abastecer', num: true },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.integracion_compras, 'integracion_compras', false)}`;
  },

  _pIntegracionVentas() {
    return `${this._roleBar()}${this._header('Integración Ventas', 'Reservas · Surtido · Backorder · POS')}
      ${this._filters()}
      ${this._table('Pedidos y Reservas', [
        { l: 'ID', f: 'id' }, { l: 'Pedido', f: 'pedido' }, { l: 'Fecha', f: 'fecha' },
        { l: 'Artículo', f: 'articulo' }, { l: 'Reservado', f: 'cantidad_reservada', num: true, numFmt: 0 },
        { l: 'Surtido', f: 'cantidad_surtida', num: true, numFmt: 0 }, { l: 'Backorder', f: 'backorder', num: true, numFmt: 0 },
        { l: 'Estatus', f: 'estatus', badge: true }
      ], InventariosData.data.integracion_ventas, 'integracion_ventas', false)}`;
  },

  _pKpis() {
    const k = InventariosData.getKpis();
    return `${this._roleBar()}${this._header('Indicadores KPI', 'Rotación · Exactitud · Servicio · Mermas · Obsolescencia')}
      ${this._kpis([
        { label: 'Valor Total', value: InventariosData._fmt(k.valor_total), cls: 'ok' },
        { label: 'Rotación Inventario', value: k.rotacion_inventario.toFixed(1) + 'x' },
        { label: 'Días Inventario', value: k.dias_inventario + ' días', cls: k.dias_inventario > 60 ? 'warn' : 'ok' },
        { label: 'Exactitud Física', value: InventariosData._pct(k.exactitud_inventario), cls: 'ok' },
        { label: 'Nivel Servicio', value: InventariosData._pct(k.nivel_servicio), cls: 'ok' },
        { label: 'Mermas Total', value: InventariosData._fmt(k.mermas_total), cls: 'warn' },
        { label: 'Obsolescencia', value: k.obsolescencia + ' artículos', cls: k.obsolescencia ? 'warn' : 'ok' }
      ])}
      <div class="iv-chart-grid">
        ${this._chart('iv-chart-kpi', 'Dashboard KPI Inventarios')}
        ${this._chart('iv-chart-abc', 'Análisis ABC')}
        ${this._chart('iv-chart-ent-sal', 'Entradas vs Salidas')}
      </div>`;
  },

  _pBi() {
    const abc = InventariosData.getAbcAnalysis();
    return `${this._roleBar()}${this._header('Business Intelligence', 'Análisis ejecutivo · Tendencias · Forecast de movimientos')}
      <div class="iv-chart-grid">
        ${this._chart('iv-chart-bi', 'Tendencia y Forecast')}
        ${this._chart('iv-chart-almacen', 'Distribución por Almacén')}
        ${this._chart('iv-chart-valor', 'Tendencia Valor Entradas')}
      </div>
      ${this._table('Análisis ABC — Detalle', [
        { l: 'SKU', f: 'sku' }, { l: 'Artículo', f: 'nombre' }, { l: 'Valor', f: 'valor', money: true, num: true },
        { l: '% Total', f: 'pct', pct: true, num: true }, { l: '% Acum.', f: 'acum_pct', pct: true, num: true }, { l: 'Clase', f: 'clase' }
      ], abc, null, false)}`;
  },

  _pReportes() {
    return `${this._roleBar()}${this._header('Reportes', 'Operativos y ejecutivos — exportación PDF, Excel, CSV')}
      <div class="iv-card"><div class="iv-card-body" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px">
        ${['Existencias por Almacén', 'Kardex por Artículo', 'Movimientos por Periodo', 'ABC Valorización', 'Mermas y Pérdidas', 'Inventario Físico', 'Reabastecimiento', 'Ejecutivo Consolidado'].map(r =>
          `<button class="iv-btn" data-action="export" data-fmt="PDF" style="justify-content:center">${r} PDF</button>
           <button class="iv-btn" data-action="export" data-fmt="Excel" style="justify-content:center">${r} Excel</button>`).join('')}
      </div></div>`;
  },

  _pAuditoria() {
    return `${this._roleBar()}${this._header('Auditoría', 'Trazabilidad total — quién, qué, cuándo, por qué')}
      ${this._filters()}
      ${this._table('Bitácora de Operaciones', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Rol', f: 'rol' },
        { l: 'Entidad', f: 'entidad' }, { l: 'Registro', f: 'registro_id' }, { l: 'Acción', f: 'accion' }, { l: 'Detalle', f: 'detalle' }
      ], InventariosData.data.bitacora, 'bitacora', false)}
      ${this._table('Auditoría Compliance', [
        { l: 'Fecha', f: 'created_at' }, { l: 'Usuario', f: 'usuario' }, { l: 'Módulo', f: 'modulo' },
        { l: 'Acción', f: 'accion' }, { l: 'Entidad', f: 'entidad' }, { l: 'Detalle', f: 'detalle' }
      ], InventariosData.data.auditoria, 'auditoria', false)}`;
  },

  _pConfig() {
    const c = InventariosData.data.configuracion;
    return `${this._roleBar()}${this._header('Configuración', 'Políticas · Costeo · Tolerancias · Integraciones ERP')}
      <div class="iv-card"><div class="iv-card-body">
        ${Object.entries(c).filter(([k]) => !['id', 'created_at', 'updated_at', 'integraciones', 'tipos_movimiento'].includes(k)).map(([k, v]) =>
          `<div class="iv-fin-line" style="display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--iv-border)"><span>${k.replace(/_/g, ' ')}</span><span>${v}</span></div>`).join('')}
        <h4 style="margin:16px 0 8px;color:var(--iv-primary)">Tipos de Movimiento</h4>
        <p style="font-size:13px">${(c.tipos_movimiento || []).join(' · ')}</p>
        <h4 style="margin:16px 0 8px;color:var(--iv-primary)">Integraciones ERP</h4>
        ${Object.entries(c.integraciones || {}).map(([k, v]) => `<div class="iv-fin-line" style="display:flex;justify-content:space-between;padding:6px 0"><span>${k}</span><span>${v ? '✓ Activa' : '—'}</span></div>`).join('')}
      </div></div>
      <button class="iv-btn" data-action="reset" style="margin-top:10px">Restaurar datos demo</button>`;
  }
};

window.InventariosModule = InventariosModule;